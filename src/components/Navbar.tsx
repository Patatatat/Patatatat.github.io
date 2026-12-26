import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Github,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  X,
} from 'lucide-react';
import type { SyncStatus } from '../types/portfolio';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  syncStatus: SyncStatus;
  onForceSync: () => void;
}

const NAV_ITEMS = [
  { label: 'Featured', section: 'featured' },
  { label: 'Projects', section: 'projects' },
  { label: 'Technologies', section: 'technologies' },
  { label: 'Activity', section: 'activity' },
  { label: 'About', section: 'about' },
  { label: 'Contact', section: 'contact' },
];

export function Navbar({ theme, onToggleTheme, syncStatus, onForceSync }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleNavClick = (section: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
  };

  const statusColor =
    syncStatus.state === 'live'
      ? 'var(--emerald)'
      : syncStatus.state === 'syncing'
        ? 'var(--accent)'
        : syncStatus.state === 'rate-limited'
          ? 'var(--amber)'
          : 'var(--text-dim)';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled ? 'glass-header' : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-display text-sm font-bold text-[var(--text)] transition-colors group-hover:border-[var(--accent)]">
            A<span className="text-[var(--accent)]">.</span>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-semibold tracking-tight text-[var(--text)]">
              Andres Guluarte
            </span>
            <span className="mt-0.5 font-mono text-[10px] text-[var(--text-dim)]">
              @Patatatat
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.section}
              type="button"
              onClick={() => handleNavClick(item.section)}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onForceSync}
            title={syncStatus.message}
            aria-label="Refresh public repositories from GitHub"
            className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)] lg:flex"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: statusColor }}
            />
            <span>
              {syncStatus.state === 'syncing'
                ? 'Syncing'
                : syncStatus.state === 'live'
                  ? 'Live'
                  : syncStatus.state === 'cached'
                    ? 'Cached'
                    : 'Snapshot'}
            </span>
            <RefreshCw
              className={`h-3 w-3 ${syncStatus.state === 'syncing' ? 'animate-spin' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2 text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="https://github.com/Patatatat"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:inline-flex"
          >
            <Github className="h-4 w-4" />
            <span>GitHub</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2 text-[var(--text-muted)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.section}
                type="button"
                onClick={() => handleNavClick(item.section)}
                className="cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]"
              >
                {item.label}
              </button>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-[var(--border)] pt-3">
              <button
                type="button"
                onClick={() => {
                  onForceSync();
                  setMobileOpen(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-1.5 font-mono text-xs text-[var(--text-muted)]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncStatus.state === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>Refresh GitHub</span>
              </button>
              <a
                href="https://github.com/Patatatat"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-text)]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
