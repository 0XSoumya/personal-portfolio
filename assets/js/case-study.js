'use strict';

function createElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function safeUrl(value) {
  return window.PortfolioMarkdown.safeUrl(typeof value === 'string' ? value : '');
}

function safeAssetUrl(value) {
  return window.PortfolioMarkdown.safeAssetUrl(typeof value === 'string' ? value : '');
}

function appendLink(root, label, value) {
  const href = safeUrl(value);
  if (!href) return;
  const link = createElement('a', 'button-link', label);
  link.href = href;
  if (/^https?:/i.test(href)) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  root.append(link);
}

function renderVisuals(project) {
  const root = document.querySelector('#project-visuals');
  const visuals = project.visuals || {};
  const gallery = Array.isArray(visuals.gallery) ? visuals.gallery : [];
  const entries = gallery.filter((item) => item && safeAssetUrl(item.src) &&
    (item.type === 'video' ? item.description : item.alt));
  if (visuals.architectureImage && visuals.architectureAlt && safeAssetUrl(visuals.architectureImage)) {
    entries.push({
      src: visuals.architectureImage,
      alt: visuals.architectureAlt,
      caption: visuals.architectureCaption || 'System architecture',
      type: 'diagram'
    });
  }

  if (!entries.length) {
    const placeholder = createElement('div', 'visual-placeholder');
    placeholder.append(createElement('span', 'eyebrow', 'Project visuals'));
    placeholder.append(createElement('p', '', 'Application screenshots, demo recordings, and architecture diagrams will be added when available.'));
    root.append(placeholder);
    return;
  }

  const galleryRoot = createElement('div', 'visual-gallery');
  entries.forEach((item) => {
    const figure = createElement('figure', item.type === 'diagram' ? 'visual-figure architecture-figure' : 'visual-figure');
    if (item.type === 'video') {
      const video = createElement('video');
      video.controls = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', item.description);
      const source = createElement('source');
      source.src = safeAssetUrl(item.src);
      if (item.mimeType) source.type = item.mimeType;
      video.append(source);
      video.append(createElement('p', '', item.description));
      figure.append(video);
    } else {
      const image = createElement('img');
      image.src = safeAssetUrl(item.src);
      image.alt = item.alt;
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), { once: true });
      figure.append(image);
    }
    if (item.caption) figure.append(createElement('figcaption', '', item.caption));
    galleryRoot.append(figure);
  });
  root.append(galleryRoot);
}

function renderFurtherReading(project) {
  const root = document.querySelector('#further-reading');
  const relatedIds = Array.isArray(project.relatedArticles) ? project.relatedArticles : [];
  const references = Array.isArray(project.references) ? project.references : [];
  if (!relatedIds.length && !references.length) return;

  const links = [];
  const articleRequest = relatedIds.length ? fetch('./data/posts.json') : Promise.resolve(null);
  articleRequest.then(async (response) => {
    if (response && !response.ok) throw new Error('Unable to load related article metadata.');
    if (response) {
      const data = await response.json();
      (Array.isArray(data.posts) ? data.posts : []).forEach((article) => {
        if (relatedIds.includes(article.slug)) {
          links.push({
            title: article.title,
            url: `./article.html?slug=${encodeURIComponent(article.slug)}`
          });
        }
      });
    }
    links.push(...references);
    const valid = links.filter((item) => item && safeUrl(item.url));
    if (!valid.length) return;
    root.hidden = false;
    root.append(createElement('h2', '', 'Further reading'));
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
    root.append(list);
  }).catch((error) => console.error(error));
}

async function init() {
  const slug = new URLSearchParams(location.search).get('project');
  const markdownRoot = document.querySelector('#markdown');
  if (!slug) {
    markdownRoot.textContent = 'Project not specified.';
    return;
  }

  try {
    const response = await fetch('./data/projects.json');
    if (!response.ok) throw new Error('Unable to load projects.');
    const data = await response.json();
    const project = (Array.isArray(data.projects) ? data.projects : []).find((item) =>
      item.slug === slug || item.id === slug
    );
    if (!project || !window.PortfolioMarkdown.isLocalContentPath(project.contentFile)) {
      markdownRoot.textContent = 'Case study not available.';
      return;
    }

    document.querySelector('#case-study-title').textContent = project.title || 'Project';
    document.querySelector('#case-study-summary').textContent = project.summary || '';
    document.title = `${project.title || 'Project'} — Case Study`;
    const meta = document.querySelector('#case-study-meta');
    if (project.category) meta.append(createElement('span', '', project.category));
    if (project.status) meta.append(createElement('span', 'project-status', project.status));
    const tags = document.querySelector('#case-study-tags');
    (Array.isArray(project.tech) ? project.tech : []).forEach((technology) =>
      tags.append(createElement('li', '', technology))
    );

    const links = document.querySelector('#case-study-links');
    const projectLinks = project.links || {};
    appendLink(links, 'Live deployment', projectLinks.live);
    appendLink(links, 'GitHub repository', projectLinks.github);
    appendLink(links, 'Demo video', projectLinks.video);
    (Array.isArray(projectLinks.resources) ? projectLinks.resources : []).forEach((resource) =>
      resource && appendLink(links, resource.title || resource.label || 'Project resource', resource.url)
    );

    renderVisuals(project);
    const markdownResponse = await fetch(project.contentFile);
    if (!markdownResponse.ok) throw new Error('Unable to load case study content.');
    markdownRoot.innerHTML = window.PortfolioMarkdown.markdownToHtml(await markdownResponse.text());
    renderFurtherReading(project);
  } catch (error) {
    console.error(error);
    markdownRoot.textContent = 'This case study could not be loaded.';
  }
}

init();
