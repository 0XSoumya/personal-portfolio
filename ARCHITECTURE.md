# Architecture

## Structure

- `index.html`: semantic page shell and section targets
- `assets/css/style.css`: responsive design system
- `assets/js/script.js`: JSON loading, reusable DOM rendering, and navigation
- `assets/js/markdown.js`: shared, dependency-free Markdown rendering for long-form pages
- `assets/js/case-study.js`: project metadata lookup, visuals, links, and case-study rendering
- `assets/js/articles.js` and `assets/js/article.js`: independent article discovery and reading pages
- `data/*.json`: structured profile, skills, education, experience, certifications, projects, and article metadata
- `content/projects/*.md`: detailed project case studies
- `content/articles/*.md`: independent technical articles, whether or not they relate to a project
- `case-study.html`, `articles.html`, and `article.html`: static detail and listing views

## Rendering

The browser fetches JSON from relative URLs, validates optional fields where practical, and renders the page sections. Project cards link to `case-study.html` by project slug. Project metadata can include galleries, video, architecture diagrams, links, resources, related articles, and references; absent visuals and links are omitted or shown as clearly marked placeholders.

Articles are independent entries in `data/posts.json`; they do not require a related project. The articles page supports category filtering and simple search. Each article's `contentFile` points to Markdown. The shared renderer supports headings, lists, links, inline images, code, blockquotes, tables, and horizontal rules. Content is escaped and link/image URLs are restricted to safe schemes. The page template supplies the article's sole level-one heading; article Markdown should start with a level-two heading.

## Hosting

The site is static and uses no build process. Relative asset and content paths allow deployment under a GitHub Pages repository subpath. JavaScript fetches require an HTTP server rather than `file://`.

## Content workflow

- Edit `data/skills.json` for grouped skills and their explanatory notes.
- Edit `data/projects.json` for project title, slug, summary, tags, status, content path, optional visuals, links, and further reading.
- Write or revise project case studies in `content/projects/*.md`.
- Add an entry to `data/posts.json` and a Markdown file under `content/articles/` to publish an independent article. Dates are optional and must use `YYYY-MM-DD`; omit them when no publication date is ready.
- Add verified credentials to `data/certifications.json`. Empty collections remain unpublished rather than being populated with placeholders.
