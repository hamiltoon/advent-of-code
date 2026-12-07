// Advent of Code 2026, day 7: Lava Flows.
//
// Every instruction is a linear equation in the unknown coordinates:
//   "X is at a,b"         ->  X           = (a, b)
//   "Y is dx,dy from X"   ->  Y - X       = (dx, dy)
//   "Z is between X and Y"->  2Z - X - Y  = (0, 0)
// Some names are defined twice and many are never defined at all, so instead
// of following definitions we solve the whole system with Gauss-Jordan
// elimination and read off every location that the equations pin down.
#include <math.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define NAME_LEN 16
#define EPS 1e-9

typedef struct {
    long x, y;
} Point;

typedef struct {
    int v[3];     // variables involved
    double c[3];  // their coefficients
    int n;
    double rhs[2]; // right-hand side for x and y
} Equation;

typedef struct {
    char (*names)[NAME_LEN];
    int count, cap;
    Equation *eqs;
    int rows, row_cap;
    // Filled in by solve(): value per variable, and whether it is determined.
    double (*value)[2];
    bool *known;
} System;

static int find(const System *s, const char *name) {
    for (int i = 0; i < s->count; i++)
        if (strcmp(s->names[i], name) == 0) return i;
    return -1;
}

static int var(System *s, const char *name) {
    int i = find(s, name);
    if (i >= 0) return i;
    if (s->count == s->cap) {
        s->cap = s->cap ? 2 * s->cap : 256;
        s->names = realloc(s->names, (size_t)s->cap * sizeof *s->names);
    }
    snprintf(s->names[s->count], NAME_LEN, "%s", name);
    return s->count++;
}

static void add_equation(System *s, Equation e) {
    if (s->rows == s->row_cap) {
        s->row_cap = s->row_cap ? 2 * s->row_cap : 256;
        s->eqs = realloc(s->eqs, (size_t)s->row_cap * sizeof *s->eqs);
    }
    s->eqs[s->rows++] = e;
}

static bool parse_line(System *s, const char *line) {
    char a[NAME_LEN], b[NAME_LEN], c[NAME_LEN];
    long x, y;
    if (sscanf(line, "%15s is at %ld,%ld", a, &x, &y) == 3) {
        add_equation(s, (Equation){{var(s, a)}, {1}, 1, {(double)x, (double)y}});
    } else if (sscanf(line, "%15s is between %15s and %15s", a, b, c) == 3) {
        add_equation(s, (Equation){{var(s, a), var(s, b), var(s, c)}, {2, -1, -1}, 3, {0, 0}});
    } else if (sscanf(line, "%15s is %ld,%ld from %15s", a, &x, &y, b) == 4) {
        add_equation(s, (Equation){{var(s, a), var(s, b)}, {1, -1}, 2, {(double)x, (double)y}});
    } else {
        return false;
    }
    return true;
}

void parse(System *s, const char *text) {
    memset(s, 0, sizeof *s);
    char line[256];
    for (const char *p = text; *p;) {
        size_t n = strcspn(p, "\n");
        if (n > 0 && n < sizeof line) {
            memcpy(line, p, n);
            line[n] = '\0';
            if (!parse_line(s, line)) fprintf(stderr, "skipping: %s\n", line);
        }
        p += n;
        if (*p == '\n') p++;
    }
}

/* Gauss-Jordan elimination; marks each variable that has a unique value. */
void solve(System *s) {
    int n = s->count, rows = s->rows;
    double **coef = malloc((size_t)rows * sizeof *coef); // dense copy of the equations
    double (*rhs)[2] = malloc((size_t)rows * sizeof *rhs);
    for (int r = 0; r < rows; r++) {
        coef[r] = calloc((size_t)n, sizeof **coef);
        for (int k = 0; k < s->eqs[r].n; k++) coef[r][s->eqs[r].v[k]] += s->eqs[r].c[k];
        rhs[r][0] = s->eqs[r].rhs[0];
        rhs[r][1] = s->eqs[r].rhs[1];
    }
    int *pivot_col = malloc((size_t)rows * sizeof *pivot_col);
    int rank = 0;
    for (int col = 0; col < n && rank < rows; col++) {
        int best = rank;
        for (int r = rank + 1; r < rows; r++)
            if (fabs(coef[r][col]) > fabs(coef[best][col])) best = r;
        if (fabs(coef[best][col]) < EPS) continue;
        double *tmp = coef[best];
        coef[best] = coef[rank];
        coef[rank] = tmp;
        double t0 = rhs[best][0], t1 = rhs[best][1];
        rhs[best][0] = rhs[rank][0], rhs[best][1] = rhs[rank][1];
        rhs[rank][0] = t0, rhs[rank][1] = t1;

        double *prow = coef[rank];
        double scale = prow[col];
        for (int j = col; j < n; j++) prow[j] /= scale;
        rhs[rank][0] /= scale, rhs[rank][1] /= scale;
        for (int r = 0; r < rows; r++) {
            double f = coef[r][col];
            if (r == rank || fabs(f) < EPS) continue;
            for (int j = col; j < n; j++) coef[r][j] -= f * prow[j];
            rhs[r][0] -= f * rhs[rank][0];
            rhs[r][1] -= f * rhs[rank][1];
        }
        pivot_col[rank++] = col;
    }
    s->value = calloc((size_t)n, sizeof *s->value);
    s->known = calloc((size_t)n, sizeof *s->known);
    for (int r = 0; r < rank; r++) {
        int col = pivot_col[r];
        bool alone = true; // no other (free) variable left in this row
        for (int j = 0; j < n && alone; j++)
            if (j != col && fabs(coef[r][j]) > EPS) alone = false;
        if (alone) {
            s->known[col] = true;
            s->value[col][0] = rhs[r][0];
            s->value[col][1] = rhs[r][1];
        }
    }
    for (int r = 0; r < rows; r++) free(coef[r]);
    free(coef);
    free(rhs);
    free(pivot_col);
}

/* Coordinates of a named location; exits if the instructions don't fix it. */
Point locate(System *s, const char *name) {
    int i = find(s, name);
    if (i < 0 || !s->known[i]) {
        fprintf(stderr, "%s cannot be located\n", name);
        exit(1);
    }
    return (Point){lround(s->value[i][0]), lround(s->value[i][1])};
}

void free_system(System *s) {
    free(s->eqs);
    free(s->names);
    free(s->value);
    free(s->known);
}

char *read_file(const char *path) {
    FILE *f = fopen(path, "rb");
    if (!f) {
        perror(path);
        exit(1);
    }
    fseek(f, 0, SEEK_END);
    long size = ftell(f);
    rewind(f);
    char *buf = malloc((size_t)size + 1);
    if (fread(buf, 1, (size_t)size, f) != (size_t)size) {
        perror(path);
        exit(1);
    }
    buf[size] = '\0';
    fclose(f);
    return buf;
}

#ifndef TESTING
int main(int argc, char **argv) {
    char *text = read_file(argc > 1 ? argv[1] : "input.txt");
    System sys;
    parse(&sys, text);
    solve(&sys);
    Point shovel = locate(&sys, "SHOVEL");
    Point x = locate(&sys, "X");
    printf("Part 1: %ld,%ld\n", shovel.x, shovel.y);
    printf("Part 2: %ld,%ld\n", x.x, x.y);
    free_system(&sys);
    free(text);
    return 0;
}
#endif
