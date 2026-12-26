import type { VerifiedProjectMetadata } from '../types/portfolio';

/**
 * Strictly repository-grounded enrichments derived directly from the public
 * READMEs and GitHub Releases of each repository.
 * No features, compatibility claims, screenshots, or downloads are invented.
 * Newly published GitHub repositories work automatically without adding entries here.
 */
export const VERIFIED_METADATA: Record<string, VerifiedProjectMetadata> = {
  FontFoundry: {
    displayName: 'FontFoundry',
    tagline:
      'Open-source, privacy-first cross-platform desktop application for discovering, previewing, comparing, organizing, and installing fonts.',
    detailedDescription: [
      'FontFoundry combines a curated type specimen catalog, an interactive typography preview studio, a side-by-side comparison workspace, and a safe user-scoped native font manager — running locally on your computer with zero accounts, zero telemetry, and zero paid services.',
      'Built on Electron with React 19, TypeScript, Vite, and an embedded sql.js SQLite database. All personal fonts, collections, and favorites stay strictly on local disk with optional Offline-Only Mode and automatic OS username redaction in displayed paths.',
    ],
    featured: true,
    featuredRank: 1,
    accentColor: '#C8553D',
    categoryOverride: 'desktop',
    versionLabel: 'v1.0.0',
    features: [
      {
        title: 'Curated Font Discovery',
        description:
          'Explore 60+ verified open-license typefaces (OFL-1.1, Apache-2.0, UFL-1.0) with live previews, category/license filters, sorting, and optional Fontsource sync.',
      },
      {
        title: 'Preview Studio',
        description:
          'Four typography modes — Specimen, Waterfall (Type Scale), Multi-Font Stack, and Glyph Map — with size (12–148px), weight, italic, tracking, line height, case, alignment, and ink/paper controls.',
      },
      {
        title: 'Side-by-Side Compare',
        description:
          'Evaluate up to 4 fonts side by side or stacked with synchronized preview text, spacing controls, per-font overrides, and a structured metadata comparison matrix.',
      },
      {
        title: 'My Library & Validation',
        description:
          'Drag-and-drop import for local .ttf, .otf, .woff, and .woff2 files with magic-byte validation, SHA-256 deduplication, SQLite storage, and OS-installable vs. web-only badges.',
      },
      {
        title: 'Collections',
        description:
          'Organize catalog and local fonts into color-coded project collections (Modern UI, Gaming Projects, Minimalist, Pixel Fonts, Logos) and launch any collection into Compare.',
      },
      {
        title: 'Safe Native Font Manager',
        description:
          'User-scoped installation and removal with explicit confirmation dialogs, status tracking, read-only system font inspection, and disk reconciliation.',
      },
      {
        title: 'Privacy & Offline Mode',
        description:
          'Zero telemetry, accounts, or uploads. Enable Offline-Only Mode to block all external requests and export/import clean JSON backups without local paths.',
      },
    ],
    platforms: [
      {
        platform: 'Windows',
        architecture: 'x64',
        status: 'runtime-tested',
        notes:
          'User-scoped install to %LOCALAPPDATA%\\Microsoft\\Windows\\Fonts + HKCU registry. Native install/uninstall and NSIS/portable .exe builds verified.',
      },
      {
        platform: 'Linux',
        architecture: 'x64',
        status: 'ci-built',
        notes:
          'Targets ~/.local/share/fonts/FontFoundry + fc-cache. Unit-tested with mocked FS/runner; AppImage & .deb configured in GitHub Actions CI (not runtime-tested in v1.0.0).',
      },
      {
        platform: 'macOS',
        architecture: 'x64 / arm64',
        status: 'ci-built',
        notes:
          'Targets ~/Library/Fonts/FontFoundry. Path-scoped & unit-tested; .dmg configured in GitHub Actions CI (not runtime-tested in v1.0.0).',
      },
    ],
    systemRequirements: [
      'Windows 10/11 (x64) for published v1.0.0 NSIS installer and portable .exe',
      'No separate runtime, account, or internet connection required for offline use',
      'Building from source requires Node.js and npm',
    ],
    techStack: [
      'Electron',
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS v4',
      'sql.js (SQLite)',
      'opentype.js',
      'wawoff2',
      'Vitest',
      'electron-builder',
    ],
    installMethods: [
      {
        id: 'installer',
        label: 'Windows Installer',
        badge: 'Recommended',
        description:
          'Download FontFoundry-Setup-1.0.0.exe from the GitHub Release below and run the per-user NSIS installer. Unsigned open-source binaries may display a standard Windows SmartScreen prompt.',
        fileNameHint: 'FontFoundry-Setup-1.0.0.exe',
      },
      {
        id: 'portable',
        label: 'Portable Executable',
        description:
          'Download FontFoundry-1.0.0-portable.exe, place it in any folder, and launch directly with no installation step required.',
        fileNameHint: 'FontFoundry-1.0.0-portable.exe',
      },
      {
        id: 'source',
        label: 'Build from Source',
        description: 'Clone the repository, install dependencies, and start or package locally.',
        commands: [
          'git clone https://github.com/Patatatat/FontFoundry.git',
          'cd FontFoundry',
          'npm install',
          'npm start',
          '# Optional packaging: npm run dist:win | npm run dist:linux | npm run dist:mac',
        ],
      },
    ],
    securityHighlights: [
      'Electron contextIsolation: true, nodeIntegration: false, and renderer sandbox: true',
      'Zero analytics, telemetry, crash reporters, or accounts',
      'External links validated against strict https:// allowlist',
      'Automatic OS username redaction on displayed file paths',
    ],
  },

  Tabula: {
    displayName: 'Tabula',
    tagline:
      'Local-first structured tables and personal database desktop application built with .NET 10, Avalonia UI, and SQLite.',
    detailedDescription: [
      'Tabula gives you the flexibility of modern structured tables — multiple views, linked records, Kanban boards, galleries, formulas, and rich typed columns — while keeping 100% of your data local in portable .tabula SQLite files.',
      'Completely offline and private with no cloud account, no subscriptions, no telemetry, and no outbound network requests. Built natively with .NET 10 and Avalonia UI with crisp Dark and Light themes.',
    ],
    featured: true,
    featuredRank: 2,
    accentColor: '#3B82F6',
    categoryOverride: 'desktop',
    versionLabel: 'v1.0.0',
    features: [
      {
        title: 'Bases & 5 Starter Templates',
        description:
          'Manage local and recent .tabula SQLite databases with live online backups and templates: Project Tracker, Reading & Media Library, Inventory & Equipment, Contacts & CRM, and Blank Base.',
      },
      {
        title: '12 Typed Field Definitions',
        description:
          'Text, Long Text, Number (prefix/suffix/decimals), Checkbox, Single Select, Multi Select, Date, Rating (0–5 stars), URL (strict http/https validation), Email, Relation, and Formula.',
      },
      {
        title: 'Sandboxed Formula Engine',
        description:
          'Supports {Field} references, arithmetic, comparisons, boolean logic, circular-reference detection, and 19 built-in functions including IF, ROUND, CONCAT, COALESCE, and TODAY.',
      },
      {
        title: '3 Synchronized Views',
        description:
          'Switch between Grid View (sticky headers, inline editors, live summary footer), Kanban Board (lane counts & quick moves), and Gallery Cards (colored accents & linked previews).',
      },
      {
        title: 'Record Detail Drawer & Queries',
        description:
          'Edit hidden columns, navigate prev/next records, link related records, run instant Ctrl+F search, multi-rule AND/OR filters, multi-level sorting, and row density options.',
      },
      {
        title: 'CSV / TSV Import & Multi-Format Export',
        description:
          'RFC 4180 CSV/TSV parser with auto-delimiter detection and type inference. Export to CSV (formula-injection safety option), JSON, or GitHub-Flavored Markdown.',
      },
      {
        title: 'Undo / Redo History',
        description:
          'Reversible history for cell edits and record creation or deletion via Ctrl+Z and Ctrl+Y.',
      },
    ],
    platforms: [
      {
        platform: 'Windows',
        architecture: '10 / 11 (x64)',
        status: 'runtime-tested',
        notes:
          'Published v1.0.0 per-user Inno Setup installer and self-contained single-file portable executable with SHA-256 checksums. Verified in clean temp directories.',
      },
    ],
    systemRequirements: [
      'Windows 10 or Windows 11 (64-bit)',
      'No separate .NET runtime required for the self-contained v1.0.0 executables',
      'Building from source requires .NET 10 SDK (Inno Setup 6 optional for installer)',
    ],
    techStack: ['C#', '.NET 10', 'Avalonia UI', 'SQLite (WAL)', 'Inno Setup 6'],
    installMethods: [
      {
        id: 'installer',
        label: 'Windows Installer',
        badge: 'Recommended',
        description:
          'Per-user installation (no administrator privileges required) with Start Menu shortcut, optional Desktop icon, and optional .tabula file association.',
        fileNameHint: 'Tabula-Setup-1.0.0-win-x64.exe',
      },
      {
        id: 'portable',
        label: 'Standalone Portable',
        description:
          'Self-contained single-file executable. Save anywhere and double-click to run — no .NET runtime installation needed. Verify integrity using SHA256SUMS.txt.',
        fileNameHint: 'Tabula-1.0.0-win-x64.exe',
      },
      {
        id: 'source',
        label: 'Build from Source',
        description: 'Clone the repository, run the automated test suite, and launch locally.',
        commands: [
          'git clone https://github.com/Patatatat/Tabula.git',
          'cd Tabula',
          'dotnet test',
          'dotnet run --project src/Tabula.Desktop',
        ],
      },
    ],
    keyboardShortcuts: [
      { keys: 'Ctrl + N', action: 'Add new record' },
      { keys: 'Ctrl + F', action: 'Focus instant search' },
      { keys: 'Ctrl + Z / Ctrl + Y', action: 'Undo / Redo edit' },
      { keys: 'Ctrl + I', action: 'Import CSV / TSV' },
      { keys: 'Ctrl + E', action: 'Export CSV, JSON, or Markdown' },
      { keys: 'Ctrl + Shift + T', action: 'Open Shortcuts & About dialog' },
      { keys: 'Esc', action: 'Close active dialog, popover, or drawer' },
    ],
    securityHighlights: [
      'Strictly parameterized SQLite queries with WAL journaling and foreign key enforcement',
      'URL cells validate strictly against http:// and https:// schemes',
      'Pure recursive-descent formula evaluator with recursion-depth and cycle guards',
      'Zero telemetry, analytics, or outbound network requests',
    ],
    checksumFileHint: 'SHA256SUMS.txt',
  },

  ConfigDeck: {
    displayName: 'ConfigDeck',
    tagline:
      'Offline, cross-platform desktop game configuration manager built with C#, .NET 10, Avalonia UI, and SQLite.',
    detailedDescription: [
      'ConfigDeck helps PC gamers organize, edit, compare, back up, restore, and safely switch between configuration profiles across multiple games — without manually hunting for config files or risking silent overwrites.',
      'Runs 100% offline with zero cloud services, accounts, subscriptions, or telemetry. Portable .configdeck.json export bundles intentionally exclude machine-specific absolute paths.',
    ],
    featured: true,
    featuredRank: 3,
    accentColor: '#10B981',
    categoryOverride: 'desktop',
    versionLabel: 'v0.1.0',
    statusNote:
      'Pre-release v0.1.0 in active development: no public binary release or anonymized screenshots have been published on GitHub yet. You can inspect the full source code and build the Windows standalone executable or installer from source.',
    features: [
      {
        title: 'Multi-Game Config Tracking',
        description:
          'Register games manually with custom install directories, icons, notes, and multiple config files across arbitrary folders. Removing a game never deletes actual game files.',
      },
      {
        title: 'Configuration Profiles',
        description:
          'Create presets (Competitive, High Graphics, Low Graphics, Performance, Custom), capture live files, duplicate/edit profiles, and import/export portable .configdeck.json bundles.',
      },
      {
        title: 'Modular Parser & Editor Engine',
        description:
          'Supports JSON, INI (preserving duplicates and comments), XML, TOML, Plain Text, and safe Raw fallback mode with live line-numbered syntax validation.',
      },
      {
        title: 'Visual & Raw Diff Comparison',
        description:
          'Compare two profiles or a profile against disk with Changed, Added, Removed, and Identical filters plus line-by-line LCS diff for raw files.',
      },
      {
        title: 'SHA-256 Verified Backups',
        description:
          'Mandatory Pre-Apply backups before switching profiles, automatic Initial Import backups, Pre-Restore safety backups, integrity checks, and safe retention pruning.',
      },
      {
        title: 'External Change Detection & Atomic Writes',
        description:
          'Debounced filesystem monitoring warns before overwriting externally modified files. Atomic writes with rollback protect multi-file profile switches.',
      },
    ],
    platforms: [
      {
        platform: 'Windows',
        architecture: 'x64',
        status: 'runtime-tested',
        notes:
          'Primary target. Standalone executable, portable ZIP, and per-user installer build script verified locally via scripts/build-release.ps1 (public GitHub Release pending).',
      },
      {
        platform: 'Linux',
        architecture: 'x64',
        status: 'supported',
        notes:
          'Primary target using $XDG_DATA_HOME/ConfigDeck and cross-platform Avalonia UI. Native .AppImage packaging not yet released.',
      },
      {
        platform: 'macOS',
        architecture: 'x64 / arm64',
        status: 'architectural',
        notes:
          'Platform-aware path resolution and Avalonia UI support implemented; live macOS runtime testing and .dmg packaging are planned.',
      },
    ],
    systemRequirements: [
      '.NET 10 SDK required to build and run from source',
      'Local data stored strictly in %LOCALAPPDATA%\\ConfigDeck (Windows) or XDG/Application Support directories',
      '100% offline — no internet connection or admin rights required',
    ],
    techStack: [
      'C#',
      '.NET 10',
      'Avalonia UI 11.3',
      'CommunityToolkit.Mvvm',
      'Microsoft.Data.Sqlite',
      'xUnit',
    ],
    installMethods: [
      {
        id: 'source',
        label: 'Build & Run from Source',
        badge: 'Available Now',
        description: 'Clone the repository and run with the .NET 10 SDK.',
        commands: [
          'git clone https://github.com/Patatatat/ConfigDeck.git',
          'cd ConfigDeck',
          'dotnet restore ConfigDeck.sln',
          'dotnet build ConfigDeck.sln -c Release',
          'dotnet run --project src/ConfigDeck.App/ConfigDeck.App.csproj -c Release',
        ],
      },
      {
        id: 'win-script',
        label: 'Build Windows Package',
        description:
          'Generate the self-contained Windows executable, portable ZIP, and per-user installer locally in dist/.',
        commands: [
          'powershell -ExecutionPolicy Bypass -File scripts/build-release.ps1',
        ],
      },
      {
        id: 'tests',
        label: 'Run Automated Tests',
        description: 'Execute the 19 automated unit and integration tests.',
        commands: ['dotnet test ConfigDeck.sln -c Release'],
      },
    ],
    securityHighlights: [
      '100% offline — zero telemetry, analytics, or network requests',
      'SHA-256 verified backups and atomic writes with rollback',
      'Portable profile bundles omit machine-specific absolute paths',
      'Uninstalling removes only program files while preserving original game configs and backups',
    ],
  },

  musespace: {
    displayName: 'MuseSpace',
    tagline:
      'An open-source, AI-friendly creative publishing and discovery platform with clear transparency labels.',
    featured: true,
    featuredRank: 4,
    accentColor: '#8B5CF6',
    techStack: ['TypeScript', 'React', 'Vite', 'GitHub Pages'],
  },

  Twofold: {
    displayName: 'Twofold',
    tagline:
      'Two words. Infinite possibilities. A free, open-source creative idea-generation platform running 100% client-side.',
    featured: true,
    featuredRank: 5,
    accentColor: '#F97316',
    techStack: ['TypeScript', 'React', 'Vite', 'GitHub Pages'],
  },

  BuildJournal: {
    displayName: 'BuildJournal',
    tagline:
      'Local-first developer project journal, milestone tracker, and searchable technical knowledge base powered by IndexedDB.',
    featured: true,
    featuredRank: 6,
    accentColor: '#0EA5E9',
    techStack: ['TypeScript', 'IndexedDB', 'React', 'GitHub Pages'],
  },

  Friction: {
    displayName: 'Friction',
    tagline:
      'Personal automation-discovery tool — capture repetitive tasks, visualize time lost, and uncover local automation ideas.',
    featured: true,
    featuredRank: 7,
    accentColor: '#F43F5E',
    techStack: ['TypeScript', 'React', 'Local Analytics', 'GitHub Pages'],
  },

  CraftTree: {
    displayName: 'CraftTree',
    tagline:
      'Visual crafting recipe, dependency tree, resource, and project management web application with verified game databases.',
    featured: true,
    featuredRank: 8,
    accentColor: '#22C55E',
    techStack: ['JavaScript', 'Web App', 'GitHub Pages'],
  },

  SaveState: {
    displayName: 'SaveState',
    tagline:
      'Personal gaming memory web app to track cross-platform libraries, playthroughs, session journals, and private screenshots.',
    accentColor: '#6366F1',
    techStack: ['TypeScript', 'Supabase Auth/RLS', 'React', 'GitHub Pages'],
  },

  BirthdayCalculator: {
    displayName: 'Party Budget Planner',
    tagline:
      'Responsive PWA combining a deterministic party quantity & budget calculator, store price comparison, and multi-store optimizer.',
    accentColor: '#EC4899',
    techStack: ['TypeScript', 'PWA', 'React', 'GitHub Pages'],
  },
};

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  'C#': '#178600',
  Python: '#3572A5',
  HTML: '#E34C26',
  CSS: '#563D7C',
  PHP: '#4F5D95',
  Shell: '#89E051',
  PowerShell: '#012456',
  InnoSetup: '#264B99',
  'Inno Setup': '#264B99',
  Dockerfile: '#384D54',
  GDScript: '#355570',
};
