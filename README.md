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
- Project case studies: `content/projects/*.md`
- Future blog metadata: `data/posts.json`

Replace `[Your Name]`, the placeholder email, missing LinkedIn URL, and other clearly marked placeholders.

## Deploy

The site uses relative paths and no build step, backend, or database. Commit the repository to GitHub and enable Pages for the branch or an appropriate release branch. The site can be served from a repository subpath.
