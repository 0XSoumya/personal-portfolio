'use strict';

const articleList = document.querySelector('#article-list');
const searchInput = document.querySelector('#article-search');
const categoryFilter = document.querySelector('#article-category');
let articles = [];

function safeUrl(value) {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  return /^(https?:|mailto:)/i.test(url) || /^(#|\.{1,2}\/)/.test(url) ? url : '';
}

function safeAssetUrl(value) {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  return /^(https?:)/i.test(url) || isLocalContentPath(url) ? url : '';
}

function isLocalContentPath(value) {
  return typeof value === 'string' && Boolean(value.trim()) &&
    !/^(\/|[a-z][a-z\d+.-]*:)/i.test(value.trim()) &&
    !/[\\?#\s]/.test(value.trim());
}

function displayDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return '';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

function createElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function renderArticles() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const filtered = articles.filter((article) => {
    const articleTags = Array.isArray(article.tags) ? article.tags : [];
    const searchable = [article.title, article.summary, article.category, ...articleTags].join(' ').toLowerCase();
    return (!query || searchable.includes(query)) && (!category || article.category === category);
  });
  articleList.replaceChildren();
  if (!filtered.length) {
    articleList.append(createElement('p', 'empty-state', articles.length
      ? 'No articles match those filters.'
      : 'No articles published yet. Independent articles can be added here whenever they are ready.'));
    document.querySelector('#article-results').textContent = articles.length ? 'No matching articles.' : '';
    return;
  }

  filtered.forEach((article) => {
    const card = createElement('article', 'article-card');
    if (article.featuredImage && article.imageAlt && safeAssetUrl(article.featuredImage)) {
      const image = createElement('img', 'article-card-image');
      image.src = safeAssetUrl(article.featuredImage);
      image.alt = article.imageAlt;
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), { once: true });
      card.append(image);
    }
    const heading = createElement('h2');
    const link = createElement('a', '', article.title);
    link.href = `./article.html?slug=${encodeURIComponent(article.slug)}`;
    heading.append(link);
    card.append(heading);
    if (article.category) card.append(createElement('span', 'article-category', article.category));
    if (article.summary) card.append(createElement('p', 'article-summary', article.summary));
    const metadata = createElement('div', 'article-meta');
    const date = displayDate(article.date);
    if (date) metadata.append(createElement('span', '', date));
    if (Number.isInteger(article.readingTime) && article.readingTime > 0) {
      metadata.append(createElement('span', '', `${article.readingTime} min read`));
    }
    if (metadata.childElementCount) card.append(metadata);
    if (articleTags.length) {
      const tagList = createElement('ul', 'skill-tags article-tags');
      articleTags.forEach((tag) => tagList.append(createElement('li', '', tag)));
      card.append(tagList);
    }
    articleList.append(card);
  });
  document.querySelector('#article-results').textContent = `${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'}`;
}

async function init() {
  try {
    const response = await fetch('./data/posts.json');
    if (!response.ok) throw new Error('Unable to load article metadata.');
    const data = await response.json();
    articles = (Array.isArray(data.posts) ? data.posts : []).filter((article) =>
      article && typeof article.title === 'string' && article.title.trim() &&
      typeof article.slug === 'string' && article.slug.trim() &&
      isLocalContentPath(article.contentFile)
    );
    document.querySelector('#article-filters').hidden = articles.length === 0;
    const categories = [...new Set(articles.map((article) => article.category).filter(Boolean))].sort();
    categories.forEach((name) => {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      categoryFilter.append(option);
    });
    searchInput.addEventListener('input', renderArticles);
    categoryFilter.addEventListener('change', renderArticles);
    renderArticles();
  } catch (error) {
    console.error(error);
    articleList.append(createElement('p', 'empty-state', 'Articles could not be loaded. Please try again later.'));
  }
}

init();
