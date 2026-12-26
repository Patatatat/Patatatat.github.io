import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Download,
  ExternalLink,
  GitFork,
  Github,
  Globe,
  Monitor,
  Scale,
  Star,
} from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { LANGUAGE_COLORS } from '../data/verifiedMetadata';
import { formatRelativeDate } from '../services/github';

interface ProjectCardProps {
  project: PortfolioProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const latestRelease = project.releases[0];
  const langColor = project.language ? LANGUAGE_COLORS[project.language] || '#94A3B8' : null;

  const badge =
    project.category === 'desktop'
      ? { label: 'Desktop App', icon: Monitor, cls: 'bg-[var(--amber-soft)] text-[var(--amber)]' }
      : project.category === 'web'
        ? { label: 'Web App', icon: Globe, cls: 'bg-[var(--emerald-soft)] text-[var(--emerald)]' }
        : { label: 'Repository', icon: Code2, cls: 'bg-[var(--bg-subtle)] text-[var(--text-muted)]' };

  const BadgeIcon = badge.icon;

  return (
    <article className="card-surface card-surface-hover flex h-full min-w-0 flex-col overflow-hidden rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {project.logoUrl ? (
            <img
              src={project.logoUrl}
              alt=""
              loading="lazy"
              className="h-9 w-9 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg)] object-contain p-1"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
              <BadgeIcon className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <Link
              to={`/projects/${project.name}`}
              className="block truncate font-display text-base font-bold text-[var(--text)] transition-colors hover:text-[var(--accent)]"
            >
              {project.displayName}
            </Link>
            <p className="truncate font-mono text-[11px] text-[var(--text-dim)]">
              {project.name}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${badge.cls}`}
        >
          <BadgeIcon className="h-2.5 w-2.5" />
          <span>{badge.label}</span>
        </span>
      </div>

      <p className="mt-3.5 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
        {project.description || 'Open-source public repository hosted on GitHub.'}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-[var(--text-dim)]">
        {project.language && (
          <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: langColor || '#94A3B8' }}
            />
            {project.language}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Star className="h-3 w-3" />
          {project.stars}
        </span>
        <span className="inline-flex items-center gap-1">
          <GitFork className="h-3 w-3" />
          {project.forks}
        </span>
        {project.license && (
          <span className="inline-flex items-center gap-1">
            <Scale className="h-3 w-3" />
            {project.license}
          </span>
        )}
        {project.isFork && (
          <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">Fork</span>
        )}
        {project.isArchived && (
          <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-[var(--amber)]">
            Archived
          </span>
        )}
      </div>

      <div className="mt-2 font-mono text-[10px] text-[var(--text-dim)]">
        Updated {formatRelativeDate(project.pushedAt)}
        {latestRelease && ` · Release ${latestRelease.tagName}`}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3.5">
        {project.category === 'desktop' ? (
          <>
            <Link
              to={`/projects/${project.name}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-90"
            >
              {latestRelease ? (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </>
              ) : (
                <>
                  <span>View App Page</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Link>
            <a
              href={project.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>Code</span>
            </a>
          </>
        ) : project.category === 'web' && project.liveUrl ? (
          <>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--emerald-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--emerald)] transition-opacity hover:opacity-85"
            >
              <span>Visit App</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link
              to={`/projects/${project.name}`}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <span>Info</span>
            </Link>
            <a
              href={project.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${project.name}`}
              className="inline-flex items-center rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <Github className="h-3.5 w-3.5" />
            </a>
          </>
        ) : (
          <>
            <a
              href={project.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>View on GitHub</span>
            </a>
            <Link
              to={`/projects/${project.name}`}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <span>Details</span>
            </Link>
          </>
        )}
      </div>
    </article>
  );
}
