# [Your Name] — AI Engineer Portfolio

A lightweight, responsive static portfolio for AI engineering projects, skills, education, and contact details.

## Run locally

Serve the repository with any static HTTP server:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

Do not open `index.html` directly through a `file://` URL because the JSON and Markdown content is loaded with `fetch`.

## Edit content

- Profile and professional links: `data/profile.json`
- Skill groups: `data/skills.json`
- Education: `data/education.json`
- Experience and activities: `data/experience.json`
- Project metadata: `data/projects.json`
- Certifications: `data/certifications.json`
- Project case studies: `content/projects/*.md`
- Article metadata: `data/posts.json`
- Independent articles: `content/articles/*.md`

Replace `[Your Name]`, the placeholder email, missing LinkedIn URL, and other clearly marked placeholders.

## Publish a project

1. Add or update an entry in `data/projects.json` with a unique `slug`, summary, technologies, and `contentFile`.
2. Write the complete case study in the referenced Markdown file under `content/projects/`.
3. Add project visuals and links only when the files or URLs are available. Supported optional visual fields include gallery images/videos and an architecture diagram; each image needs meaningful alt text.

## Publish an independent article

1. Create a Markdown file under `content/articles/`.
2. Add an entry to `data/posts.json` with a unique `slug`, `title`, `summary`, and `contentFile`.
3. Add `date` only when a publication date is known; category, tags, featured image, related projects, and references are optional.

The article listing includes a simple category filter and search when entries exist. Articles never need a project association. The shared Markdown renderer supports headings, lists, links, images, fenced code, blockquotes, tables, and horizontal rules.

## Deploy

The site uses relative paths and no build step, backend, or database. Commit the repository to GitHub and enable Pages for the branch or an appropriate release branch. The site can be served from a repository subpath.
