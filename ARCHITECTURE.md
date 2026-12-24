# Architecture

## Structure

- `index.html`: semantic page shell and section targets
- `assets/css/style.css`: responsive design system
- `assets/js/script.js`: JSON loading, reusable DOM rendering, and navigation
- `assets/js/case-study.js`: project metadata lookup and dependency-free Markdown rendering
- `data/*.json`: structured profile, skills, education, experience, projects, and future post metadata
- `content/projects/*.md`: detailed project case studies
- `content/blog/*.md`: reserved location for future articles
- `case-study.html`: static project detail view

## Rendering

The browser fetches JSON from relative URLs, validates optional fields where practical, and renders the page sections. Project cards link to `case-study.html` with a project ID. The detail page fetches project metadata and the associated Markdown file, then renders a small supported subset of Markdown.

## Hosting

The site is static and uses no build process. Relative asset and content paths allow deployment under a GitHub Pages repository subpath. JavaScript fetches require an HTTP server rather than `file://`.
