import unittest
from solution import part1, part2


class TestDay2(unittest.TestCase):
    def test_part1(self):
        for program, expected in [("obbvb", 16), ("roygbv", 11), ("vbgyor", 30), ("vvvvvv", 35)]:
            self.assertEqual(part1(program), expected, program)

    def test_part2(self):
        for program, expected in [("rybryb", 32), ("vrvbvg", 33), ("groovyyoyo", 55), ("roygbvroygbvroygbv", 103)]:
            self.assertEqual(part2(program), expected, program)


if __name__ == "__main__":
    unittest.main()
