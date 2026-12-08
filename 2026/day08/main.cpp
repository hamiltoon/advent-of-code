#include <fstream>
#include <iostream>
#include <sstream>

#include "wordpass.hpp"

int main(int argc, char** argv) {
    std::ifstream file(argc > 1 ? argv[1] : "input.txt");
    if (!file) {
        std::cerr << "cannot open input\n";
        return 1;
    }
    std::stringstream buf;
    buf << file.rdbuf();
    auto params = wordpass::parse(buf.str());
    std::cout << "Part 1: " << wordpass::password(params) << '\n';
    std::cout << "Part 2: " << wordpass::password_far(params, 100'000'000'000'000) << '\n';
}
