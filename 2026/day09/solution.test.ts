import { describe, expect, test } from "bun:test";
import { deduce, part1, part2, repair } from "./solution";

const render = (board: string) => deduce(board).map((row) => row.map((s) => s ?? ".").join("")).join("\n");

const SMALL = "...#..\n......\nF...F.\nL..7..\n......\n...#..";
const LARGE = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;

describe("part 1", () => {
  test("small example deduces the shown shapes", () => {
    expect(render(SMALL).replace(/#/g, ".")).toBe(
      "F-7#F7\nL.....\nF..JF.\nL..7..\nF.....\nL-J#LJ".replace(/#/g, "."),
    );
  });
  test("small example print time", () => expect(part1(SMALL)).toBe(290521));
  test("tiny loop", () => expect(part1("F-7\n|#|\nL-J")).toBe(50104));
  test("large example deduces the shown shapes", () => {
    const want = `F7F-.....7
|||F..|L..
..||FJL-..
...LJF-..J
L..7#L..-7
F..JF-.F7|
|F7#L..|||
|||F...JLJ
||||..---7
LJLJL----J`;
    expect(render(LARGE).replace(/#/g, ".")).toBe(want.replace(/#/g, "."));
  });
  test("large example print time", () => expect(part1(LARGE)).toBe(1853455));
});

const show = (g: (string | null)[][]) => g.map((row) => row.map((s) => s ?? "#").join("")).join("\n");

describe("part 2", () => {
  test("small example repairs into one loop", () => {
    expect(show(repair(SMALL))).toBe("F-7#F7\nL7|FJ|\nFJLJFJ\nL7F7L7\nFJ|L7|\nL-J#LJ");
  });
  test("small example print time", () => expect(part2(SMALL)).toBe(662985));
  test("large example repairs into one loop", () => {
    expect(show(repair(LARGE))).toBe(`F7F-7F7F-7
|||FJ||L7|
||||FJL-J|
|LJLJF---J
L--7#L---7
F--JF-7F7|
|F7#L7||||
|||F7|LJLJ
|||||L---7
LJLJL----J`);
  });
  test("large example print time", () => expect(part2(LARGE)).toBe(2663193));
});
