const test = require("node:test");
const assert = require("node:assert");
const { part1, part2 } = require("./solution.js");

test("part 1 examples", () => {
  for (const [program, expected] of [["obbvb", 16], ["roygbv", 11], ["vbgyor", 30], ["vvvvvv", 35]]) {
    assert.strictEqual(part1(program), expected, program);
  }
});

test("part 2 examples", () => {
  for (const [program, expected] of [["rybryb", 32], ["vrvbvg", 33], ["groovyyoyo", 55], ["roygbvroygbvroygbv", 103]]) {
    assert.strictEqual(part2(program), expected, program);
  }
});
