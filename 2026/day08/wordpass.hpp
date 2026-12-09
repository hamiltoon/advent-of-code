// Advent of Code 2026, day 8: Word Pass.
#pragma once

#include <cmath>
#include <cstdint>
#include <sstream>
#include <stdexcept>
#include <string>

namespace wordpass {

struct Params {
    std::string seed;
    std::uint64_t start = 0;  // 1-based position of the first password letter
    std::uint64_t length = 0;
};

inline Params parse(const std::string& text) {
    Params p;
    std::istringstream in(text);
    for (std::string line; std::getline(in, line);) {
        auto colon = line.find(':');
        if (colon == std::string::npos) continue;
        std::string key = line.substr(0, colon);
        std::string value = line.substr(colon + 2);
        if (key == "Seed") p.seed = value;
        else if (key == "Password start") p.start = std::stoull(value);
        else if (key == "Password length") p.length = std::stoull(value);
    }
    if (p.seed.empty()) throw std::runtime_error("missing seed");
    return p;
}

// Step n appends, reversed, the n letters starting at the n-th letter (1-based).
inline std::string extend(std::string s, std::uint64_t min_length) {
    for (std::uint64_t n = 1; s.size() < min_length; ++n) {
        std::string chunk = s.substr(n - 1, n);
        s.append(chunk.rbegin(), chunk.rend());
    }
    return s;
}

inline std::string password(const Params& p) {
    std::uint64_t end = p.start - 1 + p.length;
    return extend(p.seed, end).substr(p.start - 1, p.length);
}

// Letter at 0-based index i of the infinitely extended string, without building it.
// After step k the string has L0 + k(k+1)/2 letters. If i was written by step n at
// offset j into that step's chunk, it copies the letter at index (n-1) + (n-1-j),
// which is far earlier, so a handful of jumps reach the seed.
inline char letter_at(const std::string& seed, std::uint64_t i) {
    const std::uint64_t base = seed.size();
    while (i >= base) {
        std::uint64_t k = i - base;  // index within everything appended so far
        // Smallest n with n(n+1)/2 > k; start from the floating-point estimate.
        auto n = static_cast<std::uint64_t>((std::sqrt(8.0L * k + 1) - 1) / 2);
        while (n * (n + 1) / 2 <= k) ++n;
        while (n > 1 && (n - 1) * n / 2 > k) --n;
        std::uint64_t j = k - (n - 1) * n / 2;  // 0 <= j < n
        i = 2 * n - 2 - j;
    }
    return seed[i];
}

inline std::string password_far(const Params& p, std::uint64_t extra_start) {
    std::string out;
    for (std::uint64_t i = 0; i < p.length; ++i) out += letter_at(p.seed, p.start + extra_start - 1 + i);
    return out;
}

}  // namespace wordpass
