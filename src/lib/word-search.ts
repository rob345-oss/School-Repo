/**
 * Generate a word search grid given a list of words.
 * Returns a 2D char grid plus an answer key (word -> placements).
 * Uses 8-direction placement with backtracking.
 */
export type WordSearchGrid = {
  size: number;
  rows: string[][];
  placements: Array<{
    word: string;
    row: number;
    col: number;
    dRow: number;
    dCol: number;
  }>;
};

const DIRS: Array<{ dRow: number; dCol: number }> = [
  { dRow: 0, dCol: 1 },
  { dRow: 0, dCol: -1 },
  { dRow: 1, dCol: 0 },
  { dRow: -1, dCol: 0 },
  { dRow: 1, dCol: 1 },
  { dRow: -1, dCol: -1 },
  { dRow: 1, dCol: -1 },
  { dRow: -1, dCol: 1 },
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateWordSearch(words: string[]): WordSearchGrid {
  const cleaned = words
    .map((w) => w.toUpperCase().replace(/[^A-Z]/g, ""))
    .filter((w) => w.length > 0)
    .sort((a, b) => b.length - a.length);

  const longest = cleaned[0]?.length ?? 0;
  const size = Math.max(longest + 2, Math.min(20, Math.ceil(Math.sqrt(cleaned.join("").length * 2)) + 2));

  const rows: string[][] = Array.from({ length: size }, () =>
    Array(size).fill("")
  );
  const placements: WordSearchGrid["placements"] = [];

  function tryPlace(word: string): boolean {
    const startCells: Array<[number, number]> = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        startCells.push([r, c]);
      }
    }
    for (const [r, c] of shuffle(startCells)) {
      for (const dir of shuffle(DIRS)) {
        const endR = r + dir.dRow * (word.length - 1);
        const endC = r + dir.dCol * (word.length - 1);
        if (
          endR < 0 ||
          endR >= size ||
          endC < 0 ||
          endC >= size
        )
          continue;
        let ok = true;
        for (let i = 0; i < word.length; i++) {
          const cr = r + dir.dRow * i;
          const cc = c + dir.dCol * i;
          if (cr < 0 || cr >= size || cc < 0 || cc >= size) {
            ok = false;
            break;
          }
          const existing = rows[cr][cc];
          if (existing && existing !== word[i]) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        for (let i = 0; i < word.length; i++) {
          rows[r + dir.dRow * i][c + dir.dCol * i] = word[i];
        }
        placements.push({
          word,
          row: r,
          col: c,
          dRow: dir.dRow,
          dCol: dir.dCol,
        });
        return true;
      }
    }
    return false;
  }

  for (const w of cleaned) tryPlace(w);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!rows[r][c]) {
        rows[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      }
    }
  }

  return { size, rows, placements };
}
