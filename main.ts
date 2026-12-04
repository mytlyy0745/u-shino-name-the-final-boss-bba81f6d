// Entry program for make.fun competition u-shino-name-the-final-boss-bba81f6d.
// Reads entry.txt, enforces the competition's output gate, writes the text
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// reads the output back and exits non-zero unless the bytes match.
// Node 22+, standard library only, deterministic: no network, no randomness.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error('gate failed: ' + message);
  process.exit(1);
}

const root = dirname(fileURLToPath(import.meta.url));
const inputPath = join(root, 'entry.txt');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const outPath = join(outDir, 'entry.txt');

const bytes = readFileSync(inputPath);
const text = bytes.toString('utf8');

// Improvement B: validate the gate BEFORE writing anything. A final-boss
// name must be a single line, so fail fast with a clear message if the
// entry contains line breaks or control characters.
if (/[\r\n]/.test(text)) fail('entry must be a single line, got line break(s)');
if (/[\u0000-\u001F\u007F]/.test(text)) fail('entry must not contain control characters');
if (text.trim().length === 0) fail('entry must not be only white space');
// Gate for "Name the Final Boss": 1 to 60 characters, one to three
// words, not only white space.
const chars = [...text].length;
if (chars < 1 || chars > 60) fail('entry must be 1 to 60 characters, got ' + chars);
const words = text.trim().split(/\s+/);
if (words.length < 1 || words.length > 3) fail('entry must be one to three words, got ' + words.length);

// Improvement A: verify the output directory really exists before writing,
// instead of trusting mkdirSync to have succeeded silently.
mkdirSync(outDir, { recursive: true });
if (!existsSync(outDir)) fail('output directory does not exist after mkdir: ' + outDir);

writeFileSync(outPath, bytes);
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  console.error('output mismatch: expected ' + bytes.length + ' bytes, got ' + written.length + ' bytes at ' + outPath);
  process.exit(1);
}
console.log('ok: wrote ' + written.length + ' bytes (input ' + bytes.length + ' bytes) to ' + outPath);
