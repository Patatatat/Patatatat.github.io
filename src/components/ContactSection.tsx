import { ArrowUpRight, FolderGit2, Github, Globe } from 'lucide-react';
import type { GitHubProfile } from '../types/portfolio';

interface ContactSectionProps {
  profile: GitHubProfile;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const links = [
    {
      label: 'GitHub',
      handle: `@${profile.login}`,
      description: 'Browse all public source code, open issues, and download releases.',
      href: profile.htmlUrl,
      icon: Github,
    },
    ...(profile.blog
      ? [
          {
            label: 'Personal Website',
            handle: profile.blog.replace(/^https?:\/\//, '').replace(/\/$/, ''),
            description: 'Visit the personal website linked on my GitHub profile.',
            href: profile.blog,
            icon: Globe,
          },
        ]
      : [
          {
            label: 'Repositories & Releases',
            handle: `${profile.login}?tab=repositories`,
            description: 'Explore every public source repository, issue tracker, and release tag.',
            href: `${profile.htmlUrl}?tab=repositories`,
            icon: FolderGit2,
          },
        ]),
    ...(profile.twitterUsername
      ? [
          {
            label: 'X (Twitter)',
            handle: `@${profile.twitterUsername}`,
            description: 'Public profile and updates linked from GitHub.',
            href: `https://x.com/${profile.twitterUsername}`,
            icon: ArrowUpRight,
          },
        ]
      : []),
  ];

  return (
    <section id="contact" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Contact &amp; Profiles
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Connect via public developer profiles
          </h2>
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            For bug reports, feature ideas, or contributions, open an issue or pull request on
            the relevant GitHub repository.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="card-surface card-surface-hover group flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--text-dim)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-[var(--text)]">
                    {item.label}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-[var(--accent)]">{item.handle}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {item.description}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
