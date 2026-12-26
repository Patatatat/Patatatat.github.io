# Andres Guluarte — Developer Portfolio

[![Deploy Portfolio to GitHub Pages](https://github.com/Patatatat/Patatatat.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/Patatatat/Patatatat.github.io/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-22D3EE.svg)](LICENSE)

Centralized open-source developer portfolio and GitHub repository showcase for **Andres Guluarte** ([@Patatatat](https://github.com/Patatatat)).

**Live Site:** [https://patatatat.github.io/](https://patatatat.github.io/)

## Highlights

- **Zero Manual Maintenance:** Automated two-layer GitHub synchronization:
  1. Scheduled GitHub Actions rebuild every 6 hours via `scripts/sync-github.mjs` into `public/data/github-snapshot.json`.
  2. Live client-side refresh from the public GitHub REST API with 15-minute `localStorage` caching and graceful rate-limit fallback.
- **Dedicated Desktop Application Landing Pages:** Full pages with verified features, screenshots, supported operating systems, system requirements, GitHub Releases download links, installation instructions, and license info — without inventing missing assets or releases.
- **Web Application Showcase:** Direct launch links, verified screenshots, and opt-in interactive live previews with desktop/mobile viewport switching.
- **All Public Repositories:** Filter by category (`All`, `Desktop Apps`, `Web Apps`, `Repositories`), programming language, original vs. fork, search query, and multiple sort orders.
- **Static SEO & Clean URLs on GitHub Pages:** Post-build prerendering (`scripts/prerender-routes.mjs`) generates static HTML shells, OpenGraph metadata, `sitemap.xml`, `robots.txt`, and an SPA `404.html` fallback.
- **Privacy & Security First:** Zero tracking, zero accounts, zero paid APIs, self-hosted open-source fonts, and automated privacy scanning (`scripts/privacy-scan.mjs`) in CI.

## Stack

- React 19 + TypeScript (strict)
- Vite 6 + Tailwind CSS v4
- React Router v7
- Lucide React
- Self-hosted fonts (`@fontsource/space-grotesk`, `@fontsource/inter`, `@fontsource/jetbrains-mono`)
- GitHub Pages + GitHub Actions

## Local Development

```bash
npm install
npm run sync          # Fetch public GitHub snapshot into public/data/github-snapshot.json
npm run dev           # Start local dev server
npm run typecheck     # Strict TypeScript check
npm run build         # Typecheck, build, and prerender static routes
npm run privacy-scan  # Scan source and dist/ for sensitive info
npm run verify-links  # Verify public repo, web app, release, and screenshot URLs
```

## License

Released under the [MIT License](LICENSE).
