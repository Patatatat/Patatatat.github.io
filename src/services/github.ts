import type {
  GitHubProfile,
  GitHubSnapshot,
  PortfolioProject,
  ProjectCategory,
  ProjectRelease,
  PublicEvent,
} from '../types/portfolio';
import { VERIFIED_METADATA } from '../data/verifiedMetadata';

const USERNAME = 'Patatatat';
const API_BASE = 'https://api.github.com';
const SNAPSHOT_URL = '/data/github-snapshot.json';
const CACHE_KEY = 'patatatat-portfolio-live-v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const DESKTOP_BINARY_RE = /\.(exe|msi|msix|dmg|pkg|appimage|deb|rpm)$/i;
const DESKTOP_HINT_RE =
  /\b(desktop\s+(app|application|font manager|game configuration manager|client|tool|software)|electron|avalonia(\s+ui)?|tauri|wpf|winforms)\b/i;

interface RawRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  license?: { spdx_id?: string } | null;
  default_branch: string;
  fork: boolean;
  private: boolean;
  visibility?: string;
  archived: boolean;
  has_pages: boolean;
  size: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
}

interface RawRelease {
  id: number;
  tag_name: string;
  name: string | null;
  published_at: string;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
  body: string | null;
  assets: Array<{
    name: string;
    size: number;
    download_count: number;
    browser_download_url: string;
    content_type: string;
  }>;
}

interface LiveCachePayload {
  fetchedAt: number;
  profile: GitHubProfile;
  repos: RawRepo[];
  events: PublicEvent[];
}

export function sanitizePublicText(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .replace(/[A-Za-z]:\\Users\\[^\\\s"'`)\]]+/gi, '%LOCALAPPDATA%')
    .replace(/\/Users\/[A-Za-z0-9._-]+/g, '~')
    .replace(/\/home\/[A-Za-z0-9._-]+/g, '~')
    .replace(/\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g, '[REDACTED]')
    .replace(/\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, '[REDACTED]')
    .replace(/\bsk-[A-Za-z0-9_-]{20,}\b/g, '[REDACTED]')
    .replace(/\bAKIA[0-9A-Z]{16}\b/g, '[REDACTED]')
    .replace(/\(\s*,\s*GitHub Pages\s*\)/gi, '')
    .trim();
}

export function normalizeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

function classifyLiveRepo(repo: RawRepo, existing?: PortfolioProject): ProjectCategory {
  const verified = VERIFIED_METADATA[repo.name];
  if (verified?.categoryOverride) return verified.categoryOverride;
  if (existing && existing.category === 'desktop') return 'desktop';

  const text = [repo.name, repo.description || '', (repo.topics || []).join(' ')].join(' ');
  if (DESKTOP_HINT_RE.test(text)) return 'desktop';

  const hasBinaries = existing?.releases?.some((rel) =>
    rel.assets.some((a) => DESKTOP_BINARY_RE.test(a.name))
  );
  if (hasBinaries) return 'desktop';

  if (repo.has_pages || normalizeUrl(repo.homepage)) return 'web';
  return existing?.category || 'repository';
}

export function mergeWithLiveRepos(
  snapshot: GitHubSnapshot,
  liveRepos: RawRepo[],
  liveProfile?: GitHubProfile,
  liveEvents?: PublicEvent[]
): { snapshot: GitHubSnapshot; newReposCount: number } {
  const existingMap = new Map<string, PortfolioProject>(
    snapshot.projects.map((p) => [p.name.toLowerCase(), p])
  );

  const mergedProjects: PortfolioProject[] = [];
  let newReposCount = 0;

  for (const raw of liveRepos) {
    // Strictly never expose private repositories
    if (raw.private || (raw.visibility && raw.visibility !== 'public')) continue;

    const existing = existingMap.get(raw.name.toLowerCase());
    if (!existing) newReposCount += 1;

    const verified = VERIFIED_METADATA[raw.name];
    const category = classifyLiveRepo(raw, existing);
    const normalizedHomepage = normalizeUrl(raw.homepage);
    const pagesUrl =
      existing?.pagesUrl ||
      (raw.has_pages ? `https://${USERNAME.toLowerCase()}.github.io/${raw.name}/` : null);

    const cleanRawDesc = raw.description ? sanitizePublicText(raw.description) : null;
    const description =
      verified?.tagline ||
      (cleanRawDesc && cleanRawDesc.length > 4 ? cleanRawDesc : existing?.description || null);

    mergedProjects.push({
      id: raw.id,
      name: raw.name,
      fullName: raw.full_name,
      displayName: verified?.displayName || existing?.displayName || raw.name,
      description,
      rawDescription: cleanRawDesc,
      htmlUrl: raw.html_url,
      homepage: normalizedHomepage,
      pagesUrl,
      liveUrl: category === 'web' ? pagesUrl || normalizedHomepage || existing?.liveUrl || null : null,
      docsUrl: category === 'desktop' ? pagesUrl || normalizedHomepage || existing?.docsUrl || null : null,
      category,
      language: raw.language || existing?.language || null,
      languages: existing?.languages || (raw.language ? { [raw.language]: Math.max(raw.size, 1) * 100 } : {}),
      topics: Array.isArray(raw.topics) && raw.topics.length > 0 ? raw.topics : existing?.topics || [],
      stars: raw.stargazers_count ?? 0,
      forks: raw.forks_count ?? 0,
      watchers: raw.watchers_count ?? 0,
      openIssues: raw.open_issues_count ?? 0,
      license:
        raw.license?.spdx_id && raw.license.spdx_id !== 'NOASSERTION'
          ? raw.license.spdx_id
          : existing?.license || null,
      defaultBranch: raw.default_branch,
      isFork: Boolean(raw.fork),
      isArchived: Boolean(raw.archived),
      hasPages: Boolean(raw.has_pages),
      sizeKb: raw.size ?? 0,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
      pushedAt: raw.pushed_at,
      logoUrl: existing?.logoUrl || null,
      screenshots: existing?.screenshots || [],
      releases: existing?.releases || [],
      readmeSummary: existing?.readmeSummary || {
        title: null,
        tagline: null,
        overview: null,
        features: [],
      },
    });
  }

  mergedProjects.sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());

  // Recompute language totals across original repos when snapshot languages exist
  const languageTotals: Record<string, number> = { ...snapshot.languageTotals };
  for (const p of mergedProjects) {
    if (!p.isFork && p.language && !(p.language in languageTotals)) {
      languageTotals[p.language] = Math.max(p.sizeKb, 1) * 100;
    }
  }

  return {
    newReposCount,
    snapshot: {
      ...snapshot,
      profile: liveProfile
        ? { ...liveProfile, publicRepos: mergedProjects.length }
        : { ...snapshot.profile, publicRepos: mergedProjects.length },
      projects: mergedProjects,
      languageTotals,
      events: liveEvents && liveEvents.length > 0 ? liveEvents : snapshot.events,
    },
  };
}

export async function loadSnapshot(): Promise<GitHubSnapshot> {
  const res = await fetch(SNAPSHOT_URL, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Unable to load portfolio snapshot (${res.status})`);
  }
  const data = (await res.json()) as GitHubSnapshot;
  // Apply verified display names/taglines cleanly on top of snapshot
  const enriched = data.projects.map((p) => {
    const v = VERIFIED_METADATA[p.name];
    if (!v) return p;
    return {
      ...p,
      displayName: v.displayName || p.displayName,
      category: v.categoryOverride || p.category,
      description: v.tagline || p.description,
    };
  });
  return { ...data, projects: enriched };
}

function readCache(): LiveCachePayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveCachePayload;
    if (!parsed || typeof parsed.fetchedAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload: LiveCachePayload): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota issues
  }
}

export async function refreshFromGitHubApi(
  baseSnapshot: GitHubSnapshot,
  { force = false }: { force?: boolean } = {}
): Promise<{
  snapshot: GitHubSnapshot;
  state: 'live' | 'cached' | 'rate-limited' | 'error';
  lastSyncedAt: string | null;
  newReposCount: number;
  message: string;
}> {
  const cached = readCache();
  if (!force && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    const merged = mergeWithLiveRepos(
      baseSnapshot,
      cached.repos,
      cached.profile,
      cached.events
    );
    return {
      snapshot: merged.snapshot,
      state: 'cached',
      lastSyncedAt: new Date(cached.fetchedAt).toISOString(),
      newReposCount: merged.newReposCount,
      message: `Synced from cache · ${merged.snapshot.projects.length} public repos`,
    };
  }

  try {
    const [profileRes, reposRes, eventsRes] = await Promise.all([
      fetch(`${API_BASE}/users/${USERNAME}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`${API_BASE}/users/${USERNAME}/repos?per_page=100&type=owner&sort=updated`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`${API_BASE}/users/${USERNAME}/events/public?per_page=20`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (profileRes.status === 403 || reposRes.status === 403 || reposRes.status === 429) {
      return {
        snapshot: baseSnapshot,
        state: 'rate-limited',
        lastSyncedAt: baseSnapshot.generatedAt,
        newReposCount: 0,
        message: 'GitHub API rate limit reached — showing verified snapshot',
      };
    }

    if (!reposRes.ok) {
      throw new Error(`Repos API returned ${reposRes.status}`);
    }

    const reposRaw = (await reposRes.json()) as RawRepo[];
    const publicRepos = reposRaw.filter(
      (r) => r.private === false && (!r.visibility || r.visibility === 'public')
    );

    let liveProfile = baseSnapshot.profile;
    if (profileRes.ok) {
      const p = await profileRes.json();
      const candidateBlog = normalizeUrl(p.blog);
      const safeBlog =
        !baseSnapshot.profile.blog && candidateBlog === 'https://andres.guluarte.com/'
          ? null
          : candidateBlog;
      liveProfile = {
        login: p.login,
        name: p.name || p.login,
        avatarUrl: p.avatar_url,
        htmlUrl: p.html_url,
        blog: safeBlog,
        twitterUsername: p.twitter_username || null,
        bio: p.bio ? sanitizePublicText(p.bio) : null,
        location: p.location ? sanitizePublicText(p.location) : null,
        publicRepos: publicRepos.length,
        followers: p.followers ?? 0,
        following: p.following ?? 0,
        createdAt: p.created_at,
      };
    }

    let liveEvents: PublicEvent[] = baseSnapshot.events;
    if (eventsRes.ok) {
      const evRaw = await eventsRes.json();
      if (Array.isArray(evRaw)) {
        liveEvents = evRaw.slice(0, 20).map((e) => ({
          id: String(e.id),
          type: String(e.type || ''),
          repoName: String(e.repo?.name || ''),
          createdAt: String(e.created_at || ''),
          action: sanitizePublicText(e.payload?.action || e.payload?.ref_type || ''),
          tagName: sanitizePublicText(e.payload?.release?.tag_name || ''),
          branch: sanitizePublicText(
            typeof e.payload?.ref === 'string'
              ? e.payload.ref.replace(/^refs\/heads\//, '')
              : ''
          ),
        }));
      }
    }

    const now = Date.now();
    writeCache({
      fetchedAt: now,
      profile: liveProfile,
      repos: publicRepos,
      events: liveEvents,
    });

    const merged = mergeWithLiveRepos(baseSnapshot, publicRepos, liveProfile, liveEvents);
    return {
      snapshot: merged.snapshot,
      state: 'live',
      lastSyncedAt: new Date(now).toISOString(),
      newReposCount: merged.newReposCount,
      message:
        merged.newReposCount > 0
          ? `Live · ${merged.newReposCount} new repo detected`
          : `Live · ${merged.snapshot.projects.length} public repos`,
    };
  } catch {
    return {
      snapshot: baseSnapshot,
      state: 'error',
      lastSyncedAt: baseSnapshot.generatedAt,
      newReposCount: 0,
      message: 'Showing verified snapshot (offline fallback)',
    };
  }
}

export async function fetchProjectLiveDetails(repoName: string): Promise<{
  releases: ProjectRelease[] | null;
  readmeExcerpt: string | null;
}> {
  const safeName = encodeURIComponent(repoName);
  try {
    const [relRes, rmRes] = await Promise.all([
      fetch(`${API_BASE}/repos/${USERNAME}/${safeName}/releases?per_page=5`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`${API_BASE}/repos/${USERNAME}/${safeName}/readme`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    let releases: ProjectRelease[] | null = null;
    if (relRes.ok) {
      const raw = (await relRes.json()) as RawRelease[];
      releases = raw
        .filter((r) => !r.draft)
        .map((r) => ({
          id: r.id,
          tagName: r.tag_name,
          name: sanitizePublicText(r.name || r.tag_name),
          publishedAt: r.published_at,
          htmlUrl: r.html_url,
          prerelease: Boolean(r.prerelease),
          body: sanitizePublicText(r.body || '').slice(0, 6000),
          assets: (r.assets || []).map((a) => ({
            name: a.name,
            size: a.size,
            downloadCount: a.download_count ?? 0,
            downloadUrl: a.browser_download_url,
            contentType: a.content_type || 'application/octet-stream',
          })),
        }));
    }

    let readmeExcerpt: string | null = null;
    if (rmRes.ok) {
      const data = await rmRes.json();
      if (data && typeof data.content === 'string') {
        const binary = atob(data.content.replace(/\n/g, ''));
        const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
        const decoded = new TextDecoder('utf-8').decode(bytes);
        readmeExcerpt = sanitizePublicText(decoded).slice(0, 4000);
      }
    }

    return { releases, readmeExcerpt };
  } catch {
    return { releases: null, readmeExcerpt: null };
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 86400 * 30) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
