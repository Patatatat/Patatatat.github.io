import fs from 'node:fs/promises';
import path from 'node:path';

const USERNAME = 'Patatatat';
const API_BASE = 'https://api.github.com';
const OUT_FILE = path.resolve('public/data/github-snapshot.json');
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const DESKTOP_BINARY_RE = /\.(exe|msi|msix|dmg|pkg|appimage|deb|rpm)$/i;
const DESKTOP_HINT_RE =
  /\b(desktop\s+(app|application|font manager|game configuration manager|client|tool|software)|electron|avalonia(\s+ui)?|tauri|wpf|winforms|qt\b|gtk\b)\b/i;

const SCREENSHOT_EXCLUDE_RE =
  /(node_modules|(^|\/)site\/|avatar|favicon|apple-touch|icon-maskable|icon-192|icon-512|icons\.svg|artwork\/)/i;

function buildHeaders(extra = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'patatatat-portfolio-sync/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
    ...extra,
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  return headers;
}

async function fetchJson(url, { allow404 = false } = {}) {
  const res = await fetch(url, { headers: buildHeaders() });
  if (allow404 && (res.status === 404 || res.status === 409)) return null;
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function fetchAllRepos() {
  const repos = [];
  let page = 1;
  while (page <= 10) {
    const batch = await fetchJson(
      `${API_BASE}/users/${USERNAME}/repos?per_page=100&type=owner&sort=updated&page=${page}`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    // Strictly exclude private or non-public repositories
    for (const r of batch) {
      if (r.private === false && (!r.visibility || r.visibility === 'public')) {
        repos.push(r);
      }
    }
    if (batch.length < 100) break;
    page += 1;
  }
  return repos;
}

function sanitizeText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/[A-Za-z]:\\Users\\[^\\\s"'`)\]]+/gi, '%LOCALAPPDATA%')
    .replace(/\/Users\/[A-Za-z0-9._-]+/g, '~')
    .replace(/\/home\/[A-Za-z0-9._-]+/g, '~')
    .replace(/\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g, '[REDACTED]')
    .replace(/\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, '[REDACTED]')
    .replace(/\bsk-[A-Za-z0-9_-]{20,}\b/g, '[REDACTED]')
    .replace(/\bAKIA[0-9A-Z]{16}\b/g, '[REDACTED]')
    .replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[REDACTED]')
    .replace(/\(\s*,\s*GitHub Pages\s*\)/gi, '')
    .replace(/\s+\|\s*$/g, '')
    .trim();
}

function normalizeUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

function decodeBase64(content) {
  if (!content) return '';
  return Buffer.from(content.replace(/\n/g, ''), 'base64').toString('utf8');
}

function stripMarkdownInline(str) {
  return str
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseReadmeSummary(rawMarkdown) {
  if (!rawMarkdown) {
    return { title: null, tagline: null, overview: null, features: [] };
  }
  const clean = sanitizeText(rawMarkdown);
  const lines = clean.split(/\r?\n/);

  let title = null;
  let tagline = null;
  let overview = null;
  const features = [];

  for (const line of lines) {
    const t = line.trim();
    if (!title) {
      const h1 = t.match(/^#\s+(.+)$/);
      if (h1) {
        title = stripMarkdownInline(h1[1]);
        continue;
      }
      const htmlH1 = t.match(/<h1[^>]*>(.*?)<\/h1>/i);
      if (htmlH1) {
        title = stripMarkdownInline(htmlH1[1]);
        continue;
      }
    }
  }

  for (const line of lines) {
    const t = line.trim();
    if (
      !t ||
      t.startsWith('#') ||
      t.startsWith('![') ||
      t.startsWith('[![') ||
      t.startsWith('<p') ||
      t.startsWith('</p') ||
      t.startsWith('<img') ||
      t.startsWith('<h1') ||
      t.startsWith('---') ||
      t.startsWith('|') ||
      t.startsWith('```')
    ) {
      continue;
    }
    const stripped = stripMarkdownInline(t.replace(/^>\s*/, ''));
    if (stripped.length < 20) continue;
    if (/^(live\s+(site|demo|app|website)|repository|license)\s*:/i.test(stripped)) continue;
    if (!tagline) {
      tagline = stripped;
    } else if (!overview && stripped !== tagline) {
      overview = stripped;
      break;
    }
  }

  let inFeatures = false;
  for (const line of lines) {
    const t = line.trim();
    if (/^##\s+(core\s+)?(features|capabilities|highlights|main features)/i.test(t)) {
      inFeatures = true;
      continue;
    }
    if (inFeatures && /^##\s+/.test(t)) break;
    if (inFeatures) {
      const bullet = t.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
      if (bullet && features.length < 8) {
        const cleaned = stripMarkdownInline(bullet[1]);
        if (cleaned.length >= 10) features.push(cleaned);
      }
    }
  }

  return { title, tagline, overview, features };
}

function classifyRepo({ repo, releases, readmeText, readmeSummary }) {
  const hasBinaryAssets = releases.some((rel) =>
    rel.assets.some((a) => DESKTOP_BINARY_RE.test(a.name))
  );
  const metaText = [
    repo.name,
    repo.description || '',
    (repo.topics || []).join(' '),
    readmeSummary.tagline || '',
  ].join(' ');
  const readmeHead = (readmeText || '').slice(0, 1200);

  const isDesktop =
    hasBinaryAssets ||
    DESKTOP_HINT_RE.test(metaText) ||
    /cross-platform desktop (application|app|font|game)/i.test(readmeHead) ||
    /desktop application built with/i.test(readmeHead);

  if (isDesktop) return 'desktop';

  const normalizedHomepage = normalizeUrl(repo.homepage);
  if (repo.has_pages || normalizedHomepage) return 'web';

  return 'repository';
}

function humanizeFilename(filename) {
  return filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function pickImages(tree, owner, repoName, branch) {
  if (!tree || !Array.isArray(tree.tree)) return { logoUrl: null, screenshots: [] };
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repoName}/${encodeURIComponent(branch)}`;

  const blobs = tree.tree
    .filter((item) => item.type === 'blob' && /\.(png|jpe?g|webp|svg|ico)$/i.test(item.path))
    .map((item) => item.path);

  // Pick best logo/icon
  const logoPriorities = [
    /^build\/icon\.png$/i,
    /^src\/.+\/assets\/[^/]*256\.png$/i,
    /^src\/.+\/assets\/[^/]+\.png$/i,
    /^public\/icons\/icon-512\.png$/i,
    /^build\/icon\.svg$/i,
    /^public\/favicon\.svg$/i,
    /^assets\/favicon\.svg$/i,
    /^public\/favicon\.png$/i,
    /^src\/.+\/assets\/[^/]+\.ico$/i,
    /^build\/icon\.ico$/i,
  ];

  let logoPath = null;
  for (const re of logoPriorities) {
    const match = blobs.find((p) => re.test(p) && !/node_modules/i.test(p));
    if (match) {
      logoPath = match;
      break;
    }
  }

  // Pick real screenshots (docs/screenshots first)
  const screenshotPaths = blobs.filter((p) => {
    if (!/\.(png|jpe?g|webp)$/i.test(p)) return false;
    if (SCREENSHOT_EXCLUDE_RE.test(p)) return false;
    return /(^|\/)screenshots\//i.test(p);
  });

  const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');
  return {
    logoUrl: logoPath ? `${rawBase}/${encodePath(logoPath)}` : null,
    screenshots: screenshotPaths.slice(0, 8).map((p) => ({
      url: `${rawBase}/${encodePath(p)}`,
      path: p,
      caption: humanizeFilename(path.posix.basename(p)),
    })),
  };
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let idx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await fn(items[current], current);
    }
  });
  await Promise.all(workers);
  return results;
}

async function main() {
  console.log(`Syncing public GitHub data for @${USERNAME}...`);
  const [profileRaw, reposRaw, eventsRaw] = await Promise.all([
    fetchJson(`${API_BASE}/users/${USERNAME}`),
    fetchAllRepos(),
    fetchJson(`${API_BASE}/users/${USERNAME}/events/public?per_page=30`).catch(() => []),
  ]);

  const candidateBlog = normalizeUrl(profileRaw.blog);
  let verifiedBlog = null;
  if (candidateBlog) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(candidateBlog, {
        method: 'HEAD',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': 'patatatat-portfolio-sync/1.0' },
      });
      clearTimeout(timer);
      if (res.ok || (res.status >= 300 && res.status < 400)) {
        verifiedBlog = candidateBlog;
      } else {
        console.log(`Skipping unreachable profile blog (${res.status}): ${candidateBlog}`);
      }
    } catch {
      console.log(`Skipping unreachable profile blog (network error): ${candidateBlog}`);
    }
  }

  const profile = {
    login: profileRaw.login,
    name: profileRaw.name || profileRaw.login,
    avatarUrl: profileRaw.avatar_url,
    htmlUrl: profileRaw.html_url,
    blog: verifiedBlog,
    twitterUsername: profileRaw.twitter_username || null,
    bio: profileRaw.bio ? sanitizeText(profileRaw.bio) : null,
    location: profileRaw.location ? sanitizeText(profileRaw.location) : null,
    publicRepos: reposRaw.length,
    followers: profileRaw.followers ?? 0,
    following: profileRaw.following ?? 0,
    createdAt: profileRaw.created_at,
  };

  console.log(`Found ${reposRaw.length} public repositories. Fetching details...`);

  const projects = await mapWithConcurrency(reposRaw, 6, async (repo) => {
    const [languagesRaw, releasesRaw] = await Promise.all([
      fetchJson(`${API_BASE}/repos/${USERNAME}/${repo.name}/languages`, { allow404: true }),
      fetchJson(`${API_BASE}/repos/${USERNAME}/${repo.name}/releases?per_page=5`, {
        allow404: true,
      }),
    ]);

    const releases = Array.isArray(releasesRaw)
      ? releasesRaw
          .filter((rel) => !rel.draft)
          .map((rel) => ({
            id: rel.id,
            tagName: rel.tag_name,
            name: sanitizeText(rel.name || rel.tag_name),
            publishedAt: rel.published_at,
            htmlUrl: rel.html_url,
            prerelease: Boolean(rel.prerelease),
            body: sanitizeText(rel.body || '').slice(0, 6000),
            assets: Array.isArray(rel.assets)
              ? rel.assets.map((a) => ({
                  name: a.name,
                  size: a.size,
                  downloadCount: a.download_count ?? 0,
                  downloadUrl: a.browser_download_url,
                  contentType: a.content_type || 'application/octet-stream',
                }))
              : [],
          }))
      : [];

    // Fetch README and tree for non-fork active repos, repos with pages, or repos with releases
    const shouldInspectDeeply =
      !repo.fork || repo.has_pages || releases.length > 0 || Boolean(repo.homepage);

    let readmeText = '';
    let logoUrl = null;
    let screenshots = [];
    let pagesUrl = null;

    if (shouldInspectDeeply) {
      const [readmeRes, treeRes] = await Promise.all([
        fetchJson(`${API_BASE}/repos/${USERNAME}/${repo.name}/readme`, { allow404: true }).catch(() => null),
        fetchJson(
          `${API_BASE}/repos/${USERNAME}/${repo.name}/git/trees/${encodeURIComponent(repo.default_branch)}?recursive=1`,
          { allow404: true }
        ).catch(() => null),
      ]);
      if (readmeRes && readmeRes.content) {
        readmeText = decodeBase64(readmeRes.content);
      }
      const images = pickImages(treeRes, USERNAME, repo.name, repo.default_branch);
      logoUrl = images.logoUrl;
      screenshots = images.screenshots;
    }

    if (repo.has_pages) {
      const pagesInfo = await fetchJson(
        `${API_BASE}/repos/${USERNAME}/${repo.name}/pages`,
        { allow404: true }
      ).catch(() => null);
      if (pagesInfo && pagesInfo.html_url) {
        pagesUrl = normalizeUrl(pagesInfo.html_url);
      } else {
        pagesUrl = `https://${USERNAME.toLowerCase()}.github.io/${repo.name}/`;
      }
    }

    const readmeSummary = parseReadmeSummary(readmeText);
    const category = classifyRepo({ repo, releases, readmeText, readmeSummary });
    const normalizedHomepage = normalizeUrl(repo.homepage);

    const cleanDescription = repo.description ? sanitizeText(repo.description) : null;
    const derivedDescription =
      cleanDescription && cleanDescription.length > 4
        ? cleanDescription
        : readmeSummary.tagline || null;

    const liveUrl =
      category === 'web' ? pagesUrl || normalizedHomepage || null : null;
    const docsUrl =
      category === 'desktop' ? pagesUrl || normalizedHomepage || null : null;

    return {
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      displayName:
        category === 'desktop' && readmeSummary.title
          ? readmeSummary.title.split(/[—–-]/)[0].trim()
          : repo.name,
      description: derivedDescription,
      rawDescription: cleanDescription,
      htmlUrl: repo.html_url,
      homepage: normalizedHomepage,
      pagesUrl,
      liveUrl,
      docsUrl,
      category,
      language: repo.language || null,
      languages: languagesRaw && typeof languagesRaw === 'object' ? languagesRaw : {},
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      watchers: repo.watchers_count ?? 0,
      openIssues: repo.open_issues_count ?? 0,
      license: repo.license && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : null,
      defaultBranch: repo.default_branch,
      isFork: Boolean(repo.fork),
      isArchived: Boolean(repo.archived),
      hasPages: Boolean(repo.has_pages),
      sizeKb: repo.size ?? 0,
      createdAt: repo.created_at,
      updatedAt: repo.updated_at,
      pushedAt: repo.pushed_at,
      logoUrl,
      screenshots,
      releases,
      readmeSummary,
    };
  });

  // Sort default: desktop apps with releases first, then web apps, then newest push
  projects.sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());

  // Aggregate language bytes across all public non-fork repos (fallback all if needed)
  const languageTotals = {};
  for (const p of projects) {
    if (p.isFork) continue;
    for (const [lang, bytes] of Object.entries(p.languages)) {
      languageTotals[lang] = (languageTotals[lang] || 0) + Number(bytes || 0);
    }
  }

  const events = Array.isArray(eventsRaw)
    ? eventsRaw.slice(0, 20).map((e) => ({
        id: e.id,
        type: e.type,
        repoName: e.repo?.name || '',
        createdAt: e.created_at,
        action: sanitizeText(e.payload?.action || e.payload?.ref_type || ''),
        tagName: sanitizeText(e.payload?.release?.tag_name || ''),
        branch: sanitizeText(
          typeof e.payload?.ref === 'string'
            ? e.payload.ref.replace(/^refs\/heads\//, '')
            : ''
        ),
      }))
    : [];

  const snapshot = {
    generatedAt: new Date().toISOString(),
    source: TOKEN ? 'github-actions-authenticated' : 'github-public-api',
    profile,
    projects,
    languageTotals,
    events,
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');

  const counts = {
    total: projects.length,
    desktop: projects.filter((p) => p.category === 'desktop').length,
    web: projects.filter((p) => p.category === 'web').length,
    repository: projects.filter((p) => p.category === 'repository').length,
    withReleases: projects.filter((p) => p.releases.length > 0).length,
    withScreenshots: projects.filter((p) => p.screenshots.length > 0).length,
  };
  console.log('Snapshot written:', OUT_FILE);
  console.log('Summary:', JSON.stringify(counts));
}

main().catch((err) => {
  console.error('Sync failed:', err);
  process.exit(1);
});
