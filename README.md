# makefun-log-secret-redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Elfastsasa1/makefun-log-secret-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Elfastsasa1/makefun-log-secret-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

A single-file Node.js 22 program that masks API keys, e-mail addresses and
16-digit card numbers in a log file. It is the entry for make.fun's
[Fastest Log Secret Redactor: Mask PII & Keys](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
bounty, where the least CPU time over the hidden cases wins.

## Files

* `main.ts` — the entry point make.fun's node22 runtime runs as `node main.ts`.
  It is one line, `import './main.mjs';`, which keeps Node's TypeScript
  type-stripping pass off the hot path.
* `main.mjs` — the whole program, plain JavaScript, standard library only.

## Run it

The program reads the one case in the input directory and writes the sanitized
log to the output directory. Both directories come from `MAKEFUN_INPUT_DIR`
and `MAKEFUN_OUTPUT_DIR`, falling back to `/input` and `/output`:

```sh
mkdir -p /tmp/in /tmp/out
cp case.in /tmp/in/
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/case.out
```

## What it replaces

Three passes over the whole text, in the brief's order, each on the text the
previous pass wrote:

| order | pattern | becomes |
| --- | --- | --- |
| 1 | `/(sk\|pk\|mfk)_[A-Za-z0-9_-]{12,}/g` | `[KEY]` |
| 2 | `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` | `[EMAIL]` |
| 3 | `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` | `[CARD]` |

Every other byte is left exactly as it was: line ends (LF or CR LF), a last
line with no line end, and non-ASCII text all pass through untouched.

## How it is fast

* **latin1, not UTF-8.** Every character the three patterns name is ASCII, so
  on the valid UTF-8 the rules guarantee, working on one character per input
  byte gives the same result as working on the decoded text. Decoding and
  re-encoding a 2 MB log as UTF-8 costs several times the two memcpys latin1
  needs. Nothing is decoded in pieces, so no character can be cut.
* **The e-mail pass is driven from the `@` characters.** As a global regex its
  engine tries a start at every position of the file and the domain alternative
  `[A-Za-z0-9.-]+` cannot fail fast, so that one pass costs about 105 ms on the
  1.8 MB practice log, against about 8 ms for the other two together. Here
  `indexOf` finds the next `@`, the local part is found by walking left over a
  256-entry byte table, and a sticky copy of the brief's own pattern decides
  the match from that start — so the match, its greedy domain and its last part
  are exactly what the global engine would have taken, and the walk from the
  leftmost `@` ahead of the last match's end makes it the leftmost match.
* **The two cheap passes stay whole-text replaces.** The engine's search for
  their first characters is already a vectorised scan; a hand-written scanner
  measured slower.
* **The output is joined once** from a list of pieces and written with the
  latin1 encoding, a direct memcpy.

## Licence

MIT — see [LICENSE](LICENSE).
