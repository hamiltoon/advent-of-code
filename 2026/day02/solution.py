"""Advent of Code 2026, day 2: Fulminating Farmland."""
import sys
from collections import Counter
from pathlib import Path

COLORS = "roygbv"


def part1(text):
    pos, total = 0, 0  # start on a red waypoint
    for c in text.strip():
        target = COLORS.index(c)
        step = (target - pos - 1) % 6 + 1  # always move forward 1..6
        total += step
        pos = target
    return total


def part2(text):
    # Greedy: from colour `pos`, the same colour is 6 away, the one before it 5, ...
    left = Counter(COLORS.index(c) for c in text.strip())
    pos, total = 0, 0
    for _ in range(sum(left.values())):
        for back in range(6):
            target = (pos - back) % 6
            if left[target]:
                left[target] -= 1
                total += 6 - back
                pos = target
                break
    return total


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
