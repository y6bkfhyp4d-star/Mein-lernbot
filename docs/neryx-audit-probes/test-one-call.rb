# Compare real host-process syntax records against the unchanged candidate helper.
require 'open3'
require 'rbconfig'
require_relative 'structure-contract'

def invoke(file, source)
  out, _err, status = Open3.capture3(ENV.fetch('RUBY_BIN', RbConfig.ruby), file, stdin_data: source, binmode: true)
  abort "child failed: #{File.basename(file)}" unless status.success?
  out
end

def read_reply(raw, source)
  return false unless raw.bytesize <= 512
  utf8 = raw.dup.force_encoding(Encoding::UTF_8)
  return false unless utf8.valid_encoding?
  data = JSON.parse(utf8, max_nesting: 8, object_class: UniqueKeys)
  return false unless data.is_a?(Hash) && data.keys.sort == %w[structure syntax]
  syn = data['syntax']
  return false unless syn.is_a?(Hash) && syn.keys.sort == %w[line parsed]
  return false unless valid_envelope?(data['structure'], source)
  state = data['structure']['state']
  if syn['parsed'] == true
    return false unless syn['line'].nil? && %w[examined unassessed].include?(state)
  elsif syn['parsed'] == false
    return false unless state == 'syntax-rejected' &&
      (syn['line'].nil? || (syn['line'].is_a?(Integer) && syn['line'].positive?))
    # Keep the raw parser coordinate for the unchanged syntax contract.
    # Final source-relative position normalization belongs to the scanner.
  else
    return false
  end
  data
rescue JSON::ParserError
  false
end

baseline = ARGV.fetch(0)
probe = File.join(__dir__, 'one-call-adapter.rb')
cases = JSON.parse(File.read(File.join(__dir__, 'holdout.json')))
cases += JSON.parse(File.read(File.join(__dir__, 'one-call-cases.json')))
cases.each do |name, source, state, reason, notices|
  old = JSON.parse(invoke(baseline, source))
  actual = read_reply(invoke(probe, source), source)
  abort name unless actual && actual['syntax'] == old &&
    actual['structure'] == {'state'=>state, 'reason'=>reason, 'notices'=>notices}
  puts "#{name}: one-call contract OK"
end
s = "on: push\njobs: {}\n"
ok = {'syntax'=>{'parsed'=>true,'line'=>nil}, 'structure'=>{'state'=>'examined','reason'=>nil,'notices'=>[]}}
bad = [
  JSON.generate(ok.merge('syntax'=>{'parsed'=>false,'line'=>1})),
  JSON.generate(ok.merge('syntax'=>{'parsed'=>true,'line'=>1})),
  JSON.generate(ok.merge('structure'=>{'state'=>'syntax-rejected','reason'=>nil,'notices'=>[]})),
  JSON.generate(ok.merge('structure'=>{'state'=>'examined','reason'=>nil,'notices'=>[['write',4]]})),
  JSON.generate(ok).sub('"parsed":true','"parsed":false,"parsed":true'),
  JSON.generate(ok) + (' ' * 513),
  JSON.generate(ok) + "\xFF".b
]
abort 'bad frame accepted' if bad.any? { |raw| read_reply(raw, s) }
puts "one-call: #{cases.size} parser comparisons, #{bad.size} bad frames rejected"
