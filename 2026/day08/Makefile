CXXFLAGS ?= -std=c++20 -O2 -Wall -Wextra -pedantic

day08: main.cpp wordpass.hpp
	$(CXX) $(CXXFLAGS) -o $@ main.cpp

test: test.cpp wordpass.hpp
	$(CXX) $(CXXFLAGS) -o test_day08 test.cpp && ./test_day08

run: day08
	./day08

clean:
	rm -f day08 test_day08

.PHONY: test run clean
