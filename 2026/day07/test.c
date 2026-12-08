// Tests for day 7: compiles the solution without its main().
#define TESTING
#include "day07.c"

static const char *EXAMPLE =
    "A is at 10606,13707\n"
    "B is +17,-161 from A\n"
    "C is -91,+60 from D\n"
    "E is at 10379,13888\n"
    "G is +0,-0 from H\n"
    "SHOVEL is between F and C\n"
    "F is at 9960,13817\n"
    "D is between E and B\n";

static int failures = 0;

static void expect(System *s, const char *name, long x, long y) {
    Point p = locate(s, name);
    if (p.x != x || p.y != y) {
        fprintf(stderr, "FAIL %s: expected %ld,%ld got %ld,%ld\n", name, x, y, p.x, p.y);
        failures++;
    } else {
        printf("ok  %s = %ld,%ld\n", name, x, y);
    }
}

static void expect_unknown(System *s, const char *name) {
    int i = find(s, name);
    if (i >= 0 && s->known[i]) {
        fprintf(stderr, "FAIL %s should be undetermined\n", name);
        failures++;
    } else {
        printf("ok  %s is undetermined\n", name);
    }
}

int main(void) {
    System s;
    parse(&s, EXAMPLE);
    solve(&s);
    expect(&s, "B", 10623, 13546);
    expect(&s, "D", 10501, 13717);
    expect(&s, "C", 10410, 13777);
    expect(&s, "SHOVEL", 10185, 13797);
    expect_unknown(&s, "G"); // G and H only relate to each other
    free_system(&s);

    // Part 2 needs relations solved "backwards": only P and M are given, yet
    // M is between P and Q, and Q is an offset from R, so both are fixed.
    parse(&s, "P is at 0,0\nM is at 10,4\nM is between P and Q\nQ is +2,-2 from R\nX is between R and P\n");
    solve(&s);
    expect(&s, "Q", 20, 8);
    expect(&s, "R", 18, 10);
    expect(&s, "X", 9, 5);
    free_system(&s);
    return failures ? 1 : 0;
}
