import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Code2,
  Globe,
  Monitor,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { PortfolioProject, ProjectCategory } from '../types/portfolio';
import { ProjectCard } from './ProjectCard';
import { VERIFIED_METADATA } from '../data/verifiedMetadata';

interface ProjectsExplorerProps {
  projects: PortfolioProject[];
  categoryFilter: 'all' | ProjectCategory;
  onCategoryChange: (cat: 'all' | ProjectCategory) => void;
  languageFilter: string;
  onLanguageChange: (lang: string) => void;
}

type SortKey = 'featured' | 'updated' | 'stars' | 'forks' | 'newest' | 'name';
type OriginFilter = 'all' | 'original' | 'fork';

export function ProjectsExplorer({
  projects,
  categoryFilter,
  onCategoryChange,
  languageFilter,
  onLanguageChange,
}: ProjectsExplorerProps) {
  const [query, setQuery] = useState('');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      if (p.language) counts.set(p.language, (counts.get(p.language) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([lang, count]) => ({ lang, count }));
  }, [projects]);

  const counts = useMemo(
    () => ({
      all: projects.length,
      desktop: projects.filter((p) => p.category === 'desktop').length,
      web: projects.filter((p) => p.category === 'web').length,
      repository: projects.filter((p) => p.category === 'repository').length,
    }),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (languageFilter !== 'all' && p.language !== languageFilter) return false;
      if (originFilter === 'original' && p.isFork) return false;
      if (originFilter === 'fork' && !p.isFork) return false;
      if (!q) return true;
      const haystack = [
        p.name,
        p.displayName,
        p.description || '',
        p.language || '',
        p.topics.join(' '),
        p.category,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'featured': {
          const rankA = VERIFIED_METADATA[a.name]?.featuredRank ?? 100;
          const rankB = VERIFIED_METADATA[b.name]?.featuredRank ?? 100;
          if (rankA !== rankB) return rankA - rankB;
          if (a.category === 'desktop' && b.category !== 'desktop') return -1;
          if (b.category === 'desktop' && a.category !== 'desktop') return 1;
          if (a.category === 'web' && b.category === 'repository') return -1;
          if (b.category === 'web' && a.category === 'repository') return 1;
          if (a.isFork !== b.isFork) return a.isFork ? 1 : -1;
          return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
        }
        case 'updated':
          return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
        case 'stars':
          return b.stars - a.stars || new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
        case 'forks':
          return b.forks - a.forks || new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'name':
          return a.displayName.localeCompare(b.displayName);
      }
    });
    return sorted;
  }, [projects, categoryFilter, languageFilter, originFilter, query, sortBy]);

  const hasActiveFilters =
    query.trim() !== '' ||
    categoryFilter !== 'all' ||
    languageFilter !== 'all' ||
    originFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    onCategoryChange('all');
    onLanguageChange('all');
    setOriginFilter('all');
    setSortBy('featured');
  };

  const tabs: Array<{
    key: 'all' | ProjectCategory;
    label: string;
    count: number;
    icon: typeof Monitor;
  }> = [
    { key: 'all', label: 'All Public', count: counts.all, icon: SlidersHorizontal },
    { key: 'desktop', label: 'Desktop Apps', count: counts.desktop, icon: Monitor },
    { key: 'web', label: 'Web Apps', count: counts.web, icon: Globe },
    { key: 'repository', label: 'Repositories', count: counts.repository, icon: Code2 },
  ];

  return (
    <section id="projects" className="border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Complete Catalog
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              All Public GitHub Repositories
            </h2>
          </div>
          <p className="font-mono text-xs text-[var(--text-dim)]">
            Showing {filtered.length} of {projects.length} public repositories
          </p>
        </div>

        {/* Category Tabs */}
        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by type">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = categoryFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    active ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 'bg-[var(--bg-subtle)] text-[var(--text-dim)]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Origin, and Sort Controls */}
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-dim)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search repositories by name, description, or language…"
              aria-label="Search repositories"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={originFilter}
              onChange={(e) => setOriginFilter(e.target.value as OriginFilter)}
              aria-label="Filter by ownership"
              className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">All (Original + Forks)</option>
              <option value="original">Original Only</option>
              <option value="fork">Forks Only</option>
            </select>

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-dim)]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sort repositories"
                className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] py-2.5 pl-9 pr-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="featured">Sort: Featured &amp; Recent</option>
                <option value="updated">Sort: Recently Updated</option>
                <option value="stars">Sort: Most Stars</option>
                <option value="forks">Sort: Most Forks</option>
                <option value="newest">Sort: Newest Created</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--border-strong)] px-3 py-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Language Filter Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onLanguageChange('all')}
            className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors ${
              languageFilter === 'all'
                ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                : 'border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            All Languages
          </button>
          {languages.map(({ lang, count }) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(languageFilter === lang ? 'all' : lang)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors ${
                languageFilter === lang
                  ? 'bg-[var(--accent)] text-[var(--accent-text)] font-semibold'
                  : 'border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
              }`}
            >
              {lang} <span className="opacity-65">({count})</span>
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="card-surface mt-8 rounded-2xl p-12 text-center">
            <p className="font-display text-lg font-semibold text-[var(--text)]">
              No matching repositories found
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Try clearing your search query or switching category/language filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)]"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
