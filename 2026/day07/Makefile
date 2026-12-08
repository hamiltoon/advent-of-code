CFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
LDLIBS = -lm

day07: day07.c
	$(CC) $(CFLAGS) -o $@ $< $(LDLIBS)

test: test.c day07.c
	$(CC) $(CFLAGS) -o test_day07 test.c $(LDLIBS) && ./test_day07

run: day07
	./day07

clean:
	rm -f day07 test_day07

.PHONY: test run clean
