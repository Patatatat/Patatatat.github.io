import fs from 'node:fs/promises';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const SNAPSHOT_PATH = path.resolve('public/data/github-snapshot.json');
const SITE_URL = 'https://patatatat.github.io';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function build404Html() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Redirecting — Andres Guluarte</title>
    <script>
      (function () {
        var target = location.pathname + location.search + location.hash;
        try {
          sessionStorage.setItem('gh-pages-redirect', target);
        } catch (e) {}
        location.replace('/');
      })();
    </script>
  </head>
  <body style="background:#08090C;color:#E5E9F0;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;">
    <p>Loading project page… <a href="/" style="color:#22D3EE;">Return home</a></p>
  </body>
</html>
`;
}

async function main() {
  const indexHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const snapshot = JSON.parse(await fs.readFile(SNAPSHOT_PATH, 'utf8'));

  // Write SPA 404 fallback for future repositories not yet prerendered
  await fs.writeFile(path.join(DIST_DIR, '404.html'), build404Html(), 'utf8');

  const urls = [`${SITE_URL}/`];

  for (const project of snapshot.projects || []) {
    const title = `${project.displayName || project.name} — Andres Guluarte`;
    const desc =
      project.description ||
      `${project.name} — Open-source ${project.category} repository by Andres Guluarte on GitHub.`;
    const canonical = `${SITE_URL}/projects/${project.name}/`;
    const ogImage = project.screenshots?.[0]?.url || project.logoUrl || '';

    let html = indexHtml
      .replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${escapeHtml(desc)}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:title" content="${escapeHtml(title)}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:description" content="${escapeHtml(desc)}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:url" content="${escapeHtml(canonical)}" />`
      );

    if (ogImage) {
      html = html.replace(
        '</head>',
        `    <meta property="og:image" content="${escapeHtml(ogImage)}" />\n  </head>`
      );
    }

    const outDir = path.join(DIST_DIR, 'projects', project.name);
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8');
    urls.push(canonical);
  }

  // Generate sitemap.xml
  const lastmod = (snapshot.generatedAt || new Date().toISOString()).slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u, i) => `  <url>
    <loc>${escapeHtml(u)}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${i === 0 ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');

  // Generate robots.txt
  const robots = `User-agent: *
Allow: /
Sitemap: ${SITE_URL}/sitemap.xml
`;
  await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');

  console.log(
    `Prerendered ${snapshot.projects.length} project routes, 404.html, sitemap.xml, and robots.txt.`
  );
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
