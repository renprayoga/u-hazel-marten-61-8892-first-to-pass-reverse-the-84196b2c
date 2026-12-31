'use strict';

// Reverse the lines of a UTF-8 text file, writing the result to stdout.
//
// The file is handled as raw bytes, never decoded to a string: line
// boundaries are the byte 0x0A, every other byte (including a carriage
// return that belongs to a line's content, and every byte of a multi-byte
// UTF-8 sequence) is copied through untouched. That makes the output an
// exact byte-for-byte reversal of the input's lines.
//
// Cost is linear with small constants: one native memchr-style scan
// (Buffer.indexOf) to record line starts, one preallocated output buffer
// of exactly the final size, and one native copy per line into it. There
// is no per-line string allocation and no repeated concatenation, so the
// 64 MiB / 1,000,000-line ceiling is handled in a single pass.

const fs = require('node:fs');

function main() {
  const path = process.argv[2];
  if (path === undefined) {
    process.stderr.write('usage: node main.js <input-file>\n');
    process.exitCode = 1;
    return;
  }

  const buf = fs.readFileSync(path);
  const len = buf.length;
  if (len === 0) return; // Empty input produces empty output.

  // Record the start offset of every line. A newline at the very end of
  // the file terminates the last line; it does not begin an extra empty
  // line, so a start is only recorded when a byte follows the newline.
  const starts = [0];
  let nl = buf.indexOf(0x0a, 0);
  while (nl !== -1) {
    if (nl + 1 < len) starts.push(nl + 1);
    nl = buf.indexOf(0x0a, nl + 1);
  }

  // Output size is known exactly: the same line bytes, one newline after
  // each line. That equals the input size when the input already ends in
  // a newline, and one byte more when the final line is unterminated.
  const endsWithNewline = buf[len - 1] === 0x0a;
  const out = Buffer.allocUnsafe(len + (endsWithNewline ? 0 : 1));

  let pos = 0;
  for (let i = starts.length - 1; i >= 0; i--) {
    const start = starts[i];
    // A line ends just before its terminating newline: the next line's
    // start minus one, or (for the last line) EOF, minus the final
    // newline when present.
    const end =
      i + 1 < starts.length
        ? starts[i + 1] - 1
        : endsWithNewline
          ? len - 1
          : len;
    if (end > start) pos += buf.copy(out, pos, start, end);
    out[pos++] = 0x0a;
  }

  // Write synchronously and loop over partial writes: a single async
  // stdout.write of tens of megabytes can be cut short if the process
  // exits before the pipe drains, and writeSync itself may accept only
  // part of the buffer per call.
  let written = 0;
  while (written < pos) {
    written += fs.writeSync(1, out, written, pos - written);
  }
}

main();
