import { Cpu, Lock, Sparkles } from 'lucide-react';

const PRINCIPLES = [
  {
    icon: Lock,
    title: 'Local-First & Private',
    description:
      'Software that respects user ownership — storing data locally in SQLite or IndexedDB with zero telemetry, zero forced accounts, and zero paid API lock-in.',
  },
  {
    icon: Cpu,
    title: 'Desktop & Web Craft',
    description:
      'Building cross-platform desktop applications with .NET 10, Avalonia UI, and Electron alongside responsive web apps powered by React, TypeScript, and Vite.',
  },
  {
    icon: Sparkles,
    title: 'Open & Transparent',
    description:
      'Publishing full source code, clear licenses, honest platform verification status, and reproducible GitHub Actions releases so anyone can inspect or build locally.',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              About
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Practical open-source tools built for real workflows.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              I&apos;m Andres Guluarte (<span className="font-mono text-[var(--text)]">@Patatatat</span>),
              a software developer focused on open-source desktop software, creative web platforms,
              and developer utilities. Every project listed here is pulled directly from my public
              GitHub repositories.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card-surface rounded-2xl p-5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
