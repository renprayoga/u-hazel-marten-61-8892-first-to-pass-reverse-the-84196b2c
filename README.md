# First to Pass: Reverse the Lines of a File

[![bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/renprayoga/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/renprayoga/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Bounty: https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c

A Node 22 program that reads a UTF-8 text file and writes the same text
to standard output with its lines in reverse order.

## Usage

```sh
node main.js <input-file>
```

`main.ts` carries the identical program for runners that invoke the
TypeScript entrypoint; it contains no TypeScript-only syntax, so Node 22
runs it directly.

## Behaviour

- The input path is the first command-line argument; the result goes to
  standard output.
- Lines are separated by `\n` (U+000A). Output lines are joined by a
  single `\n`, with a final `\n` after the last line.
- Every line keeps exactly the characters it had in the input — a
  carriage return inside a line is content and is preserved.
- An empty input produces empty output. A final line without a trailing
  newline is still a line, and gains its terminating newline in the
  output. Empty lines anywhere (leading, middle, trailing) are kept.

## How it works

The file is processed as raw bytes, never decoded: one native
`Buffer.indexOf` scan records each line's start offset, then each line
is copied once, in reverse order, into a single preallocated output
buffer whose size is known exactly up front (the input size, plus one
byte when the input lacks a final newline). No per-line strings, no
concatenation — linear time and one output allocation even at the
64 MiB / 1,000,000-line ceiling. Writing uses a `writeSync` loop so a
large result is never truncated by a partial pipe write.

## License

MIT — see [LICENSE](LICENSE).
