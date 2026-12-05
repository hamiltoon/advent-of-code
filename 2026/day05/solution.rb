# frozen_string_literal: true

# Advent of Code 2026, day 5: Rhythmic Factory.
require "set"

module Microwave
  module_function

  # Turns a button label such as "[*9]" into a lambda from value to value.
  def button(label)
    case label
    when /\A\[(\d+)\]\z/
      digits = Regexp.last_match(1)
      ->(v) { v.zero? ? digits.to_i : "#{v}#{digits}".to_i }
    when /\A\[\*(\d+)\]\z/
      n = Regexp.last_match(1).to_i
      ->(v) { v * n }
    when %r{\A\[/(\d+)\]\z}
      n = Regexp.last_match(1).to_i
      ->(v) { v / n }
    when /\A\[(\d+)->(\d+)\]\z/
      from, to = Regexp.last_match.captures
      ->(v) { v.to_s.gsub(from, to).to_i }
    when "[oct]"  then ->(v) { v.to_s(8).to_i }
    when "[bksp]" then ->(v) { v / 10 }
    else raise ArgumentError, "unknown button #{label}"
    end
  end

  def parse(text) = text.scan(/\[[^\]]+\]/).map { button(_1) }

  # Every value reachable from 0 with at most `presses` button presses
  # (unlimited when nil). A press that would go above `max` does nothing.
  def reachable(buttons, presses: nil, max: nil)
    seen = Set[0]
    frontier = [0]
    (presses ? presses.times : loop).each do
      break if frontier.empty?

      frontier = frontier.flat_map { |v| buttons.map { _1.(v) } }
                         .reject { |v| (max && v > max) || seen.include?(v) }
                         .uniq
      seen.merge(frontier)
    end
    seen
  end

  def part1(text) = reachable(parse(text), presses: 3).sum

  # Four-digit screen, any number of presses: search until nothing new appears.
  def part2(text) = reachable(parse(text), max: 9999).sum
end

if $PROGRAM_NAME == __FILE__
  text = File.read(ARGV[0] || "input.txt")
  puts "Part 1: #{Microwave.part1(text)}"
  puts "Part 2: #{Microwave.part2(text)}"
end
