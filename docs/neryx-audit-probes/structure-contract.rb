# Offline experiment only. No command execution, YAML object loading or alias expansion.
require 'json'
require 'psych'
N = Psych::Nodes
MAX_NOTICES = 12
REASONS = %w[document-count root-shape alias merge-key duplicate-key complex-key explicit-tag node-budget depth-budget event-shape jobs-shape permissions-shape notice-budget].freeze

def pairs(node)
  node.children.each_slice(2)
end

def field(node, name)
  pairs(node).find { |key, _| key.value == name }&.last
end

def unassessed(reason)
  {state: 'unassessed', reason: reason, notices: []}
end

def inspect_nodes(tree, max_nodes, max_depth)
  todo = [[tree, 0]]
  seen = 0
  until todo.empty?
    node, depth = todo.pop
    seen += 1
    return 'node-budget' if seen > max_nodes
    return 'depth-budget' if depth > max_depth
    return 'alias' if node.is_a?(N::Alias)
    return 'explicit-tag' if node.respond_to?(:tag) && node.tag
    children = node.children || []
    return 'node-budget' if seen + todo.size + children.size > max_nodes
    if node.is_a?(N::Mapping)
      names = {}
      pairs(node).each do |key, _|
        return 'complex-key' unless key.is_a?(N::Scalar)
        return 'merge-key' if key.value == '<<'
        return 'duplicate-key' if names[key.value]
        names[key.value] = true
      end
    end
    children.reverse_each { |child| todo << [child, depth + 1] }
  end
  nil
end

def classify(source, max_nodes: 4096, max_depth: 64)
  classify_tree(Psych.parse_stream(source), source, max_nodes: max_nodes, max_depth: max_depth)
rescue Psych::SyntaxError
  {state: 'syntax-rejected', reason: nil, notices: []}
end

def classify_tree(tree, source, max_nodes: 4096, max_depth: 64)
  return unassessed('document-count') unless tree.children.one?
  reason = inspect_nodes(tree, max_nodes, max_depth)
  return unassessed(reason) if reason
  root = tree.children.first.root
  return unassessed('root-shape') unless root.is_a?(N::Mapping)
  on = field(root, 'on')
  jobs = field(root, 'jobs')
  return unassessed('jobs-shape') unless jobs.is_a?(N::Mapping)
  triggers = case on
  when N::Mapping then pairs(on).map(&:first)
  when N::Sequence then on.children
  when N::Scalar then [on]
  end
  return unassessed('event-shape') unless triggers&.all? { |node| node.is_a?(N::Scalar) }
  line_count = 1 + source.scan(/\r\n|[\r\n]/).length
  conventional = !source.match?(/[\u0085\u2028\u2029]/)
  notices = []
  add = lambda do |id, node|
    line = node.start_line
    number = conventional && line.is_a?(Integer) && line >= 0 && line < line_count ? line + 1 : nil
    notices << [id, number]
    notices.length <= MAX_NOTICES
  end
  triggers.each do |node|
    next unless node.value == 'pull_request_target'
    return unassessed('notice-budget') unless add.call('event', node)
  end
  [root, *pairs(jobs).map(&:last)].each do |context|
    return unassessed('jobs-shape') unless context.is_a?(N::Mapping)
    permissions = field(context, 'permissions')
    next unless permissions
    return unassessed('permissions-shape') unless permissions.is_a?(N::Mapping)
    pairs(permissions).each do |key, value|
      return unassessed('permissions-shape') unless value.is_a?(N::Scalar) && %w[read write none].include?(value.value)
      next unless %w[contents actions pull-requests].include?(key.value) && value.value == 'write'
      return unassessed('notice-budget') unless add.call('write', key)
    end
  end
  {state: 'examined', reason: nil, notices: notices}
end

# Offline envelope check. This demonstrates invariants, not a production sandbox/host adapter.
def valid_envelope?(data, source)
  return false unless data.is_a?(Hash) && data.keys.sort == %w[notices reason state]
  notices = data['notices']
  return false unless notices.is_a?(Array) && notices.length <= MAX_NOTICES
  case data['state']
  when 'unassessed'
    return notices.empty? && REASONS.include?(data['reason'])
  when 'syntax-rejected'
    return notices.empty? && data['reason'].nil?
  when 'examined'
    return false unless data['reason'].nil?
  else
    return false
  end
  positions = !source.match?(/[\u0085\u2028\u2029]/)
  count = 1 + source.scan(/\r\n|[\r\n]/).length
  notices.all? do |item|
    item.is_a?(Array) && item.length == 2 && %w[event write].include?(item[0]) &&
      (item[1].nil? || (positions && item[1].is_a?(Integer) && item[1].between?(1, count)))
  end
end

class UniqueKeys < Hash
  def []=(key, value)
    raise JSON::ParserError, 'duplicate-key' if key?(key)
    super
  end
end

def read_envelope(bytes, source)
  return false unless bytes.is_a?(String) && bytes.bytesize <= 512
  utf8 = bytes.dup.force_encoding(Encoding::UTF_8)
  return false unless utf8.valid_encoding?
  valid_envelope?(JSON.parse(utf8, max_nesting: 8, object_class: UniqueKeys), source)
rescue JSON::ParserError
  false
end

if $PROGRAM_NAME == __FILE__
  fixture = File.join(__dir__, 'holdout.json')
  cases = JSON.parse(File.read(fixture))
  cases.each do |name, source, state, reason, notices|
    actual = classify(source)
    required = {state: state, reason: reason, notices: notices}
    abort name unless actual == required && read_envelope(JSON.generate(actual), source)
    puts "#{name}: #{state}"
  end
  sample = "on: push\njobs: {}\n"
  abort 'node cap' unless classify(sample, max_nodes: 2) == unassessed('node-budget')
  abort 'depth cap' unless classify(sample, max_depth: 1) == unassessed('depth-budget')
  over = "on: [#{Array.new(13,'pull_request_target').join(', ')}]\njobs: {}\n"
  abort 'notice cap' unless classify(over) == unassessed('notice-budget')
  base = {'state'=>'examined', 'reason'=>nil, 'notices'=>[]}
  invalid = [
    base.merge('extra'=>true),
    base.merge('state'=>'unassessed'),
    base.merge('state'=>'unassessed', 'reason'=>'alias', 'notices'=>[['write',1]]),
    base.merge('notices'=>[['unknown',1]]),
    base.merge('notices'=>[['event',0]]),
    base.merge('notices'=>[['event',4]]),
    base.merge('notices'=>Array.new(13, ['event',1]))
  ]
  abort 'malformed envelope accepted' if invalid.any? { |data| valid_envelope?(data,sample) }
  abort 'ambiguous line accepted' if valid_envelope?(base.merge('notices'=>[['event',1]]), "#{sample}name: 'x\u2028y'")
  frames = [
    '{"state":"unassessed","reason":"alias","state":"examined","reason":null,"notices":[]}',
    JSON.generate(base) + (' ' * 513),
    JSON.generate(base) + "\xFF".b,
    'not JSON'
  ]
  abort 'bad frame accepted' if frames.any? { |raw| read_envelope(raw,sample) }
  puts "psych=#{Psych::VERSION} cases=#{cases.size} limits=3 rejected-envelopes=#{invalid.size+1} rejected-frames=#{frames.size}"
end
