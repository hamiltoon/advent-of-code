// Advent of Code 2026, day 2: Fulminating Farmland
const fs = require("node:fs");
const path = require("node:path");

const COLORS = "roygbv";

function part1(text) {
  let pos = 0; // start on a red waypoint
  let total = 0;
  for (const c of text.trim()) {
    const target = COLORS.indexOf(c);
    total += ((target - pos - 1 + 6) % 6) + 1; // always move forward 1..6
    pos = target;
  }
  return total;
}

function part2(text) {
  // Greedy: from colour `pos`, the same colour is 6 away, the one before it 5, ...
  const left = new Array(6).fill(0);
  for (const c of text.trim()) left[COLORS.indexOf(c)]++;
  const n = left.reduce((a, b) => a + b, 0);
  let pos = 0;
  let total = 0;
  for (let i = 0; i < n; i++) {
    for (let back = 0; back < 6; back++) {
      const target = (pos - back + 6) % 6;
      if (left[target] > 0) {
        left[target]--;
        total += 6 - back;
        pos = target;
        break;
      }
    }
  }
  return total;
}

if (require.main === module) {
  const file = process.argv[2] ?? path.join(__dirname, "input.txt");
  const text = fs.readFileSync(file, "utf8");
  console.log("Part 1:", part1(text));
  console.log("Part 2:", part2(text));
}

module.exports = { part1, part2 };
