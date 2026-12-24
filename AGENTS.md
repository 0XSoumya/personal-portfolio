# AGENTS.md

## Project

This is a framework-free static portfolio intended for GitHub Pages. Preserve vanilla HTML, CSS, and JavaScript unless a compelling requirement changes the architecture.

## Conventions

- Keep content in `data/*.json` and long-form content in `content/**/*.md`.
- Rendering belongs in `assets/js/script.js` or small feature-specific scripts.
- Use relative paths. Do not assume the site is deployed at a domain root.
- Do not add backend, database, framework, or build-tool dependencies for portfolio content.
- Keep percentage-based skill bars and fabricated metrics out of the site.
- Do not add empty links or claims of demos, employment, certifications, customers, or verified achievements.
- Preserve keyboard accessibility, semantic headings, reduced-motion support, and meaningful alt text.

## Verification

Run the site over a local HTTP server. Check JSON loading, project links, navigation, mobile profile expansion, and case-study Markdown rendering. Browser console output should remain free of missing assets or unhandled fetch errors.
