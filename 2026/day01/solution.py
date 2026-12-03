"""Advent of Code 2026, day 1: Dusty Shed."""
import sys
from collections import Counter
from math import prod
from pathlib import Path


def parse(text):
    return [int(line) for line in text.split()]


def part1(text):
    counts = Counter(parse(text))
    return prod(id_ for id_, _ in counts.most_common(3))


def part2(text):
    counts = Counter(parse(text))
    return prod(id_ for id_, _ in sorted(counts.items(), key=lambda kv: kv[1])[:3])


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("input.txt")
    text = path.read_text()
    print("Part 1:", part1(text))
    try:
        print("Part 2:", part2(text))
    except NotImplementedError:
        pass


if __name__ == "__main__":
    main()
