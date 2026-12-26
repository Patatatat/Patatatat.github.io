import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Github,
  Globe,
  Monitor,
  Terminal,
} from 'lucide-react';
import type { GitHubProfile, PortfolioProject } from '../types/portfolio';

interface HeroSectionProps {
  profile: GitHubProfile;
  projects: PortfolioProject[];
  languageCount: number;
  onJumpToDesktop: () => void;
}

export function HeroSection({
  profile,
  projects,
  languageCount,
  onJumpToDesktop,
}: HeroSectionProps) {
  const showcaseProjects = projects
    .filter((p) => ['FontFoundry', 'Tabula', 'musespace', 'BuildJournal'].includes(p.name))
    .filter((p) => p.screenshots.length > 0);

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (showcaseProjects.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % showcaseProjects.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [showcaseProjects.length]);

  const active = showcaseProjects[activeIdx] || null;
  const desktopCount = projects.filter((p) => p.category === 'desktop').length;
  const webCount = projects.filter((p) => p.category === 'web').length;
  const releaseCount = projects.reduce((acc, p) => acc + p.releases.length, 0);

  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] bg-grid-pattern">
      <div className="hero-radial pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy */}
          <div className="animate-fade-up lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/90 px-3.5 py-1.5 font-mono text-xs text-[var(--text-muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" />
              <span>Open-Source Software &amp; GitHub Showcase</span>
            </div>

            <h1 className="mt-6 text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
              <span className="text-gradient">Andres Guluarte</span>
              <span className="mt-2 block text-2xl font-medium text-[var(--text-muted)] sm:text-3xl lg:text-4xl">
                Building local-first desktop apps &amp; open web tools.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              A centralized hub for every public repository under{' '}
              <a
                href={profile.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-sm text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 hover:decoration-[var(--accent)]"
              >
                @{profile.login}
              </a>
              — automatically synchronized with GitHub to showcase desktop releases, live web
              applications, and source code with zero trackers or paid APIs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-text)] transition-transform hover:-translate-y-0.5"
              >
                <span>Explore Projects</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onJumpToDesktop}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Monitor className="h-4 w-4" />
                <span>Desktop Software</span>
              </button>

              <a
                href={profile.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-transparent px-4 py-3 text-sm font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Dynamic stats strip */}
            <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-dim)]">
                  Public Repos
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[var(--text)]">
                  {projects.length}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-dim)]">
                  Desktop Apps
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[var(--amber)]">
                  {desktopCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-dim)]">
                  Live Web Apps
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[var(--emerald)]">
                  {webCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-dim)]">
                  {releaseCount > 0 ? 'Releases / Langs' : 'Languages'}
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[var(--accent)]">
                  {releaseCount > 0 ? `${releaseCount} / ${languageCount}` : languageCount}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Live Flagship Preview */}
          <div className="animate-fade-up-delay lg:col-span-5">
            {active ? (
              <div className="card-surface overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-subtle)]/70 px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                    <Terminal className="h-3 w-3 text-[var(--accent)]" />
                    <span>{active.displayName}</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                      active.category === 'desktop'
                        ? 'bg-[var(--amber-soft)] text-[var(--amber)]'
                        : 'bg-[var(--emerald-soft)] text-[var(--emerald)]'
                    }`}
                  >
                    {active.category === 'desktop' ? 'Desktop' : 'Web'}
                  </span>
                </div>

                <Link
                  to={`/projects/${active.name}`}
                  className="group relative block aspect-[16/10] overflow-hidden bg-[var(--bg)]"
                >
                  <img
                    key={active.screenshots[0].url}
                    src={active.screenshots[0].url}
                    alt={`${active.displayName} screenshot`}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-12">
                    <p className="font-display text-base font-semibold text-white">
                      {active.displayName}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-white/75">
                      {active.description}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {showcaseProjects.map((item, idx) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-label={`Preview ${item.displayName}`}
                        className={`h-1.5 cursor-pointer rounded-full transition-all ${
                          idx === activeIdx
                            ? 'w-6 bg-[var(--accent)]'
                            : 'w-2 bg-[var(--border-strong)] hover:bg-[var(--text-dim)]'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {active.category === 'desktop' ? (
                      <Link
                        to={`/projects/${active.name}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--accent)] hover:opacity-90"
                      >
                        <Download className="h-3 w-3" />
                        <span>Details &amp; Release</span>
                      </Link>
                    ) : (
                      active.liveUrl && (
                        <a
                          href={active.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--emerald-soft)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--emerald)] hover:opacity-90"
                        >
                          <Globe className="h-3 w-3" />
                          <span>Launch</span>
                        </a>
                      )
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="card-surface flex aspect-[16/10] items-center justify-center rounded-2xl p-8 text-center">
                <p className="font-mono text-sm text-[var(--text-muted)]">
                  Synchronizing repository previews…
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
