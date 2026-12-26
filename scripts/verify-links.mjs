import fs from 'node:fs/promises';
import path from 'node:path';

const SNAPSHOT_PATH = path.resolve('public/data/github-snapshot.json');

async function checkUrl(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'patatatat-portfolio-link-check/1.0' },
    });
    if (res.status === 405 || res.status === 403) {
      res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': 'patatatat-portfolio-link-check/1.0' },
      });
    }
    clearTimeout(timer);
    return { url, status: res.status, ok: res.ok };
  } catch (err) {
    return { url, status: 0, ok: false, error: err.message };
  }
}

async function main() {
  const snapshot = JSON.parse(await fs.readFile(SNAPSHOT_PATH, 'utf8'));
  const urls = new Set();

  if (snapshot.profile?.htmlUrl) urls.add(snapshot.profile.htmlUrl);
  if (snapshot.profile?.blog) urls.add(snapshot.profile.blog);

  for (const p of snapshot.projects || []) {
    if (p.htmlUrl) urls.add(p.htmlUrl);
    if (p.liveUrl) urls.add(p.liveUrl);
    if (p.docsUrl) urls.add(p.docsUrl);
    if (p.logoUrl) urls.add(p.logoUrl);
    for (const s of p.screenshots || []) {
      urls.add(s.url);
    }
    for (const rel of p.releases || []) {
      urls.add(rel.htmlUrl);
      for (const a of rel.assets || []) {
        urls.add(a.downloadUrl);
      }
    }
  }

  const list = Array.from(urls);
  console.log(`Verifying ${list.length} unique URLs...`);

  const results = [];
  let idx = 0;
  const workers = Array.from({ length: 8 }, async () => {
    while (idx < list.length) {
      const u = list[idx++];
      results.push(await checkUrl(u));
    }
  });
  await Promise.all(workers);

  const failed = results.filter((r) => !r.ok);
  console.log(`Checked ${results.length} URLs: ${results.length - failed.length} OK, ${failed.length} failed.`);
  for (const f of failed) {
    console.warn(`  FAIL [${f.status}] ${f.url} ${f.error || ''}`);
  }
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Link verification error:', err);
  process.exit(1);
});
