import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import type { GitHubSnapshot, ProjectCategory, SyncStatus } from './types/portfolio';
import { loadSnapshot, refreshFromGitHubApi } from './services/github';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';

const EMPTY_PROFILE = {
  login: 'Patatatat',
  name: 'Andres Guluarte',
  avatarUrl: 'https://avatars.githubusercontent.com/u/100623904?v=4',
  htmlUrl: 'https://github.com/Patatatat',
  blog: null,
  twitterUsername: 'AndresGuluarte',
  bio: null,
  location: null,
  publicRepos: 0,
  followers: 0,
  following: 0,
  createdAt: '2022-02-28T19:46:40Z',
};

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme');
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [snapshot, setSnapshot] = useState<GitHubSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProjectCategory>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    state: 'idle',
    lastSyncedAt: null,
    newReposCount: 0,
    message: 'Loading snapshot…',
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const runLiveSync = useCallback(async (base: GitHubSnapshot, force = false) => {
    setSyncStatus((prev) => ({ ...prev, state: 'syncing', message: 'Refreshing from GitHub…' }));
    const res = await refreshFromGitHubApi(base, { force });
    setSnapshot(res.snapshot);
    setSyncStatus({
      state: res.state,
      lastSyncedAt: res.lastSyncedAt,
      newReposCount: res.newReposCount,
      message: res.message,
    });
  }, []);

  useEffect(() => {
    let active = true;
    loadSnapshot()
      .then((data) => {
        if (!active) return;
        setSnapshot(data);
        setLoading(false);
        setSyncStatus({
          state: 'snapshot',
          lastSyncedAt: data.generatedAt,
          newReposCount: 0,
          message: `Snapshot · ${data.projects.length} public repos`,
        });
        runLiveSync(data, false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
        setSyncStatus({
          state: 'error',
          lastSyncedAt: null,
          newReposCount: 0,
          message: 'Failed to load repository snapshot',
        });
      });

    return () => {
      active = false;
    };
  }, [runLiveSync]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleForceSync = () => {
    if (snapshot) runLiveSync(snapshot, true);
  };

  const profile = snapshot?.profile || EMPTY_PROFILE;
  const projects = snapshot?.projects || [];
  const languageTotals = snapshot?.languageTotals || {};
  const events = snapshot?.events || [];

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          syncStatus={syncStatus}
          onForceSync={handleForceSync}
        />

        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  profile={profile}
                  projects={projects}
                  languageTotals={languageTotals}
                  events={events}
                  categoryFilter={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  languageFilter={languageFilter}
                  onLanguageChange={setLanguageFilter}
                />
              }
            />
            <Route
              path="/projects/:repoName"
              element={<ProjectDetailPage projects={projects} loading={loading} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        <Footer
          profile={profile}
          lastSyncedAt={syncStatus.lastSyncedAt}
          totalRepos={projects.length}
        />
      </div>
    </BrowserRouter>
  );
}
