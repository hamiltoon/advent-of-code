// Advent of Code 2026, day 9: Peaceful Parlor.

type Shape = "|" | "-" | "F" | "7" | "L" | "J";
type Dir = 0 | 1 | 2 | 3; // up, right, down, left

const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];
const opposite = (d: Dir) => ((d + 2) % 4) as Dir;

/** Which sides each trace shape connects to, as [up, right, down, left]. */
const CONNECTS: Record<Shape, readonly boolean[]> = {
  "|": [true, false, true, false],
  "-": [false, true, false, true],
  F: [false, true, true, false],
  "7": [false, false, true, true],
  L: [true, true, false, false],
  J: [true, false, false, true],
};
// Note: JS lists integer-like keys first, so "7" comes first here; the order is only used internally.
const SHAPES = Object.keys(CONNECTS) as Shape[];
const PRINT_TIME: Record<Shape, number> = { "|": 2, "-": 3, F: 5, "7": 7, L: 11, J: 13 };

/**
 * Narrows every damaged tile to the shapes that can still fit, using arc
 * consistency: a shape survives only if, on every side, some shape in the
 * neighbouring tile agrees on whether the two are connected. Obstructions and
 * the board edge never connect.
 */
export function deduce(board: string): (Shape | null)[][] {
  const rows = board.trim().split("\n").map((l) => l.trim());
  const h = rows.length, w = rows[0].length;
  const domain: (Set<Shape> | null)[][] = rows.map((row) =>
    [...row].map((ch) => (ch === "#" ? null : new Set<Shape>(ch === "." ? SHAPES : [ch as Shape]))),
  );
  const at = (r: number, c: number) => (r >= 0 && r < h && c >= 0 && c < w ? domain[r][c] : null);

  const queue: [number, number][] = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (domain[r][c]) queue.push([r, c]);

  while (queue.length > 0) {
    const [r, c] = queue.pop()!;
    const mine = domain[r][c]!;
    for (const d of [0, 1, 2, 3] as Dir[]) {
      const other = at(r + DR[d], c + DC[d]);
      // What the neighbour can offer on the shared side.
      const canLink = other ? [...other].some((s) => CONNECTS[s][opposite(d)]) : false;
      const canSkip = other ? [...other].some((s) => !CONNECTS[s][opposite(d)]) : true;
      let changed = false;
      for (const s of [...mine]) {
        if (CONNECTS[s][d] ? !canLink : !canSkip) {
          mine.delete(s);
          changed = true;
        }
      }
      if (mine.size === 0) throw new Error(`no shape fits at ${r},${c}`);
      if (changed) {
        // Re-check this tile's neighbours (and this tile's other sides).
        queue.push([r, c]);
        for (const e of [0, 1, 2, 3] as Dir[]) if (at(r + DR[e], c + DC[e])) queue.push([r + DR[e], c + DC[e]]);
        break;
      }
    }
  }
  return domain.map((row) => row.map((set) => (set && set.size === 1 ? [...set][0] : null)));
}

/** Total print time of every trace whose shape is known. */
export function printTime(board: string): number {
  let total = 0;
  deduce(board).forEach((row, r) =>
    row.forEach((shape, c) => {
      if (shape) total += PRINT_TIME[shape] * (1 + r + 1000 * c);
    }),
  );
  return total;
}

export const part1 = printTime;

// ---------------------------------------------------------------------------
// Part 2: every non-obstruction tile must be part of one single closed loop.
// Domains become 6-bit masks over SHAPES so whole boards are cheap to copy
// while backtracking.

const ALL = (1 << SHAPES.length) - 1;
// For every mask and side: can some shape link that way / not link that way?
const CAN_LINK: boolean[][] = [];
const CAN_SKIP: boolean[][] = [];
for (let m = 0; m <= ALL; m++) {
  CAN_LINK[m] = [0, 1, 2, 3].map((d) => SHAPES.some((s, i) => m & (1 << i) && CONNECTS[s][d]));
  CAN_SKIP[m] = [0, 1, 2, 3].map((d) => SHAPES.some((s, i) => m & (1 << i) && !CONNECTS[s][d]));
}
// Mask of the shapes that link (or don't link) towards side d.
const LINKS_TO = [0, 1, 2, 3].map((d) => SHAPES.reduce((m, s, i) => (CONNECTS[s][d] ? m | (1 << i) : m), 0));

class Board {
  readonly n: number; // number of loop tiles
  constructor(readonly h: number, readonly w: number, readonly open: boolean[]) {
    this.n = open.filter(Boolean).length;
  }
  neighbour(i: number, d: Dir): number {
    const r = Math.floor(i / this.w) + DR[d], c = (i % this.w) + DC[d];
    return r >= 0 && r < this.h && c >= 0 && c < this.w && this.open[r * this.w + c] ? r * this.w + c : -1;
  }
}

/** Arc consistency on masks; returns false on a contradiction. */
function propagate(b: Board, dom: Uint8Array, queue: number[]): boolean {
  while (queue.length > 0) {
    const i = queue.pop()!;
    let mask = dom[i];
    for (const d of [0, 1, 2, 3] as Dir[]) {
      const j = b.neighbour(i, d);
      const other = j < 0 ? 0 : dom[j];
      const back = opposite(d);
      if (j < 0 || !CAN_LINK[other][back]) mask &= ~LINKS_TO[d]; // cannot link that way
      if (j >= 0 && !CAN_SKIP[other][back]) mask &= LINKS_TO[d]; // must link that way
    }
    if (mask === 0) return false;
    if (mask !== dom[i]) {
      dom[i] = mask;
      for (const d of [0, 1, 2, 3] as Dir[]) {
        const j = b.neighbour(i, d);
        if (j >= 0) queue.push(j);
      }
    }
  }
  return true;
}

/**
 * Single-loop rule. Follow the links that are certain; a closed cycle is only
 * allowed if it covers every tile, and an undecided link between the two ends
 * of the same chain is forbidden (it would close a loop too early).
 * Returns false on a contradiction, otherwise the tiles whose domain shrank.
 */
function loopRule(b: Board, dom: Uint8Array): number[] | false {
  const parent = new Int32Array(dom.length).map((_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) x = parent[x] = parent[parent[x]];
    return x;
  };
  let edges = 0;
  for (let i = 0; i < dom.length; i++) {
    if (!b.open[i]) continue;
    for (const d of [1, 2] as Dir[]) { // right and down: each edge once
      const j = b.neighbour(i, d);
      if (j < 0 || CAN_SKIP[dom[i]][d] || CAN_SKIP[dom[j]][opposite(d)]) continue;
      const a = find(i), c = find(j);
      edges++;
      if (a === c) {
        if (edges !== b.n) return false; // closed a loop that misses tiles
      } else parent[a] = c;
    }
  }
  const changed: number[] = [];
  for (let i = 0; i < dom.length; i++) {
    if (!b.open[i]) continue;
    for (const d of [1, 2] as Dir[]) {
      const j = b.neighbour(i, d);
      if (j < 0) continue;
      const certain = !CAN_SKIP[dom[i]][d] || !CAN_SKIP[dom[j]][opposite(d)];
      const possible = CAN_LINK[dom[i]][d] && CAN_LINK[dom[j]][opposite(d)];
      if (!certain && possible && find(i) === find(j) && edges + 1 < b.n) {
        dom[i] &= ~LINKS_TO[d];
        dom[j] &= ~LINKS_TO[opposite(d)];
        if (!dom[i] || !dom[j]) return false;
        changed.push(i, j);
      }
    }
  }
  return changed;
}

function settle(b: Board, dom: Uint8Array, queue: number[]): boolean {
  for (;;) {
    if (!propagate(b, dom, queue)) return false;
    const changed = loopRule(b, dom);
    if (changed === false) return false;
    if (changed.length === 0) return true;
    queue.push(...changed);
  }
}

/**
 * Probing: try each remaining shape of each undecided tile on a copy; a shape
 * that leads to a contradiction is removed for good. Repeats until nothing
 * changes. Returns false if the board itself is contradictory.
 */
function probe(b: Board, dom: Uint8Array): boolean {
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < dom.length; i++) {
      if (!b.open[i] || popcount(dom[i]) < 2) continue;
      for (let k = 0; k < SHAPES.length; k++) {
        if (!(dom[i] & (1 << k))) continue;
        const trial = dom.slice();
        trial[i] = 1 << k;
        if (!settle(b, trial, [i])) {
          dom[i] &= ~(1 << k);
          if (!settle(b, dom, [i])) return false;
          changed = true;
        }
      }
    }
  }
  return true;
}

function search(b: Board, dom: Uint8Array): Uint8Array | null {
  // Branch on the undecided tile with the fewest options.
  let best = -1, bestCount = 7;
  for (let i = 0; i < dom.length; i++) {
    if (!b.open[i]) continue;
    const count = popcount(dom[i]);
    if (count > 1 && count < bestCount) [best, bestCount] = [i, count];
  }
  if (best < 0) return dom; // every tile decided and the loop rule held
  for (let k = 0; k < SHAPES.length; k++) {
    if (!(dom[best] & (1 << k))) continue;
    const next = dom.slice();
    next[best] = 1 << k;
    if (settle(b, next, [best])) {
      const solved = search(b, next);
      if (solved) return solved;
    }
  }
  return null;
}

const popcount = (m: number) => { let c = 0; for (; m; m &= m - 1) c++; return c; };

/** Shapes of the fully repaired board (one single loop). */
export function repair(board: string): (Shape | null)[][] {
  const rows = board.trim().split("\n").map((l) => l.trim());
  const h = rows.length, w = rows[0].length;
  const open = rows.flatMap((row) => [...row].map((ch) => ch !== "#"));
  const b = new Board(h, w, open);
  const dom = new Uint8Array(h * w);
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    dom[r * w + c] = ch === "#" ? 0 : ch === "." ? ALL : 1 << SHAPES.indexOf(ch as Shape);
  }));
  const all = [...Array(h * w).keys()].filter((i) => open[i]);
  if (!settle(b, dom, all) || !probe(b, dom)) throw new Error("board has no solution");
  const solved = search(b, dom);
  if (!solved) throw new Error("board has no single-loop solution");
  return rows.map((row, r) => [...row].map((_, c) => {
    const m = solved[r * w + c];
    return m ? SHAPES[31 - Math.clz32(m)] : null;
  }));
}

export function part2(board: string): number {
  let total = 0;
  repair(board).forEach((row, r) => row.forEach((shape, c) => {
    if (shape) total += PRINT_TIME[shape] * (1 + r + 1000 * c);
  }));
  return total;
}

if (import.meta.main) {
  const path = Bun.argv[2] ?? "input.txt";
  const text = await Bun.file(path).text();
  console.log(`Part 1: ${part1(text)}`);
  console.log(`Part 2: ${part2(text)}`);
}
