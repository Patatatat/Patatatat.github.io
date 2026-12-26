import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ExternalLink,
  GitCommitHorizontal,
  GitPullRequest,
  Globe,
  PlusCircle,
  Tag,
} from 'lucide-react';
import type { GitHubProfile, PortfolioProject, PublicEvent } from '../types/portfolio';
import { formatRelativeDate, formatShortDate } from '../services/github';

interface GitHubActivitySectionProps {
  profile: GitHubProfile;
  projects: PortfolioProject[];
  events: PublicEvent[];
}

function describeEvent(ev: PublicEvent) {
  const shortRepo = ev.repoName.split('/')[1] || ev.repoName;
  switch (ev.type) {
    case 'ReleaseEvent':
      return {
        icon: Tag,
        color: 'var(--amber)',
        label: `Published release ${ev.tagName || ''} for ${shortRepo}`.trim(),
      };
    case 'PushEvent':
      return {
        icon: GitCommitHorizontal,
        color: 'var(--accent)',
        label: `Pushed updates to ${shortRepo}`,
      };
    case 'CreateEvent':
      return {
        icon: PlusCircle,
        color: 'var(--emerald)',
        label: `Created ${ev.action || 'repository'} ${shortRepo}`,
      };
    case 'PublicEvent':
      return {
        icon: Globe,
        color: 'var(--emerald)',
        label: `Made ${shortRepo} open source`,
      };
    case 'PullRequestEvent':
      return {
        icon: GitPullRequest,
        color: 'var(--violet)',
        label: `${ev.action || 'Updated'} pull request in ${shortRepo}`,
      };
    default:
      return {
        icon: Activity,
        color: 'var(--text-muted)',
        label: `${ev.type.replace(/Event$/, '')} in ${shortRepo}`,
      };
  }
}

export function GitHubActivitySection({
  profile,
  projects,
  events,
}: GitHubActivitySectionProps) {
  const reposByYear = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      const year = p.createdAt.slice(0, 4);
      if (year) counts.set(year, (counts.get(year) || 0) + 1);
    }
    const sorted = Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const max = Math.max(...sorted.map(([, c]) => c), 1);
    return sorted.map(([year, count]) => ({ year, count, pct: (count / max) * 100 }));
  }, [projects]);

  const totalStars = useMemo(
    () => projects.reduce((sum, p) => sum + p.stars, 0),
    [projects]
  );
  const totalReleases = useMemo(
    () => projects.reduce((sum, p) => sum + p.releases.length, 0),
    [projects]
  );

  return (
    <section id="activity" className="border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              GitHub Activity
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Public Development Activity
            </h2>
          </div>
          <a
            href={profile.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline"
          >
            <span>View Full Profile on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Recent Events Feed */}
          <div className="card-surface rounded-2xl p-6 lg:col-span-7">
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              Recent Public Events
            </h3>
            <p className="mt-1 text-xs text-[var(--text-dim)]">
              Pulled from GitHub&apos;s public events feed for @{profile.login}.
            </p>

            {events.length > 0 ? (
              <ul className="mt-5 divide-y divide-[var(--border)]">
                {events.slice(0, 8).map((ev) => {
                  const info = describeEvent(ev);
                  const Icon = info.icon;
                  const shortRepo = ev.repoName.split('/')[1] || '';
                  const existsLocally = projects.some(
                    (p) => p.name.toLowerCase() === shortRepo.toLowerCase()
                  );
                  return (
                    <li key={ev.id} className="flex items-start justify-between gap-4 py-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)]"
                          style={{ color: info.color }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          {existsLocally ? (
                            <Link
                              to={`/projects/${shortRepo}`}
                              className="text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                            >
                              {info.label}
                            </Link>
                          ) : (
                            <a
                              href={`https://github.com/${ev.repoName}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                            >
                              {info.label}
                            </a>
                          )}
                          <p className="font-mono text-[11px] text-[var(--text-dim)]">
                            {ev.repoName}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[var(--text-dim)]">
                        {formatRelativeDate(ev.createdAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-[var(--text-muted)]">
                No recent public events available right now.
              </p>
            )}
          </div>

          {/* Right Column: Profile Snapshot + Timeline Chart */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="card-surface rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-14 w-14 rounded-2xl border border-[var(--border-strong)] object-cover"
                />
                <div>
                  <p className="font-display text-lg font-bold text-[var(--text)]">
                    {profile.name}
                  </p>
                  <p className="font-mono text-xs text-[var(--text-dim)]">
                    @{profile.login} · Member since {formatShortDate(profile.createdAt).slice(-4)}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[var(--border)] pt-4 text-center">
                <div>
                  <p className="font-display text-xl font-bold text-[var(--text)]">
                    {projects.length}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-dim)]">
                    Repos
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-[var(--accent)]">
                    {totalStars}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-dim)]">
                    Stars
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-[var(--amber)]">
                    {totalReleases}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-dim)]">
                    Releases
                  </p>
                </div>
              </div>
            </div>

            <div className="card-surface rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-[var(--text)]">
                Public Repositories by Year
              </h3>
              <div className="mt-5 flex h-36 items-end justify-around gap-3">
                {reposByYear.map((item) => (
                  <div key={item.year} className="flex flex-1 flex-col items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--text)]">
                      {item.count}
                    </span>
                    <div className="flex h-24 w-full max-w-[44px] items-end rounded-t-lg bg-[var(--bg-subtle)]">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-[var(--accent)]/60 to-[var(--accent)] transition-all"
                        style={{ height: `${Math.max(item.pct, 8)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-dim)]">
                      {item.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
