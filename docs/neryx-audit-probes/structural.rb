require 'psych'
require 'json'
N = Psych::Nodes
def pairs(node)
  node.is_a?(N::Mapping) ? node.children.each_slice(2) : []
end
def field(node, key)
  matches = pairs(node).select { |k, _| k.is_a?(N::Scalar) && k.value == key }
  matches.one? ? matches.first.last : nil
end
begin
  tree = Psych.parse_stream(STDIN.read)
  out = []
  if tree.children.one?
    root = tree.children.first.root
    jobs = field(root, 'jobs')
    event = field(root, 'on')
    if jobs.is_a?(N::Mapping) && event
      triggers = case event
      when N::Mapping then pairs(event).map(&:first)
      when N::Sequence then event.children
      when N::Scalar then [event]
      else []
      end
      triggers.select { |x| x.is_a?(N::Scalar) && x.value == 'pull_request_target' }.each { |x| out << ['event', x.start_line + 1] }
      [root, *pairs(jobs).map(&:last)].each do |context|
        pairs(field(context, 'permissions')).each do |k, v|
          if k.is_a?(N::Scalar) && %w[contents actions pull-requests].include?(k.value) && v.is_a?(N::Scalar) && v.value == 'write'
            out << ['write', k.start_line + 1]
          end
        end
      end
    end
  end
  puts JSON.generate(out)
rescue Psych::SyntaxError
  puts 'null'
end
