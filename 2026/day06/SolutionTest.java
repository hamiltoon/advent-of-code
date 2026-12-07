// Tests for day 6, using plain checks so no JUnit download is needed.
// Run: javac -d out *.java && java -cp out SolutionTest

public final class SolutionTest {
    static final String EXAMPLE = """
            7-8
            6-9,8
            1-4,6
            5-7,6,2
            9-2,4
            3-1
            8-3
            """;

    static void check(String name, Object expected, Object actual) {
        if (!expected.equals(actual)) {
            throw new AssertionError(name + ": expected " + expected + " but was " + actual);
        }
        System.out.println("ok  " + name);
    }

    public static void main(String[] args) {
        check("part1 example", 6, Solution.part1(EXAMPLE));

        var anchors = new java.util.LinkedHashMap<Integer, Solution.Point>();
        anchors.put(1, new Solution.Point(11, 20));
        anchors.put(2, new Solution.Point(10, 22));
        anchors.put(3, new Solution.Point(12, 20));
        check("part2 example", "12,22", Solution.part2(EXAMPLE, anchors, 7));
    }
}
