#!/usr/bin/env python3
"""Build extra crosswords from MyNeuroAge's own word list.

Plain rules, no AI, no network and no database. The same words always give the
same puzzles, so every result can be reproduced and checked:

    python3 python/generate_crosswords.py          # write src/data/word-mixes.json
    python3 python/generate_crosswords.py --check  # fail if that file is out of date
"""

from __future__ import annotations

import itertools
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORDS = ROOT / "python" / "vocabulary.json"
OUTPUT = ROOT / "src" / "data" / "word-mixes.json"
TITLES = {"no": "Ordmiks", "en": "Word mix", "pl": "Miks słów"}
PER_LEVEL = 3
MAX_DOWN = {1: 3, 2: 3, 3: 4}


def related(a: str, b: str) -> bool:
    """True when one word would give away the other (SOL and SOLEN)."""
    return a.startswith(b) or b.startswith(a)


def layouts(level: int, words: list[dict]):
    """Every puzzle with one word across and at least two words down through it."""
    for spine in words:
        slots = [
            (col, offset, word)
            for col, letter in enumerate(spine["answer"])
            for word in words
            if not related(word["answer"], spine["answer"])
            for offset, other in enumerate(word["answer"])
            if other == letter
        ]
        for size in range(2, MAX_DOWN[level] + 1):
            for chosen in itertools.combinations(slots, size):
                # An empty column between the down words, so no accidental words form.
                if any(b[0] - a[0] < 2 for a, b in itertools.pairwise(chosen)):
                    continue
                answers = [c[2]["answer"] for c in chosen]
                if any(related(a, b) for a, b in itertools.combinations(answers, 2)):
                    continue
                yield spine, chosen


def score(layout, used: dict[str, int], spines: set[str]) -> tuple:
    """Lower is better: unused words first, then a new word across, then more words."""
    spine, chosen = layout
    answers = [spine["answer"], *(c[2]["answer"] for c in chosen)]
    height = max(c[1] for c in chosen) + max(len(c[2]["answer"]) - c[1] for c in chosen)
    return (
        spine["answer"] in spines,
        sum(used.get(a, 0) for a in answers) / len(answers),
        spine["wasSpine"],
        -len(answers),
        height,
        answers,
        [(c[0], c[1]) for c in chosen],
    )


def place(spine: dict, chosen) -> list[dict]:
    row = max(offset for _, offset, _ in chosen)

    def entry(word, r, c, direction):
        return {
            "answer": word["answer"],
            "clue": word["clue"],
            "hint": word["hint"],
            "row": r,
            "col": c,
            "direction": direction,
        }

    return [
        entry(spine, row, 0, "across"),
        *(entry(word, row - offset, col, "down") for col, offset, word in chosen),
    ]


def generate() -> list[dict]:
    vocabulary = json.loads(WORDS.read_text(encoding="utf-8"))
    puzzles = []
    for language, levels in vocabulary.items():
        for key, words in levels.items():
            level = int(key)
            options = list(layouts(level, words))
            used: dict[str, int] = {}
            spines: set[str] = set()
            for number in range(1, PER_LEVEL + 1):
                best = min(options, key=lambda o: score(o, used, spines))
                spine, chosen = best
                spines.add(spine["answer"])
                for answer in [spine["answer"], *(c[2]["answer"] for c in chosen)]:
                    used[answer] = used.get(answer, 0) + 1
                puzzles.append(
                    {
                        "id": f"mix-{language}-{level}-{number}",
                        "language": language,
                        "level": level,
                        "title": f"{TITLES[language]} {number}",
                        "words": place(spine, chosen),
                    }
                )
    return puzzles


def main() -> int:
    text = json.dumps(generate(), ensure_ascii=False, indent=2) + "\n"
    if "--check" in sys.argv:
        current = OUTPUT.read_text(encoding="utf-8") if OUTPUT.exists() else ""
        print("up to date" if current == text else "out of date: run without --check")
        return int(current != text)
    OUTPUT.write_text(text, encoding="utf-8")
    print(f"wrote {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
