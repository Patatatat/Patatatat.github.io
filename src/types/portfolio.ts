export type ProjectCategory = 'desktop' | 'web' | 'repository';

export interface GitHubProfile {
  login: string;
  name: string;
  avatarUrl: string;
  htmlUrl: string;
  blog: string | null;
  twitterUsername: string | null;
  bio: string | null;
  location: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
}

export interface ReleaseAsset {
  name: string;
  size: number;
  downloadCount: number;
  downloadUrl: string;
  contentType: string;
}

export interface ProjectRelease {
  id: number;
  tagName: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  prerelease: boolean;
  body: string;
  assets: ReleaseAsset[];
}

export interface ProjectScreenshot {
  url: string;
  path?: string;
  caption: string;
}

export interface ReadmeSummary {
  title: string | null;
  tagline: string | null;
  overview: string | null;
  features: string[];
}

export interface PortfolioProject {
  id: number;
  name: string;
  fullName: string;
  displayName: string;
  description: string | null;
  rawDescription: string | null;
  htmlUrl: string;
  homepage: string | null;
  pagesUrl: string | null;
  liveUrl: string | null;
  docsUrl: string | null;
  category: ProjectCategory;
  language: string | null;
  languages: Record<string, number>;
  topics: string[];
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  license: string | null;
  defaultBranch: string;
  isFork: boolean;
  isArchived: boolean;
  hasPages: boolean;
  sizeKb: number;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  logoUrl: string | null;
  screenshots: ProjectScreenshot[];
  releases: ProjectRelease[];
  readmeSummary: ReadmeSummary;
}

export interface PublicEvent {
  id: string;
  type: string;
  repoName: string;
  createdAt: string;
  action: string;
  tagName: string;
  branch: string;
}

export interface GitHubSnapshot {
  generatedAt: string;
  source: string;
  profile: GitHubProfile;
  projects: PortfolioProject[];
  languageTotals: Record<string, number>;
  events: PublicEvent[];
}

export interface PlatformSupportEntry {
  platform: string;
  architecture: string;
  status: 'runtime-tested' | 'ci-built' | 'architectural' | 'supported';
  notes: string;
}

export interface InstallMethod {
  id: string;
  label: string;
  badge?: string;
  description: string;
  commands?: string[];
  fileNameHint?: string;
}

export interface VerifiedFeature {
  title: string;
  description: string;
}

export interface VerifiedProjectMetadata {
  displayName?: string;
  tagline?: string;
  detailedDescription?: string[];
  featured?: boolean;
  featuredRank?: number;
  accentColor?: string;
  categoryOverride?: ProjectCategory;
  versionLabel?: string;
  features?: VerifiedFeature[];
  platforms?: PlatformSupportEntry[];
  systemRequirements?: string[];
  techStack?: string[];
  installMethods?: InstallMethod[];
  keyboardShortcuts?: Array<{ keys: string; action: string }>;
  securityHighlights?: string[];
  statusNote?: string;
  checksumFileHint?: string;
  livePreviewNote?: string;
}

export type SyncState = 'idle' | 'snapshot' | 'syncing' | 'live' | 'cached' | 'rate-limited' | 'error';

export interface SyncStatus {
  state: SyncState;
  lastSyncedAt: string | null;
  newReposCount: number;
  message: string;
}
