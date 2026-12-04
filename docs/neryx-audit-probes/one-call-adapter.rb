#!/usr/bin/env ruby
# Standalone offline adapter experiment only; not wired into the scanner.
require_relative 'structure-contract'

STDIN.binmode
source = STDIN.read(70_001) || ''.b
raise ArgumentError, 'input-limit' if source.bytesize > 70_000
source.force_encoding(Encoding::UTF_8)
raise ArgumentError, 'invalid-encoding' unless source.valid_encoding?
begin
  tree = Psych.parse_stream(source)
  reply = {syntax: {parsed: true, line: nil}, structure: classify_tree(tree, source)}
rescue Psych::SyntaxError => err
  line = err.line
  reply = {syntax: {parsed: false, line: line.is_a?(Integer) && line.positive? ? line : nil},
           structure: {state: 'syntax-rejected', reason: nil, notices: []}}
end
bytes = JSON.generate(reply)
raise ArgumentError, 'output-limit' if bytes.bytesize > 512
STDOUT.write(bytes)
