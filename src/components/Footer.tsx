import { ExternalLink, Github, Globe, ShieldCheck } from 'lucide-react';
import type { GitHubProfile } from '../types/portfolio';
import { formatShortDate } from '../services/github';

interface FooterProps {
  profile: GitHubProfile;
  lastSyncedAt: string | null;
  totalRepos: number;
}

export function Footer({ profile, lastSyncedAt, totalRepos }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] font-display text-sm font-bold text-[var(--text)]">
                A<span className="text-[var(--accent)]">.</span>
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-[var(--text)]">
                  {profile.name}
                </p>
                <p className="font-mono text-xs text-[var(--text-dim)]">@{profile.login}</p>
              </div>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--text-muted)]">
              Open-source developer portfolio automatically synchronized with public GitHub
              repositories, web deployments, and desktop releases.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-dim)]">
              Public Links
            </p>
            <a
              href={profile.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
            >
              <Github className="h-4 w-4" />
              <span>github.com/{profile.login}</span>
            </a>
            {profile.blog && (
              <a
                href={profile.blog}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
              >
                <Globe className="h-4 w-4" />
                <span>{profile.blog.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
              </a>
            )}
            {profile.twitterUsername && (
              <a
                href={`https://x.com/${profile.twitterUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>@{profile.twitterUsername}</span>
              </a>
            )}
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-dim)]">
              Transparency &amp; Privacy
            </p>
            <div className="flex items-start gap-2 text-[var(--text-muted)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--emerald)]" />
              <span>
                Static site hosted on GitHub Pages. No trackers, cookies, accounts, or private
                repository data.
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-[var(--text-dim)]">
              {totalRepos} public repos · Last sync:{' '}
              {lastSyncedAt ? formatShortDate(lastSyncedAt) : 'Live'}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-dim)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Andres Guluarte. Released under the MIT License.</p>
          <a
            href="https://github.com/Patatatat/Patatatat.github.io"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono transition-colors hover:text-[var(--text)]"
          >
            <span>View Portfolio Source</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
