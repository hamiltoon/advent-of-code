//! Advent of Code 2026, day 4: Perilous Pier.

use std::{env, fs};

/// Can the barcode be printed by repeating `period` instructions?
/// Every position with the same index mod `period` must agree on its known colour.
fn fits(code: &[u8], period: usize) -> bool {
    (0..period).all(|start| {
        let mut known = None;
        code.iter()
            .skip(start)
            .step_by(period)
            .all(|&c| match (c, known) {
                (b'?', _) => true,
                (_, None) => {
                    known = Some(c);
                    true
                }
                (_, Some(k)) => k == c,
            })
    })
}

/// Fewest instructions that reproduce the barcode.
fn min_instructions(code: &str) -> usize {
    let code = code.as_bytes();
    (1..=code.len()).find(|&p| fits(code, p)).unwrap_or(1)
}

fn part1(input: &str) -> usize {
    input
        .lines()
        .filter(|l| !l.is_empty())
        .map(min_instructions)
        .sum()
}

/// The lines are really one long barcode split by stray newlines.
fn part2(input: &str) -> usize {
    let code: String = input.split_whitespace().collect();
    min_instructions(&code)
}

fn main() {
    let path = env::args().nth(1).unwrap_or_else(|| "input.txt".into());
    let input = fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"));
    println!("Part 1: {}", part1(&input));
    println!("Part 2: {}", part2(&input));
}

#[cfg(test)]
mod tests {
    use super::*;

    const EXAMPLE: &str = "rgbrgbrgbr\n?rv\no??v???y\n??bg?v??\n??b?????\n???\n";

    #[test]
    fn single_barcodes() {
        for (code, want) in [
            ("rgbrgbrgbr", 3),
            ("?rv", 2),
            ("o??v???y", 5),
            ("??bg?v??", 4),
            ("??b?????", 1),
            ("???", 1),
        ] {
            assert_eq!(min_instructions(code), want, "{code}");
        }
    }

    #[test]
    fn part1_example() {
        assert_eq!(part1(EXAMPLE), 16);
    }

    #[test]
    fn part2_example() {
        let doc = "rro??\n?g\n?g???\n??r?????\n??g?\n??\nyy?v?o\n???v\nb?g??\n?y??v?or\n????r?o\n??\n?????\n?r??v?r\n";
        assert_eq!(part2(doc), 16);
        assert!(fits(b"rrovbrgogryybvro", 16));
    }
}
