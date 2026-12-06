// Advent of Code 2026, day 6: Obscured Airfield.

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

public final class Solution {

    /** Undirected adjacency lists built from lines like {@code 5-7,6,2}. */
    static Map<Integer, Set<Integer>> parse(String input) {
        Map<Integer, Set<Integer>> adj = new HashMap<>();
        for (String line : input.strip().split("\n")) {
            String[] parts = line.strip().split("-");
            int light = Integer.parseInt(parts[0]);
            for (String other : parts[1].split(",")) {
                int o = Integer.parseInt(other);
                adj.computeIfAbsent(light, k -> new HashSet<>()).add(o);
                adj.computeIfAbsent(o, k -> new HashSet<>()).add(light);
            }
        }
        return adj;
    }

    /** Breadth-first distances from {@code start} to every light. */
    static Map<Integer, Integer> distances(Map<Integer, Set<Integer>> adj, int start) {
        Map<Integer, Integer> dist = new HashMap<>(Map.of(start, 0));
        Deque<Integer> queue = new ArrayDeque<>(List.of(start));
        while (!queue.isEmpty()) {
            int cur = queue.poll();
            for (int next : adj.get(cur)) {
                if (dist.putIfAbsent(next, dist.get(cur) + 1) == null) {
                    queue.add(next);
                }
            }
        }
        return dist;
    }

    /**
     * The four corners are the only lights with two wires. In an n×n grid the
     * middle light is the one exactly n-1 steps from every corner.
     */
    static int part1(String input) {
        var adj = parse(input);
        int side = (int) Math.round(Math.sqrt(adj.size()));
        var fromCorners = adj.entrySet().stream()
                .filter(e -> e.getValue().size() == 2)
                .map(e -> distances(adj, e.getKey()))
                .toList();
        return adj.keySet().stream()
                .filter(light -> fromCorners.stream().allMatch(d -> d.get(light) == side - 1))
                .findFirst()
                .orElseThrow();
    }

    record Point(int x, int y) {
        @Override
        public String toString() {
            return x + "," + y;
        }
    }

    /**
     * Grid coordinates (row, column) for every light. Pick a corner A as (0,0) and
     * a corner B n-1 steps away as (0,n-1); then dist(A) = r + c and
     * dist(B) = r + (n-1-c), which gives r and c directly.
     */
    static Map<Integer, Point> gridPositions(Map<Integer, Set<Integer>> adj) {
        int n = (int) Math.round(Math.sqrt(adj.size()));
        List<Integer> corners = adj.keySet().stream().filter(k -> adj.get(k).size() == 2).sorted().toList();
        var fromA = distances(adj, corners.get(0));
        int b = corners.stream().filter(k -> fromA.get(k) == n - 1).findFirst().orElseThrow();
        var fromB = distances(adj, b);
        Map<Integer, Point> pos = new HashMap<>();
        for (int light : adj.keySet()) {
            int dA = fromA.get(light), dB = fromB.get(light);
            pos.put(light, new Point((dA + dB - (n - 1)) / 2, (dA - dB + n - 1) / 2));
        }
        return pos;
    }

    /** The eight rotations and reflections of the square, as 2×2 matrices {a, b, c, d}. */
    static final int[][] ORIENTATIONS = {
        {1, 0, 0, 1}, {0, -1, 1, 0}, {-1, 0, 0, -1}, {0, 1, -1, 0},
        {1, 0, 0, -1}, {-1, 0, 0, 1}, {0, 1, 1, 0}, {0, -1, -1, 0},
    };

    /**
     * Rotate/flip and shift the grid so every anchor light lands on its given
     * coordinates, then report where {@code target} ends up.
     */
    static String part2(String input, Map<Integer, Point> anchors, int target) {
        var pos = gridPositions(parse(input));
        int first = anchors.keySet().iterator().next();
        for (int[] m : ORIENTATIONS) {
            Point p0 = pos.get(first), a0 = anchors.get(first);
            int tx = a0.x() - (m[0] * p0.x() + m[1] * p0.y());
            int ty = a0.y() - (m[2] * p0.x() + m[3] * p0.y());
            java.util.function.Function<Point, Point> place =
                    p -> new Point(m[0] * p.x() + m[1] * p.y() + tx, m[2] * p.x() + m[3] * p.y() + ty);
            boolean fits = anchors.entrySet().stream()
                    .allMatch(e -> place.apply(pos.get(e.getKey())).equals(e.getValue()));
            if (fits) {
                return place.apply(pos.get(target)).toString();
            }
        }
        throw new IllegalStateException("no orientation fits the anchors");
    }

    public static void main(String[] args) throws IOException {
        String input = Files.readString(Path.of(args.length > 0 ? args[0] : "input.txt"));
        System.out.println("Part 1: " + part1(input));
        var anchors = new LinkedHashMap<Integer, Point>();
        anchors.put(1, new Point(47, 30));
        anchors.put(2, new Point(29, 59));
        anchors.put(3, new Point(56, 35));
        System.out.println("Part 2: " + part2(input, anchors, 2026));
    }
}
