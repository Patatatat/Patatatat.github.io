import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Github,
  Globe,
  Monitor,
  Scale,
  Star,
} from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { VERIFIED_METADATA } from '../data/verifiedMetadata';

interface FeaturedSectionProps {
  projects: PortfolioProject[];
}

export function FeaturedSection({ projects }: FeaturedSectionProps) {
  const featuredDesktop = projects
    .filter((p) => p.category === 'desktop')
    .sort(
      (a, b) =>
        (VERIFIED_METADATA[a.name]?.featuredRank ?? 99) -
        (VERIFIED_METADATA[b.name]?.featuredRank ?? 99)
    );

  const featuredWeb = projects
    .filter((p) => VERIFIED_METADATA[p.name]?.featured && p.category === 'web')
    .sort(
      (a, b) =>
        (VERIFIED_METADATA[a.name]?.featuredRank ?? 99) -
        (VERIFIED_METADATA[b.name]?.featuredRank ?? 99)
    )
    .slice(0, 4);

  return (
    <section id="featured" className="border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Featured Software
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Desktop Applications &amp; Flagship Web Apps
            </h2>
          </div>
          <p className="max-w-md text-sm text-[var(--text-muted)]">
            Every desktop app includes a dedicated landing page with verified features, OS
            compatibility, installation steps, and live GitHub Releases integration.
          </p>
        </div>

        {/* Desktop Applications Row */}
        {featuredDesktop.length > 0 && (
          <div className="mt-10">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--amber)]">
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop Applications</span>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {featuredDesktop.map((project) => {
                const latestRelease = project.releases[0];
                const meta = VERIFIED_METADATA[project.name];
                const hasScreenshot = project.screenshots.length > 0;
                return (
                  <article
                    key={project.id}
                    className="card-surface card-surface-hover flex flex-col overflow-hidden rounded-2xl"
                  >
                    <Link
                      to={`/projects/${project.name}`}
                      className="relative block aspect-[16/9] overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)]"
                    >
                      {hasScreenshot ? (
                        <img
                          src={project.screenshots[0].url}
                          alt={`${project.displayName} interface screenshot`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                          {project.logoUrl ? (
                            <img
                              src={project.logoUrl}
                              alt={`${project.displayName} icon`}
                              className="h-14 w-14 rounded-xl object-contain"
                            />
                          ) : (
                            <Monitor className="h-10 w-10 text-[var(--amber)]" />
                          )}
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-dim)]">
                              {meta?.versionLabel || 'Source Preview'}
                            </p>
                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                              Screenshots pending public capture
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span className="rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300 backdrop-blur-sm">
                          Desktop
                        </span>
                        {latestRelease ? (
                          <span className="rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 backdrop-blur-sm">
                            {latestRelease.tagName}
                          </span>
                        ) : (
                          <span className="rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] text-white/80 backdrop-blur-sm">
                            {meta?.versionLabel || 'Source Only'}
                          </span>
                        )}
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start gap-3">
                        {project.logoUrl && (
                          <img
                            src={project.logoUrl}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg)] object-contain p-1"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/projects/${project.name}`}
                            className="font-display text-xl font-bold text-[var(--text)] hover:text-[var(--accent)]"
                          >
                            {project.displayName}
                          </Link>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-dim)]">
                            {project.language && <span>{project.language}</span>}
                            {project.license && (
                              <span className="inline-flex items-center gap-1">
                                <Scale className="h-3 w-3" />
                                {project.license}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
                        {project.description}
                      </p>

                      {meta?.techStack && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {meta.techStack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-5 flex items-center gap-2 border-t border-[var(--border)] pt-4">
                        <Link
                          to={`/projects/${project.name}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-90"
                        >
                          {latestRelease ? (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              <span>Download Page</span>
                            </>
                          ) : (
                            <>
                              <span>Landing Page</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </Link>
                        <a
                          href={project.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.displayName} GitHub repository`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Source</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Featured Web Applications Row */}
        {featuredWeb.length > 0 && (
          <div className="mt-12">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--emerald)]">
              <Globe className="h-3.5 w-3.5" />
              <span>Featured Web Applications</span>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {featuredWeb.map((project) => (
                <article
                  key={project.id}
                  className="card-surface card-surface-hover flex flex-col overflow-hidden rounded-2xl"
                >
                  <Link
                    to={`/projects/${project.name}`}
                    className="relative block aspect-[16/10] overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)]"
                  >
                    {project.screenshots.length > 0 ? (
                      <img
                        src={project.screenshots[0].url}
                        alt={`${project.displayName} preview`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4">
                        {project.logoUrl ? (
                          <img
                            src={project.logoUrl}
                            alt=""
                            className="h-12 w-12 rounded-xl object-contain"
                          />
                        ) : (
                          <Globe className="h-8 w-8 text-[var(--emerald)]" />
                        )}
                        <span className="font-mono text-[11px] text-[var(--text-dim)]">
                          Live Web App
                        </span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 backdrop-blur-sm">
                      Live
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/projects/${project.name}`}
                        className="font-display text-base font-bold text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        {project.displayName}
                      </Link>
                      {project.stars > 0 && (
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-dim)]">
                          <Star className="h-3 w-3" />
                          {project.stars}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {project.description}
                    </p>
                    <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[var(--emerald-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--emerald)] transition-opacity hover:opacity-85"
                        >
                          <span>Open App</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <Link
                        to={`/projects/${project.name}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                      >
                        <span>Details</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
