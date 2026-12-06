# frozen_string_literal: true

require "minitest/autorun"
require_relative "solution"

class TestMicrowave < Minitest::Test
  EXAMPLE = "[9] [*9] [/2] [1->9] [oct] [bksp]"

  def press(value, *labels) = labels.reduce(value) { |v, l| Microwave.button(l).(v) }

  def test_buttons
    assert_equal 33, press(0, "[3]", "[3]")
    assert_equal 0, press(0, "[*11]")
    assert_equal 1353, press(123, "[*11]")
    assert_equal 2, press(118, "[/7]", "[/7]")
    assert_equal 808, press(101, "[1->8]")
    assert_equal 8, press(0, "[0->8]")
    assert_equal 255, press(123, "[oct]", "[oct]")
    assert_equal 0, press(26, "[bksp]", "[bksp]", "[bksp]")
  end

  def test_reachable_example
    expected = [0, 1, 2, 4, 5, 8, 9, 11, 13, 36, 40, 49, 81, 89, 99, 119, 121, 143, 729, 819, 891, 999]
    assert_equal expected, Microwave.reachable(Microwave.parse(EXAMPLE), presses: 3).sort
  end

  def test_part1_example
    assert_equal 4268, Microwave.part1(EXAMPLE)
  end

  def test_part2_example
    assert_equal 35_332_647, Microwave.part2(EXAMPLE)
  end
end
