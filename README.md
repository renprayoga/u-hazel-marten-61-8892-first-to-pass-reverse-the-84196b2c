[![](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c) [![](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/renprayoga/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c) [![](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/renprayoga/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

# Reverse the lines of a file

Node 22 program for the make.fun bounty above. It takes the input file path as its first command-line argument and writes the file's lines to standard output in reverse order.

Lines are split on LF only, at the byte level, so carriage returns and every other byte of a line are preserved exactly. A trailing LF ends the last line rather than adding an empty one; the output terminates every line with a single LF, and an empty input produces empty output. Line starts are located with native `Buffer.indexOf` scans and the reversed lines are copied into one preallocated buffer, which handles the maximum 1,000,000 lines / 64 MiB comfortably.

Run it with:

```sh
node main.ts input.txt
```
