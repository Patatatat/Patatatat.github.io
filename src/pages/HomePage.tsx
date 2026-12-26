import { useMemo } from 'react';
import type {
  GitHubProfile,
  PortfolioProject,
  ProjectCategory,
  PublicEvent,
} from '../types/portfolio';
import { HeroSection } from '../components/HeroSection';
import { FeaturedSection } from '../components/FeaturedSection';
import { ProjectsExplorer } from '../components/ProjectsExplorer';
import { TechnologiesSection } from '../components/TechnologiesSection';
import { GitHubActivitySection } from '../components/GitHubActivitySection';
import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';

interface HomePageProps {
  profile: GitHubProfile;
  projects: PortfolioProject[];
  languageTotals: Record<string, number>;
  events: PublicEvent[];
  categoryFilter: 'all' | ProjectCategory;
  onCategoryChange: (cat: 'all' | ProjectCategory) => void;
  languageFilter: string;
  onLanguageChange: (lang: string) => void;
}

export function HomePage({
  profile,
  projects,
  languageTotals,
  events,
  categoryFilter,
  onCategoryChange,
  languageFilter,
  onLanguageChange,
}: HomePageProps) {
  const languageCount = useMemo(() => {
    const langs = new Set<string>();
    for (const p of projects) {
      if (p.language) langs.add(p.language);
    }
    return langs.size;
  }, [projects]);

  const handleJumpToDesktop = () => {
    onCategoryChange('desktop');
    onLanguageChange('all');
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      <HeroSection
        profile={profile}
        projects={projects}
        languageCount={languageCount}
        onJumpToDesktop={handleJumpToDesktop}
      />
      <FeaturedSection projects={projects} />
      <ProjectsExplorer
        projects={projects}
        categoryFilter={categoryFilter}
        onCategoryChange={onCategoryChange}
        languageFilter={languageFilter}
        onLanguageChange={onLanguageChange}
      />
      <TechnologiesSection
        languageTotals={languageTotals}
        activeLanguage={languageFilter}
        onSelectLanguage={onLanguageChange}
      />
      <GitHubActivitySection profile={profile} projects={projects} events={events} />
      <AboutSection />
      <ContactSection profile={profile} />
    </main>
  );
}
