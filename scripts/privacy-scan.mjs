import fs from 'node:fs/promises';
import path from 'node:path';

const SCAN_ROOTS = ['src', 'scripts', 'public', '.github', 'index.html', 'README.md', 'dist'];
const TEXT_EXTS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.html',
  '.css',
  '.md',
  '.yml',
  '.yaml',
  '.svg',
  '.xml',
  '.txt',
]);

// Skip self-referential regex definitions inside this scanner and sync-github.mjs
const SKIP_FILES = new Set([
  path.resolve('scripts/privacy-scan.mjs'),
  path.resolve('scripts/sync-github.mjs'),
]);

const RULES = [
  { name: 'Windows local user path', re: /[A-Za-z]:\\Users\\[^\\\s"'`]+/gi },
  { name: 'Windows local user path (forward slash)', re: /[A-Za-z]:\/Users\/[^/\s"'`]+/gi },
  { name: 'macOS local user path', re: /\/Users\/[A-Za-z0-9._-]+/g },
  { name: 'Linux local home path', re: /\/home\/[A-Za-z0-9._-]+/g },
  { name: 'GitHub classic token', re: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g },
  { name: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g },
  { name: 'OpenAI-style API key', re: /\bsk-[A-Za-z0-9_-]{24,}\b/g },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'Private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: 'Private repository flag in data', re: /"private"\s*:\s*true/gi },
  { name: 'Exposed personal email', re: /\b[A-Za-z0-9._%+-]+@(gmail|outlook|hotmail|yahoo|icloud|proton|live)\.[A-Za-z]{2,}\b/gi },
];

async function collectFiles(target) {
  const abs = path.resolve(target);
  try {
    const stat = await fs.stat(abs);
    if (stat.isFile()) return [abs];
    if (!stat.isDirectory()) return [];
    const entries = await fs.readdir(abs, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const full = path.join(abs, entry.name);
      if (entry.isDirectory()) {
        files.push(...(await collectFiles(full)));
      } else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase())) {
        files.push(full);
      }
    }
    return files;
  } catch {
    return [];
  }
}

async function main() {
  const files = [];
  for (const root of SCAN_ROOTS) {
    files.push(...(await collectFiles(root)));
  }

  const findings = [];
  let scanned = 0;

  for (const file of files) {
    if (SKIP_FILES.has(file)) continue;
    const content = await fs.readFile(file, 'utf8');
    scanned += 1;
    for (const rule of RULES) {
      const matches = content.match(rule.re);
      if (matches) {
        findings.push({
          file: path.relative(process.cwd(), file),
          rule: rule.name,
          sample: matches[0].slice(0, 60),
        });
      }
    }
  }

  console.log(`Privacy scan checked ${scanned} files.`);
  if (findings.length > 0) {
    console.error(`FOUND ${findings.length} POTENTIAL ISSUE(S):`);
    for (const f of findings) {
      console.error(`  - [${f.rule}] ${f.file}: ${f.sample}`);
    }
    process.exit(1);
  }
  console.log('Privacy & security scan PASSED: 0 issues found.');
}

main().catch((err) => {
  console.error('Privacy scan error:', err);
  process.exit(1);
});
