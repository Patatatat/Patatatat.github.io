import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  GitFork,
  Github,
  Globe,
  HardDrive,
  Image as ImageIcon,
  Keyboard,
  Monitor,
  Scale,
  ShieldCheck,
  Smartphone,
  Star,
  Tag,
  Terminal,
} from 'lucide-react';
import type {
  PlatformSupportEntry,
  PortfolioProject,
  ProjectRelease,
  ReleaseAsset,
} from '../types/portfolio';
import { LANGUAGE_COLORS, VERIFIED_METADATA } from '../data/verifiedMetadata';
import {
  fetchProjectLiveDetails,
  formatBytes,
  formatShortDate,
} from '../services/github';
import { ScreenshotLightbox } from '../components/ScreenshotLightbox';

interface ProjectDetailPageProps {
  projects: PortfolioProject[];
  loading: boolean;
}

function classifyAssetBadge(name: string): { label: string; cls: string } {
  const lower = name.toLowerCase();
  if (/setup|installer|\.msi$/.test(lower)) {
    return { label: 'Installer', cls: 'bg-[var(--accent-soft)] text-[var(--accent)]' };
  }
  if (/portable/.test(lower) || (/\.exe$/.test(lower) && !/setup/.test(lower))) {
    return { label: 'Portable', cls: 'bg-[var(--emerald-soft)] text-[var(--emerald)]' };
  }
  if (/sha256|checksum|sum/i.test(lower)) {
    return { label: 'Checksums', cls: 'bg-[var(--violet-soft)] text-[var(--violet)]' };
  }
  if (/\.appimage$|\.deb$|\.rpm$/.test(lower)) {
    return { label: 'Linux', cls: 'bg-[var(--amber-soft)] text-[var(--amber)]' };
  }
  if (/\.dmg$|\.pkg$/.test(lower)) {
    return { label: 'macOS', cls: 'bg-[var(--amber-soft)] text-[var(--amber)]' };
  }
  return { label: 'Asset', cls: 'bg-[var(--bg-subtle)] text-[var(--text-muted)]' };
}

function platformStatusBadge(status: PlatformSupportEntry['status']) {
  switch (status) {
    case 'runtime-tested':
      return {
        label: 'Runtime Tested',
        cls: 'bg-[var(--emerald-soft)] text-[var(--emerald)] border-[var(--emerald)]/30',
      };
    case 'ci-built':
      return {
        label: 'CI Configured',
        cls: 'bg-[var(--amber-soft)] text-[var(--amber)] border-[var(--amber)]/30',
      };
    case 'supported':
      return {
        label: 'Primary Target',
        cls: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30',
      };
    case 'architectural':
      return {
        label: 'Planned / Arch.',
        cls: 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-strong)]',
      };
  }
}

export function ProjectDetailPage({ projects, loading }: ProjectDetailPageProps) {
  const { repoName } = useParams<{ repoName: string }>();
  const project = useMemo(
    () => projects.find((p) => p.name.toLowerCase() === (repoName || '').toLowerCase()) || null,
    [projects, repoName]
  );

  const [liveReleases, setLiveReleases] = useState<ProjectRelease[] | null>(null);
  const [liveReadme, setLiveReadme] = useState<string | null>(null);
  const [activeInstallId, setActiveInstallId] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [showReleaseNotes, setShowReleaseNotes] = useState(false);
  const [showIframe, setShowIframe] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');

  const meta = project ? VERIFIED_METADATA[project.name] : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setLightboxIdx(null);
    setShowIframe(false);
    setShowReleaseNotes(false);
    setLiveReleases(null);
    setLiveReadme(null);

    if (meta?.installMethods?.[0]?.id) {
      setActiveInstallId(meta.installMethods[0].id);
    } else {
      setActiveInstallId('source');
    }
  }, [repoName, meta?.installMethods]);

  useEffect(() => {
    if (!project) return;
    document.title = `${project.displayName} — Andres Guluarte`;

    let cancelled = false;
    fetchProjectLiveDetails(project.name).then(({ releases, readmeExcerpt }) => {
      if (cancelled) return;
      if (releases) setLiveReleases(releases);
      if (readmeExcerpt) setLiveReadme(readmeExcerpt);
    });

    return () => {
      cancelled = true;
    };
  }, [project]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (loading && !project) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <p className="font-mono text-sm text-[var(--text-muted)]">Loading project details…</p>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <div className="card-surface rounded-2xl p-10">
          <h1 className="font-display text-2xl font-bold text-[var(--text)]">
            Project not found in public catalog
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            The repository <span className="font-mono text-[var(--text)]">{repoName}</span> may
            be private, renamed, or not yet synced from GitHub.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-text)]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Portfolio</span>
            </Link>
            {repoName && (
              <a
                href={`https://github.com/Patatatat/${encodeURIComponent(repoName)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
              >
                <Github className="h-4 w-4" />
                <span>Check on GitHub</span>
              </a>
            )}
          </div>
        </div>
      </main>
    );
  }

  const releases = liveReleases ?? project.releases;
  const latestRelease = releases[0] || null;
  const installMethods = meta?.installMethods || [
    {
      id: 'source',
      label: 'Clone & Build',
      description: 'Inspect the repository README for language-specific setup instructions.',
      commands: [
        `git clone ${project.htmlUrl}.git`,
        `cd ${project.name}`,
      ],
    },
  ];
  const currentInstall =
    installMethods.find((m) => m.id === activeInstallId) || installMethods[0];

  const langEntries = Object.entries(project.languages)
    .filter(([, b]) => b > 0)
    .sort((a, b) => b[1] - a[1]);
  const langTotalBytes = langEntries.reduce((s, [, b]) => s + b, 0);

  const primaryAsset: ReleaseAsset | null =
    latestRelease?.assets.find((a) => /setup|installer/i.test(a.name)) ||
    latestRelease?.assets.find((a) => /\.(exe|msi|dmg|appimage|deb)$/i.test(a.name)) ||
    null;

  const featuresList =
    meta?.features ||
    project.readmeSummary.features.map((text) => {
      const [head, ...rest] = text.split(/\s+[—–:]\s+/);
      return rest.length > 0
        ? { title: head, description: rest.join(' — ') }
        : { title: 'Capability', description: text };
    });

  const isDesktop = project.category === 'desktop';
  const isWeb = project.category === 'web';

  return (
    <main className="pb-20">
      {/* Top Hero Header */}
      <section className="border-b border-[var(--border)] bg-grid-pattern">
        <div className="hero-radial">
          <div className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Projects</span>
            </Link>

            <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-4 sm:gap-5">
                {project.logoUrl ? (
                  <img
                    src={project.logoUrl}
                    alt={`${project.displayName} logo`}
                    className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] object-contain p-2 sm:h-20 sm:w-20"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent)] sm:h-20 sm:w-20">
                    {isDesktop ? (
                      <Monitor className="h-8 w-8" />
                    ) : isWeb ? (
                      <Globe className="h-8 w-8" />
                    ) : (
                      <Code2 className="h-8 w-8" />
                    )}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        isDesktop
                          ? 'bg-[var(--amber-soft)] text-[var(--amber)]'
                          : isWeb
                            ? 'bg-[var(--emerald-soft)] text-[var(--emerald)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {isDesktop ? 'Desktop Application' : isWeb ? 'Web Application' : 'Repository'}
                    </span>

                    {(latestRelease?.tagName || meta?.versionLabel) && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text)]">
                        <Tag className="h-3 w-3 text-[var(--accent)]" />
                        {latestRelease?.tagName || meta?.versionLabel}
                      </span>
                    )}

                    {project.license && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                        <Scale className="h-3 w-3" />
                        {project.license}
                      </span>
                    )}
                  </div>

                  <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
                    {project.displayName}
                  </h1>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                    {project.description || 'Open-source public repository hosted on GitHub.'}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-[var(--text-dim)]">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5" /> {project.stars} stars
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5" /> {project.forks} forks
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Updated {formatShortDate(project.pushedAt)}
                    </span>
                    {project.language && (
                      <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: LANGUAGE_COLORS[project.language] || '#94A3B8' }}
                        />
                        {project.language}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-stretch">
                {isDesktop && primaryAsset && (
                  <a
                    href={primaryAsset.downloadUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-90"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download {latestRelease?.tagName}</span>
                  </a>
                )}

                {isDesktop && !primaryAsset && (
                  <a
                    href="#install"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-90"
                  >
                    <Terminal className="h-4 w-4" />
                    <span>Build Instructions</span>
                  </a>
                )}

                {isWeb && project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--emerald)] px-5 py-3 text-sm font-semibold text-[#041A12] transition-opacity hover:opacity-90"
                  >
                    <Globe className="h-4 w-4" />
                    <span>Launch Live App</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}

                <a
                  href={project.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Github className="h-4 w-4" />
                  <span>View Source Code</span>
                </a>

                {project.docsUrl && (
                  <a
                    href={project.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Project Docs Site</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {meta?.statusNote && (
              <div className="mt-8 rounded-xl border border-[var(--amber)]/30 bg-[var(--amber-soft)] px-4 py-3 text-sm text-[var(--text)]">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--amber)]">
                  Release Status:{' '}
                </span>
                {meta.statusNote}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-12 sm:px-6 lg:px-8">
        {/* Screenshots Gallery */}
        {project.screenshots.length > 0 ? (
          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-[var(--text)]">Screenshots &amp; Preview</h2>
              <span className="font-mono text-xs text-[var(--text-dim)]">
                Click any image to expand
              </span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.screenshots.map((shot, idx) => (
                <button
                  key={shot.url}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="card-surface card-surface-hover group cursor-pointer overflow-hidden rounded-2xl text-left"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[var(--bg)]">
                    <img
                      src={shot.url}
                      alt={shot.caption}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border)] px-3.5 py-2.5">
                    <span className="truncate text-xs font-medium text-[var(--text-muted)]">
                      {shot.caption}
                    </span>
                    <Eye className="h-3.5 w-3.5 shrink-0 text-[var(--text-dim)] group-hover:text-[var(--accent)]" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        ) : (
          isDesktop && (
            <section className="card-surface flex flex-col items-center justify-center rounded-2xl border-dashed p-10 text-center">
              <ImageIcon className="h-8 w-8 text-[var(--text-dim)]" />
              <h2 className="mt-3 font-display text-lg font-semibold text-[var(--text)]">
                No public screenshots published yet
              </h2>
              <p className="mt-1 max-w-md text-sm text-[var(--text-muted)]">
                Screenshots are pulled directly from this repository&apos;s public assets. Once
                screenshots are committed to GitHub, they will appear here automatically.
              </p>
            </section>
          )
        )}

        {/* Opt-in Live Web App Preview */}
        {isWeb && project.liveUrl && (
          <section className="card-surface overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)]/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[var(--emerald)]" />
                <span className="font-display text-sm font-semibold text-[var(--text)]">
                  Live Web Preview
                </span>
                <span className="hidden truncate font-mono text-xs text-[var(--text-dim)] sm:inline">
                  {project.liveUrl}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {showIframe && (
                  <div className="flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewViewport('desktop')}
                      aria-label="Desktop viewport"
                      className={`cursor-pointer rounded-md p-1.5 ${
                        previewViewport === 'desktop'
                          ? 'bg-[var(--bg-subtle)] text-[var(--text)]'
                          : 'text-[var(--text-dim)]'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewViewport('mobile')}
                      aria-label="Mobile viewport"
                      className={`cursor-pointer rounded-md p-1.5 ${
                        previewViewport === 'mobile'
                          ? 'bg-[var(--bg-subtle)] text-[var(--text)]'
                          : 'text-[var(--text-dim)]'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowIframe((v) => !v)}
                  className="cursor-pointer rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {showIframe ? 'Hide Preview' : 'Load Interactive Preview'}
                </button>
              </div>
            </div>

            {showIframe ? (
              <div className="flex justify-center bg-[var(--bg)] p-4">
                <iframe
                  title={`${project.displayName} live preview`}
                  src={project.liveUrl}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  className={`rounded-xl border border-[var(--border)] bg-white transition-all ${
                    previewViewport === 'mobile'
                      ? 'h-[640px] w-[390px] max-w-full'
                      : 'h-[580px] w-full'
                  }`}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                <p className="max-w-lg text-sm text-[var(--text-muted)]">
                  Load the live deployed site directly inside this preview frame, or open it in a
                  full browser tab for the best experience.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowIframe(true)}
                    className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)]"
                  >
                    Load Interactive Preview
                  </button>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--text)]"
                  >
                    <span>Open in New Tab</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Detailed Overview + Sidebar */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Overview */}
            <div>
              <h2 className="text-2xl font-bold text-[var(--text)]">Overview</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                {meta?.detailedDescription ? (
                  meta.detailedDescription.map((para, i) => <p key={i}>{para}</p>)
                ) : project.readmeSummary.overview ? (
                  <p>{project.readmeSummary.overview}</p>
                ) : (
                  <p>
                    {project.description ||
                      'Explore the full documentation and source code directly on GitHub.'}
                  </p>
                )}
              </div>
            </div>

            {/* Features Grid */}
            {featuresList.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-[var(--text)]">Main Features</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {featuresList.map((feat, idx) => (
                    <div key={`${feat.title}-${idx}`} className="card-surface rounded-2xl p-5">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--emerald)]" />
                        <div>
                          <h3 className="font-display text-sm font-semibold text-[var(--text)]">
                            {feat.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                            {feat.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Desktop Downloads / GitHub Releases Section */}
            {isDesktop && (
              <section id="downloads" className="scroll-mt-24">
                <h2 className="text-2xl font-bold text-[var(--text)]">
                  Downloads &amp; GitHub Releases
                </h2>
                {latestRelease ? (
                  <div className="card-surface mt-4 overflow-hidden rounded-2xl">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)]/50 px-5 py-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg font-bold text-[var(--text)]">
                            {latestRelease.name}
                          </span>
                          <span className="rounded-full bg-[var(--emerald-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--emerald)]">
                            Latest
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-[var(--text-dim)]">
                          Published {formatShortDate(latestRelease.publishedAt)} · Tag{' '}
                          {latestRelease.tagName}
                        </p>
                      </div>
                      <a
                        href={latestRelease.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                      >
                        <span>Release on GitHub</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="divide-y divide-[var(--border)]">
                      {latestRelease.assets.map((asset) => {
                        const badge = classifyAssetBadge(asset.name);
                        return (
                          <div
                            key={asset.name}
                            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="break-all font-mono text-sm font-medium text-[var(--text)]">
                                  {asset.name}
                                </span>
                                <span
                                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${badge.cls}`}
                                >
                                  {badge.label}
                                </span>
                              </div>
                              <p className="mt-1 font-mono text-[11px] text-[var(--text-dim)]">
                                {formatBytes(asset.size)} · {asset.downloadCount} download
                                {asset.downloadCount === 1 ? '' : 's'}
                              </p>
                            </div>
                            <a
                              href={asset.downloadUrl}
                              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-90"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download</span>
                            </a>
                          </div>
                        );
                      })}
                    </div>

                    {latestRelease.body && (
                      <div className="border-t border-[var(--border)] px-5 py-3">
                        <button
                          type="button"
                          onClick={() => setShowReleaseNotes((v) => !v)}
                          className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
                        >
                          <span>Release Notes ({latestRelease.tagName})</span>
                          {showReleaseNotes ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                        {showReleaseNotes && (
                          <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs leading-relaxed text-[var(--text-muted)]">
                            {latestRelease.body}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="card-surface mt-4 rounded-2xl p-6">
                    <p className="font-display text-base font-semibold text-[var(--text)]">
                      No public release binaries published yet
                    </p>
                    <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                      This page checks GitHub Releases automatically whenever opened. Until a
                      release is tagged, you can inspect the source code or follow the verified
                      build instructions below.
                    </p>
                    <a
                      href={`${project.htmlUrl}/releases`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline"
                    >
                      <span>Check GitHub Releases</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </section>
            )}

            {/* Installation Instructions */}
            <section id="install" className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-[var(--text)]">Installation Instructions</h2>
              <div className="card-surface mt-4 overflow-hidden rounded-2xl">
                {installMethods.length > 1 && (
                  <div className="flex flex-wrap gap-1 border-b border-[var(--border)] bg-[var(--bg-subtle)]/50 p-2">
                    {installMethods.map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setActiveInstallId(method.id)}
                        className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          currentInstall.id === method.id
                            ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {method.label}
                        {method.badge && (
                          <span className="ml-1.5 font-mono text-[10px] text-[var(--accent)]">
                            {method.badge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <div className="p-5">
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                    {currentInstall.description}
                  </p>

                  {currentInstall.fileNameHint && latestRelease && (
                    <p className="mt-3 font-mono text-xs text-[var(--text-dim)]">
                      Expected file:{' '}
                      <span className="text-[var(--text)]">{currentInstall.fileNameHint}</span>
                    </p>
                  )}

                  {currentInstall.commands && currentInstall.commands.length > 0 && (
                    <div className="relative mt-4 overflow-hidden rounded-xl border border-[var(--border)] bg-[#06070A]">
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                        <span className="font-mono text-[11px] text-white/50">Terminal</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              currentInstall.id,
                              currentInstall.commands!.filter((l) => !l.startsWith('#')).join('\n')
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/15 px-2 py-1 font-mono text-[10px] text-white/80 hover:bg-white/10"
                        >
                          {copiedId === currentInstall.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                        {currentInstall.commands.join('\n')}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Supported Operating Systems */}
            {meta?.platforms && meta.platforms.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-[var(--text)]">
                  Supported Operating Systems
                </h2>
                <div className="mt-4 space-y-3">
                  {meta.platforms.map((os) => {
                    const badge = platformStatusBadge(os.status);
                    return (
                      <div
                        key={`${os.platform}-${os.architecture}`}
                        className="card-surface rounded-2xl p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <HardDrive className="h-4 w-4 text-[var(--accent)]" />
                            <h3 className="font-display text-base font-semibold text-[var(--text)]">
                              {os.platform}{' '}
                              <span className="font-mono text-xs font-normal text-[var(--text-dim)]">
                                ({os.architecture})
                              </span>
                            </h3>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                          {os.notes}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Keyboard Shortcuts (when verified) */}
            {meta?.keyboardShortcuts && meta.keyboardShortcuts.length > 0 && (
              <section>
                <div className="flex items-center gap-2">
                  <Keyboard className="h-5 w-5 text-[var(--accent)]" />
                  <h2 className="text-2xl font-bold text-[var(--text)]">Keyboard Shortcuts</h2>
                </div>
                <div className="card-surface mt-4 divide-y divide-[var(--border)] overflow-hidden rounded-2xl">
                  {meta.keyboardShortcuts.map((s) => (
                    <div
                      key={s.keys}
                      className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
                    >
                      <span className="text-[var(--text-muted)]">{s.action}</span>
                      <kbd className="rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-0.5 font-mono text-xs text-[var(--text)]">
                        {s.keys}
                      </kbd>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Live README excerpt for generic repos without verified metadata */}
            {!meta && liveReadme && (
              <section>
                <h2 className="text-2xl font-bold text-[var(--text)]">Repository README</h2>
                <pre className="card-surface mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-2xl p-5 font-mono text-xs leading-relaxed text-[var(--text-muted)]">
                  {liveReadme}
                </pre>
              </section>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {/* System Requirements */}
            {meta?.systemRequirements && (
              <div className="card-surface rounded-2xl p-5">
                <h3 className="font-display text-base font-bold text-[var(--text)]">
                  System Requirements
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {meta.systemRequirements.map((req) => (
                    <li key={req} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Privacy & Security Highlights */}
            {meta?.securityHighlights && (
              <div className="card-surface rounded-2xl p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[var(--emerald)]" />
                  <h3 className="font-display text-base font-bold text-[var(--text)]">
                    Privacy &amp; Security
                  </h3>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {meta.securityHighlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--emerald)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tech Stack & Language Breakdown */}
            <div className="card-surface rounded-2xl p-5">
              <h3 className="font-display text-base font-bold text-[var(--text)]">
                Stack &amp; Languages
              </h3>
              {meta?.techStack && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {meta.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-[11px] text-[var(--text-muted)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {langEntries.length > 0 && langTotalBytes > 0 && (
                <div className="mt-4 border-t border-[var(--border)] pt-4">
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    {langEntries.slice(0, 6).map(([lang, bytes]) => (
                      <div
                        key={lang}
                        style={{
                          width: `${(bytes / langTotalBytes) * 100}%`,
                          backgroundColor: LANGUAGE_COLORS[lang] || '#94A3B8',
                        }}
                      />
                    ))}
                  </div>
                  <ul className="mt-3 space-y-1.5 font-mono text-[11px]">
                    {langEntries.slice(0, 6).map(([lang, bytes]) => (
                      <li key={lang} className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: LANGUAGE_COLORS[lang] || '#94A3B8' }}
                          />
                          {lang}
                        </span>
                        <span className="text-[var(--text-dim)]">
                          {((bytes / langTotalBytes) * 100).toFixed(1)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Source & License Card */}
            <div className="card-surface rounded-2xl p-5">
              <h3 className="font-display text-base font-bold text-[var(--text)]">
                Repository &amp; License
              </h3>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-dim)]">Repository</dt>
                  <dd className="font-mono text-[var(--text)]">{project.fullName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-dim)]">License</dt>
                  <dd className="font-mono text-[var(--text)]">
                    {project.license || 'Not specified'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-dim)]">Default Branch</dt>
                  <dd className="font-mono text-[var(--text)]">{project.defaultBranch}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-dim)]">Created</dt>
                  <dd className="font-mono text-[var(--text)]">
                    {formatShortDate(project.createdAt)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-dim)]">Last Pushed</dt>
                  <dd className="font-mono text-[var(--text)]">
                    {formatShortDate(project.pushedAt)}
                  </dd>
                </div>
              </dl>
              <a
                href={project.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Open on GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </aside>
        </section>
      </div>

      <ScreenshotLightbox
        screenshots={project.screenshots}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </main>
  );
}
