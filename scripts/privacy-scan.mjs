// Fails if public files contain things that must never be published: email addresses,
// private IPs, tokens and keys, or known private names. Usage: node scripts/privacy-scan.mjs <dir>...
import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const TEXT = new Set([
  '.html',
  '.js',
  '.css',
  '.json',
  '.xml',
  '.txt',
  '.md',
  '.ts',
  '.tsx',
  '.svg',
  '.mjs',
]);
const RULES = [
  ['email address', /[A-Z0-9._%+-]+@[A-Z0-9-]+\.[A-Z0-9.-]*[A-Z]{2,}/i],
  ['private IPv4 address', /\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){2,3}\b/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{20,}/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Discord bot token', /\b[MN][A-Za-z\d]{23,25}\.[\w-]{6}\.[\w-]{27,}\b/],
  ['Discord snowflake id', /\b\d{17,20}\b/],
  ['old form endpoint', /formspree\.io/i],
];
// Private names (hosts, paths) must not be written in this public file. Supply them through the
// PRIVACY_PATTERNS environment variable (a CI secret) or a git-ignored .privacy-patterns file,
// one regular expression per line.
const extra = [
  ...(process.env.PRIVACY_PATTERNS ?? '').split('\n'),
  ...(await readFile('.privacy-patterns', 'utf8').catch(() => '')).split('\n'),
]
  .map((p) => p.trim())
  .filter(Boolean);
for (const p of extra) RULES.push(['private pattern', new RegExp(p, 'i')]);
// Matching is global so every hit on a line is checked, not just the first.
for (const rule of RULES)
  rule[1] = new RegExp(rule[1].source, `${rule[1].flags.replace('g', '')}g`);

// Allowed matches: placeholders in docs and the font's public licence URL.
const ALLOW = [/noreply@anthropic\.com/, /example\.(?:com|dev)/];
// Values Aayush approved for publication (e.g. the contact email), newline separated.
const approved = (process.env.PRIVACY_ALLOW ?? '')
  .split('\n')
  .map((v) => v.trim())
  .filter(Boolean);

const files = [];
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else if (TEXT.has(extname(p)) && !/\.test\.tsx?$/.test(p)) files.push(p); // tests hold fake data on purpose
  }
}
for (const d of process.argv.slice(2)) await walk(d);

const problems = [];
for (const f of files) {
  const lines = (await readFile(f, 'utf8')).split('\n');
  lines.forEach((line, i) => {
    for (const [name, re] of RULES) {
      for (const [hit] of line.matchAll(re)) {
        if (ALLOW.some((a) => a.test(hit)) || approved.includes(hit)) continue;
        problems.push(`${f}:${i + 1} ${name}: ${hit.slice(0, 40)}`);
      }
    }
  });
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Privacy scan: ${files.length} files clean`);
