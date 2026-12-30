// Reverse the lines of a text file, byte for byte.
//
// Only the LF byte (0x0A) separates lines. Every other byte -- CR,
// tab, NUL, a UTF-8 BOM, multibyte sequences -- is line content and
// passes through untouched, so working on the raw Buffer instead of
// a decoded string keeps the output exact for any input bytes.
//
// Line semantics: a trailing LF terminates the last line instead of
// starting an extra empty one, so "a\nb" and "a\nb\n" are both the
// two lines "a", "b" and both print "b\na\n". Empty input prints
// nothing; any other output ends with exactly one final LF, and
// empty lines in the middle or at the end stay empty lines.
const fs = require("fs");

function reversed(data) {
  const size = data.length;
  if (size === 0) return data;

  // Record where each line starts. Buffer.indexOf scans in native
  // code, so finding up to a million line starts stays cheap. A
  // start is only recorded when at least one byte follows the LF,
  // which is what keeps a final LF from inventing an empty line.
  const starts = [0];
  let at = data.indexOf(0x0a);
  while (at !== -1 && at + 1 < size) {
    starts.push(at + 1);
    at = data.indexOf(0x0a, at + 1);
  }

  const endsWithLf = data[size - 1] === 0x0a;
  if (starts.length === 1) {
    // A single line reverses to itself; only the final LF may be
    // missing, so skip the copy loop entirely.
    return endsWithLf ? data : Buffer.concat([data, Buffer.from([0x0a])]);
  }

  // The output holds the same bytes as the input, plus one LF when
  // the input did not end with one. Allocate it once, then copy the
  // lines in back-to-front with memcpy-speed Buffer.copy calls.
  const out = Buffer.alloc(size + (endsWithLf ? 0 : 1));
  const tailEnd = endsWithLf ? size - 1 : size;
  let pos = 0;
  for (let i = starts.length - 1; i >= 0; i--) {
    const stop = i + 1 < starts.length ? starts[i + 1] - 1 : tailEnd;
    pos += data.copy(out, pos, starts[i], stop);
    out[pos] = 0x0a;
    pos += 1;
  }
  return out;
}

const inputPath = process.argv[2];
if (inputPath) {
  process.stdout.write(reversed(fs.readFileSync(inputPath)));
} else if (fs.existsSync("/input")) {
  // Harness fallback: no argument means the case file sits in /input
  // and the answer belongs in /output under the matching name.
  const names = fs.readdirSync("/input");
  const picked = names.find((name) => name.endsWith(".in")) || names[0];
  if (picked) {
    const answer = reversed(fs.readFileSync("/input/" + picked));
    fs.mkdirSync("/output", { recursive: true });
    const target = picked.endsWith(".in")
      ? picked.slice(0, -3) + ".out"
      : picked + ".out";
    fs.writeFileSync("/output/" + target, answer);
  }
}
