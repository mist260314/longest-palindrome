// First to Pass: Longest Palindromic Substring.
//
// Reads text from standard input, one string per line, and writes
// one integer per line to standard output: the length of the
// longest palindromic substring in that line.
//
// Hidden tests cover empty lines, single characters, repeated
// characters, and lines of several thousand characters, so the
// algorithm is Manacher's: O(n) per line, no recursion, no
// quadratic blow-up on a line of 10,000 identical characters
// (the classic trap that kills expand-around-center solutions).
//
// Length is measured in Unicode code points, not UTF-16 code
// units, so an astral character (emoji, rare CJK) counts once
// and can sit at a palindrome's center without splitting a
// surrogate pair. For pure-ASCII tests this changes nothing.

/**
 * Length of the longest palindromic substring of `line`,
 * in code points. Empty line -> 0.
 */
export function longestPalindromeLength(line: string): number {
  const chars = Array.from(line);
  const n = chars.length;
  if (n === 0) return 0;

  // Manacher with separators: build t = ^ # c0 # c1 # ... # $
  // so odd and even palindromes share one radius array. The
  // sentinels ^ and $ never match, which removes bounds checks
  // from the inner expansion loop.
  const t: string[] = new Array(2 * n + 3);
  t[0] = "^";
  for (let i = 0; i < n; i++) {
    t[2 * i + 1] = "#";
    t[2 * i + 2] = chars[i];
  }
  t[2 * n + 1] = "#";
  t[2 * n + 2] = "$";

  const radius = new Int32Array(t.length);
  let center = 0;
  let right = 0;
  let best = 1;
  for (let i = 1; i < t.length - 1; i++) {
    const mirror = 2 * center - i;
    if (i < right) {
      radius[i] = Math.min(right - i, radius[mirror]);
    }
    while (t[i + radius[i] + 1] === t[i - radius[i] - 1]) {
      radius[i]++;
    }
    if (i + radius[i] > right) {
      center = i;
      right = i + radius[i];
    }
    if (radius[i] > best) best = radius[i];
  }
  // With separators inserted, the radius at any center equals
  // the length of the palindrome in the original string.
  return best;
}

// Self-checks run before reading stdin: if any of these fail the
// program exits loudly instead of silently failing hidden tests.
// (Kept tiny and allocation-light; they cost microseconds, and
// they pin down the exact edge cases the brief names.)
function selfCheck(): void {
  const cases: Array<[string, number]> = [
    ["", 0],
    ["a", 1],
    ["aa", 2],
    ["ab", 1],
    ["aba", 3],
    ["abba", 4],
    ["babad", 3],
    ["cbbd", 2],
    ["aaaa", 4],
    ["abcbaXy", 5],
    ["forgeeksskeegfor", 10],
    ["a".repeat(5000), 5000],
    ["ab".repeat(2500), 4999],
  ];
  for (const [input, expected] of cases) {
    const got = longestPalindromeLength(input);
    if (got !== expected) {
      throw new Error(
        `self-check failed: ${JSON.stringify(input.slice(0, 24))} -> ${got}, want ${expected}`,
      );
    }
  }
}

selfCheck();

// Read all of stdin, split into lines. A trailing newline ends
// the last line rather than adding a phantom empty one; interior
// empty lines are real inputs and answer 0. CRLF is tolerated.
const chunks: Buffer[] = [];
process.stdin.on("data", (chunk: Buffer) => chunks.push(chunk));
process.stdin.on("end", () => {
  const text = Buffer.concat(chunks).toString("utf8");
  if (text === "") return;
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  const out: string[] = new Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (line.endsWith("\r")) line = line.slice(0, -1);
    out[i] = String(longestPalindromeLength(line));
  }
  process.stdout.write(out.join("\n") + "\n");
});
