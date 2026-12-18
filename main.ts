// Fastest Log Secret Redactor — exact sequential regex semantics, byte-preserving.
//
// Key insight: every pattern character is ASCII and non-ASCII never occurs
// inside a match, so decoding as latin1 (one char per byte) is exact: regex
// \b/\d see the same word/non-word classes as on the UTF-8 text (UTF-8
// lead/continuation bytes are all non-word), and re-encoding as latin1
// reproduces every untouched byte verbatim — CR, trailing spaces, emoji,
// missing final newline included. It also skips UTF-8 decode/encode work.
//
// The three passes run in the mandated order on the evolving text, so a
// [KEY] written by pass 1 correctly breaks an email in pass 2, and the ']'
// of [EMAIL] correctly creates the word boundary a card needs in pass 3.
// Each pass is skipped only when its mandatory trigger byte is absent
// ('_' for keys, '@' for emails, a digit run check is left to the regex).
// CommonJS require on purpose: no ESM reparse/module-resolution overhead at startup.
const { readdirSync, readFileSync, writeFileSync } = require('node:fs');

const inDir = process.env.INPUT_DIR ?? '/input';
const outDir = process.env.OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir)[0];
let text = readFileSync(inDir + '/' + name, 'latin1');

if (text.includes('_')) {
  text = text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
}
if (text.includes('@')) {
  text = text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
}
text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), text, 'latin1');
