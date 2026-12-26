import { useMemo } from 'react';
import { LANGUAGE_COLORS } from '../data/verifiedMetadata';

interface TechnologiesSectionProps {
  languageTotals: Record<string, number>;
  activeLanguage: string;
  onSelectLanguage: (lang: string) => void;
}

const VERIFIED_STACK_ITEMS = [
  { name: 'TypeScript', group: 'Web & Desktop' },
  { name: 'React 19', group: 'UI Framework' },
  { name: 'C# / .NET 10', group: 'Native Desktop' },
  { name: 'Avalonia UI', group: 'Cross-Platform UI' },
  { name: 'Electron', group: 'Desktop Shell' },
  { name: 'SQLite', group: 'Local-First Data' },
  { name: 'Vite', group: 'Build Tooling' },
  { name: 'Tailwind CSS', group: 'Styling' },
  { name: 'Python', group: 'Scripting & Games' },
  { name: 'JavaScript', group: 'Web Fundamentals' },
  { name: 'IndexedDB', group: 'Browser Storage' },
  { name: 'GitHub Actions', group: 'CI/CD & Pages' },
];

export function TechnologiesSection({
  languageTotals,
  activeLanguage,
  onSelectLanguage,
}: TechnologiesSectionProps) {
  const breakdown = useMemo(() => {
    const entries = Object.entries(languageTotals).filter(([, bytes]) => bytes > 0);
    const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
    if (total === 0) return [];
    return entries
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([lang, bytes]) => ({
        lang,
        bytes,
        pct: (bytes / total) * 100,
        color: LANGUAGE_COLORS[lang] || '#94A3B8',
      }));
  }, [languageTotals]);

  const handleClickLang = (lang: string) => {
    onSelectLanguage(activeLanguage === lang ? 'all' : lang);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="technologies" className="border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Technologies
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Languages &amp; Engineering Stack
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
            Aggregated directly from code bytes across original public repositories on GitHub.
            Select any language below to filter the project catalog.
          </p>
        </div>

        {/* Language Distribution Bar */}
        {breakdown.length > 0 && (
          <div className="card-surface mt-10 rounded-2xl p-6">
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              {breakdown.map((item) => (
                <button
                  key={item.lang}
                  type="button"
                  onClick={() => handleClickLang(item.lang)}
                  title={`${item.lang}: ${item.pct.toFixed(1)}%`}
                  aria-label={`Filter by ${item.lang} (${item.pct.toFixed(1)}%)`}
                  className="h-full cursor-pointer transition-opacity hover:opacity-80"
                  style={{
                    width: `${Math.max(item.pct, 1.2)}%`,
                    backgroundColor: item.color,
                  }}
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {breakdown.map((item) => {
                const isSelected = activeLanguage === item.lang;
                return (
                  <button
                    key={item.lang}
                    type="button"
                    onClick={() => handleClickLang(item.lang)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.lang}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-dim)]">
                      {item.pct.toFixed(1)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Verified Stack Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {VERIFIED_STACK_ITEMS.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5"
            >
              <p className="font-display text-sm font-semibold text-[var(--text)]">{item.name}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[var(--text-dim)]">{item.group}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
