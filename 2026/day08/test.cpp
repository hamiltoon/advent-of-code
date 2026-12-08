// Tests for day 8, with plain checks (no test framework needed).
#include <iostream>
#include <string>

#include "wordpass.hpp"

static int failures = 0;

template <typename T>
void check(const std::string& name, const T& expected, const T& actual) {
    if (expected == actual) {
        std::cout << "ok  " << name << '\n';
    } else {
        std::cerr << "FAIL " << name << ": expected " << expected << " got " << actual << '\n';
        ++failures;
    }
}

int main() {
    const std::string steps[] = {
        "abcdea", "abcdeacb", "abcdeacbedc", "abcdeacbedccaed", "abcdeacbedccaedebcae",
        "abcdeacbedccaedebcaecdebca", "abcdeacbedccaedebcaecdebcaaccdebc",
        "abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb",
        "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde",
        "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd",
        "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc",
    };
    for (const auto& s : steps) check("extend to " + std::to_string(s.size()), s, wordpass::extend("abcde", s.size()));

    auto p = wordpass::parse("Seed: abcde\nPassword start: 60\nPassword length: 8\n");
    check<std::string>("part1 example", "dceacbed", wordpass::password(p));

    // letter_at must agree with the brute-force string everywhere we can build it.
    auto built = wordpass::extend("abcde", 200'000);
    bool same = true;
    for (std::uint64_t i = 0; i < built.size(); ++i) same = same && built[i] == wordpass::letter_at("abcde", i);
    check("letter_at matches extend for 200000 letters", true, same);
    check<std::string>("password_far with no shift", "dceacbed", wordpass::password_far(p, 0));
    check<std::string>("part2 example", "edebcaac", wordpass::password_far(p, 100'000'000'000'000));
    return failures ? 1 : 0;
}
