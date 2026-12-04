package main

import (
	"strings"
	"testing"
)

func grid(rows ...string) string { return strings.Join(rows, "\n") }

func TestPart1(t *testing.T) {
	cases := []struct {
		name string
		in   string
		want int
	}{
		{"corners", grid("#...#", ".....", ".....", ".....", "#...#"), 1},
		{"offset", grid(".#..#", ".....", ".....", ".#..#", "....."), 1},
		{"small", grid(".....", ".....", ".##..", ".##..", "....."), 1},
		{"noisy", grid("#.###", ".##.#", "##.##", ".#.#.", ".##.#"), 1},
		{"two nested", grid("#..#", ".##.", ".##.", "#..#"), 2},
		{"two shared", grid("#...#", ".....", "..#.#", ".....", "#.#.#"), 2},
		{"two apart", grid("#...#..", ".......", "..#...#", ".......", "#...#..", ".......", "..#...#"), 2},
		{"two adjacent", grid(".##..", ".##.#", ".....", "#.##.", "..##."), 2},
		{"five", grid("#.#.#", ".....", "#.#.#", ".....", "#.#.#"), 5},
		{"full 5x5", grid("#####", "#####", "#####", "#####", "#####"), 30},
	}
	for _, tc := range cases {
		if got := part1(tc.in); got != tc.want {
			t.Errorf("%s: part1 = %d, want %d", tc.name, got, tc.want)
		}
	}
}

func TestPart2(t *testing.T) {
	cases := []struct {
		name string
		in   string
		want int
	}{
		{"aligned", grid("#...#", ".....", ".....", ".....", "#...#"), 1},
		{"tilted", grid(".#...", "....#", ".....", "#....", "...#."), 1},
		{"diamond", grid("..#..", ".....", "#...#", ".....", "..#.."), 1},
		{"wide tilt", grid("....#..", ".......", "#......", ".......", "......#", ".......", "..#...."), 1},
		{"six aligned", grid("#..#..#", ".......", ".......", "#..#..#", ".......", ".......", "#..#..#"), 6},
		{"six tilted", grid("..#....", "....#..", ".#....#", "...#...", "#....#.", "..#....", "....#.."), 6},
		{"noisy", grid("#.###", ".##.#", "##.##", ".#.#.", ".##.#"), 5},
		{"full 7x7", grid("#######", "#######", "#######", "#######", "#######", "#######", "#######"), 196},
	}
	for _, tc := range cases {
		if got := part2(tc.in); got != tc.want {
			t.Errorf("%s: part2 = %d, want %d", tc.name, got, tc.want)
		}
	}
}
