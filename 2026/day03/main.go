// Advent of Code 2026, day 3: Foggy Forest.
package main

import (
	"fmt"
	"os"
	"strings"
)

type point struct{ r, c int }

// parse returns the set of tree positions in the map.
func parse(input string) map[point]bool {
	trees := map[point]bool{}
	for r, line := range strings.Split(strings.TrimSpace(input), "\n") {
		for c, ch := range strings.TrimSpace(line) {
			if ch == '#' {
				trees[point{r, c}] = true
			}
		}
	}
	return trees
}

// countSquares counts squares with a tree on every corner. Walking a square's
// corners in order gives the edges v, w, -v, -w where w is v turned a quarter
// turn; exactly one of those four edges points into the quadrant dc > 0,
// dr >= 0. Trying only edges from that quadrant therefore counts each square
// exactly once. With rotated=false only axis-aligned edges (dr == 0) are tried.
func countSquares(trees map[point]bool, rotated bool) int {
	count := 0
	for p := range trees {
		for q := range trees {
			v := point{q.r - p.r, q.c - p.c}
			if v.c <= 0 || v.r < 0 || (!rotated && v.r != 0) {
				continue
			}
			w := point{v.c, -v.r} // v turned a quarter turn
			if trees[point{q.r + w.r, q.c + w.c}] && trees[point{p.r + w.r, p.c + w.c}] {
				count++
			}
		}
	}
	return count
}

func part1(input string) int { return countSquares(parse(input), false) }
func part2(input string) int { return countSquares(parse(input), true) }

func main() {
	path := "input.txt" // run from this directory, or pass a path
	if len(os.Args) > 1 {
		path = os.Args[1]
	}
	data, err := os.ReadFile(path)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("Part 1:", part1(string(data)))
	fmt.Println("Part 2:", part2(string(data)))
}
