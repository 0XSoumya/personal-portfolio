'use strict';

function createElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function displayDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return '';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

function safeUrl(value) {
  return window.PortfolioMarkdown.safeUrl(typeof value === 'string' ? value : '');
}

function safeAssetUrl(value) {
  return window.PortfolioMarkdown.safeAssetUrl(typeof value === 'string' ? value : '');
}

function isLocalContentPath(value) {
  return window.PortfolioMarkdown.isLocalContentPath(value);
}

function renderLinks(root, links, className) {
  const valid = (Array.isArray(links) ? links : []).filter((item) => item && safeUrl(item.url));
  if (!valid.length) return;
  const section = createElement('section', className);
  section.append(createElement('h2', '', 'Further reading'));
  const list = createElement('ul');
  valid.forEach((item) => {
    const link = createElement('a', '', item.title || item.label || item.url);
    link.href = safeUrl(item.url);
    if (/^https?:/i.test(link.href)) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    const entry = createElement('li');
    entry.append(link);
    list.append(entry);
  });
  section.append(list);
  root.append(section);
}

async function init() {
  const slug = new URLSearchParams(location.search).get('slug');
  const content = document.querySelector('#article-content');
  if (!slug) {
    content.textContent = 'Article not specified.';
    return;
  }
  try {
    const response = await fetch('./data/posts.json');
    if (!response.ok) throw new Error('Unable to load article metadata.');
    const data = await response.json();
    const article = (Array.isArray(data.posts) ? data.posts : []).find((item) => item.slug === slug);
    if (!article || !isLocalContentPath(article.contentFile)) {
      content.textContent = 'This article is not available.';
      return;
    }
    document.querySelector('#article-title').textContent = article.title || 'Article';
    document.querySelector('#article-summary').textContent = article.summary || '';
    document.title = `${article.title || 'Article'} — [Your Name]`;
    const metadata = document.querySelector('#article-meta');
    const date = displayDate(article.date);
    if (date) {
      const time = createElement('time', '', date);
      time.dateTime = article.date;
      metadata.append(time);
    }
    if (article.category) metadata.append(createElement('span', 'article-category', article.category));

    if (article.featuredImage && article.imageAlt && safeAssetUrl(article.featuredImage)) {
      const image = createElement('img', '', '');
      image.src = safeAssetUrl(article.featuredImage);
      image.alt = article.imageAlt;
      image.loading = 'eager';
      image.addEventListener('error', () => image.remove(), { once: true });
      document.querySelector('#article-featured').append(image);
    }
    if (Array.isArray(article.tags)) {
      const tags = document.querySelector('#article-tags');
      article.tags.forEach((tag) => tags.append(createElement('li', '', tag)));
    }

    const markdownResponse = await fetch(article.contentFile);
    if (!markdownResponse.ok) throw new Error('Unable to load article content.');
    const markdown = await markdownResponse.text();
    content.innerHTML = window.PortfolioMarkdown.markdownToHtml(markdown);
    content.querySelectorAll('img').forEach((image) =>
      image.addEventListener('error', () => image.remove(), { once: true })
    );
    const wordCount = markdown.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount) metadata.append(createElement('span', '', `${Math.max(1, Math.ceil(wordCount / 200))} min read`));

    const related = document.querySelector('#article-related');
    const projectIds = Array.isArray(article.relatedProjects) ? article.relatedProjects : [];
    if (projectIds.length || (Array.isArray(article.references) && article.references.length)) {
      const projectsResponse = projectIds.length ? await fetch('./data/projects.json') : null;
      if (projectsResponse && !projectsResponse.ok) throw new Error('Unable to load related projects.');
      const projectData = projectsResponse ? await projectsResponse.json() : { projects: [] };
      const projectLinks = (projectData.projects || []).filter((project) =>
        projectIds.includes(project.slug || project.id)
      ).map((project) => ({
        title: project.title,
        url: `./case-study.html?project=${encodeURIComponent(project.slug || project.id)}`
      }));
      renderLinks(related, projectLinks.concat(article.references || []), 'article-references');
    }
  } catch (error) {
    console.error(error);
    content.textContent = 'This article could not be loaded.';
  }
}

init();
