# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Samot72/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Samot72/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

A Node.js 22 program (`main.ts`, standard library only) that reads the log
file in `/input/<id>.in` and writes the sanitized text to `/output/<id>.out`,
leaving every non-sensitive byte untouched.

Replacements run in the exact mandated order, each on the evolving text:

1. API tokens `/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` → `[KEY]`
2. Emails `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` → `[EMAIL]`
3. Cards `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` → `[CARD]`

## Why it's fast and exact

- **Latin1 byte view:** every pattern character is ASCII and non-ASCII never
  occurs inside a match, so decoding one char per byte is exact — regex
  `\b`/`\d` see the same classes as on the UTF-8 text, and re-encoding
  reproduces untouched bytes verbatim (CR, trailing spaces, emoji, missing
  final newline). No UTF-8 decode/encode work.
- **Sequential passes preserved:** a `[KEY]` written by pass 1 correctly
  breaks an email in pass 2, and the `]` of `[EMAIL]` creates the word
  boundary a following card needs in pass 3.
- **Trigger guards:** a pass is skipped only when its mandatory byte
  (`_` / `@`) is absent.
- **CommonJS `require`:** avoids ESM reparse/module-resolution startup cost.

## Run

```sh
node main.ts            # reads /input/<id>.in, writes /output/<id>.out
INPUT_DIR=in OUTPUT_DIR=out node main.ts   # local testing override
```

Example: `user=alice@example.com token=sk_… card=4532-1111-2222-3333`
becomes `user=[EMAIL] token=[KEY] card=[CARD]`.

Verified byte-for-byte against all kit examples (including the 1.6 MB
practice log) and 500 randomized fuzz cases against the UTF-8 reference
pipeline.

## License

MIT — see `LICENSE`.
