'use strict';

const DATA_ROOT = './data/';

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Unable to load ${path}`);
  return response.json();
}

function text(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function safeUrl(value) {
  const url = text(value);
  if (/^(https?:|mailto:|tel:)/i.test(url) || /^(#|\.{1,2}\/)/.test(url)) return url;
  return '';
}

function isLocalContentPath(value) {
  return typeof value === 'string' && Boolean(value.trim()) &&
    !/^(\/|[a-z][a-z\d+.-]*:)/i.test(value.trim()) &&
    !/[\\?#\s]/.test(value.trim());
}

function safeAssetUrl(value) {
  const url = text(value);
  return /^https?:/i.test(url) || isLocalContentPath(url) ? url : '';
}

function createElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function setProfile(profile) {
  document.title = `${text(profile.name, '[Your Name]')} — AI Engineer`;
  document.querySelector('#profile-name').textContent = text(profile.name, '[Your Name]');
  document.querySelector('#profile-role').textContent = text(profile.role, 'AI Engineer');
  document.querySelector('#profile-avatar').textContent = text(profile.initials, 'YN');
  document.querySelector('#profile-location').textContent = text(profile.location, 'Generative AI & RAG');
  document.querySelector('#profile-introduction').textContent = text(profile.introduction);
  document.querySelector('#profile-summary').textContent = text(profile.summary);

  const email = document.querySelector('#profile-email');
  const emailAddress = text(profile.email);
  const emailRow = email.closest('dd');
  email.removeAttribute('href');
  if (emailAddress && !emailAddress.includes('[PLACEHOLDER') && !emailAddress.includes('yourdomain.com')) {
    email.textContent = emailAddress;
    email.href = `mailto:${emailAddress}`;
  } else {
    emailRow.textContent = 'Not published';
  }

  const focusList = document.querySelector('#focus-list');
  focusList.replaceChildren();
  (Array.isArray(profile.focus) ? profile.focus : []).forEach((item) => focusList.append(createElement('li', '', item)));

  const actionRoot = document.querySelector('#profile-actions');
  const socialRoot = document.querySelector('#profile-socials');
  const contactRoot = document.querySelector('#contact-actions');
  actionRoot.replaceChildren();
  socialRoot.replaceChildren();
  contactRoot.replaceChildren();

  (profile.links || []).forEach((link) => {
    const href = safeUrl(link.url);
    if (!href) return;
    const action = createElement('a', `button-link ${link.primary ? 'primary' : ''}`, text(link.label, 'Visit'));
    action.href = href;
    action.target = /^https?:/i.test(href) ? '_blank' : '_self';
    if (action.target === '_blank') action.rel = 'noopener';
    actionRoot.append(action);

    const social = action.cloneNode(true);
    social.className = 'text-link';
    socialRoot.append(social);

    const contact = action.cloneNode(true);
    contact.className = 'text-link';
    contactRoot.append(contact);
  });

  if (emailAddress && email.href.startsWith('mailto:')) {
    const emailLink = createElement('a', 'button-link primary', 'Email me');
    emailLink.href = email.href;
    contactRoot.prepend(emailLink);
  }
}

function renderSkills(skills) {
  const root = document.querySelector('#skills-grid');
  root.replaceChildren();
  skills.categories.forEach((category) => {
    const card = createElement('article', 'skills-card');
    card.append(createElement('h3', '', category.name));
    if (text(category.description)) card.append(createElement('p', 'skill-description', category.description));
    const list = createElement('ul', 'skill-tags');
    (category.items || []).forEach((item) => list.append(createElement('li', '', item)));
    card.append(list);
    root.append(card);
  });
}

function renderProjects(projects) {
  const root = document.querySelector('#project-list');
  root.replaceChildren();
  if (!projects.length) {
    root.append(createElement('p', 'empty-state', 'Projects will appear here when project entries are added.'));
    return;
  }

  projects.forEach((project) => {
    const card = createElement('article', 'project-card');
    if (safeAssetUrl(project.image) && text(project.imageAlt)) {
      const image = createElement('img', 'project-image');
      image.src = safeAssetUrl(project.image);
      image.alt = text(project.imageAlt, `${text(project.title, 'Project')} screenshot`);
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), { once: true });
      card.append(image);
    } else {
      const placeholder = createElement('div', 'project-placeholder');
      placeholder.append(createElement('span', 'eyebrow', 'Project visuals'));
      placeholder.append(createElement('p', '', 'Application screenshots and diagrams will be added when available.'));
      card.append(placeholder);
    }

    const body = createElement('div', 'project-body');
    body.append(createElement('h3', '', text(project.title, '[Project title]')));
    body.append(createElement('p', 'project-summary', text(project.summary, '[Project description placeholder]')));

    const tech = createElement('ul', 'project-tech');
    (Array.isArray(project.tech) ? project.tech : []).forEach((item) => tech.append(createElement('li', '', item)));
    body.append(tech);

    const links = createElement('div', 'project-links');
    if (isLocalContentPath(project.contentFile)) {
      const detail = createElement('a', 'button-link primary', 'View case study');
      detail.href = `./case-study.html?project=${encodeURIComponent(project.slug || project.id)}`;
      links.append(detail);
    }
    [
      ['github', 'GitHub'],
      ['live', 'Live deployment'],
      ['video', 'Demo video']
    ].forEach(([key, label]) => {
      const href = safeUrl(project.links && project.links[key]);
      if (!href) return;
      const link = createElement('a', 'button-link', label);
      link.href = href;
      link.target = /^https?:/i.test(href) ? '_blank' : '_self';
      if (link.target === '_blank') link.rel = 'noopener';
      links.append(link);
    });
    if (project.status) body.append(createElement('span', 'project-status', project.status));
    body.append(links);
    card.append(body);
    root.append(card);
  });
}

function renderTimeline(rootId, items) {
  const root = document.querySelector(rootId);
  root.replaceChildren();
  if (!items.length) {
    root.append(createElement('p', 'empty-state', 'No verified entries published yet.'));
    return;
  }
  items.forEach((item) => {
    const entry = createElement('article', 'timeline-item');
    entry.append(createElement('h4', '', text(item.title, '[Title]')));
    entry.append(createElement('span', 'timeline-meta', text(item.period, '[Dates]')));
    entry.append(createElement('p', '', text(item.description, '[Description placeholder]')));
    root.append(entry);
  });
}

function setupNavigation() {
  const links = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('.page-section')];
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  const profileDetails = document.querySelector('#profile-details');

  function activate(id) {
    const target = id && document.querySelector(id);
    if (!target) return;
    sections.forEach((section) => section.classList.toggle('active', section === target));
    links.forEach((link) => {
      const active = link.hash === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  links.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    history.replaceState(null, '', link.hash);
    activate(link.hash);
  }));
  sidebarToggle.addEventListener('click', () => {
    const expanded = sidebarToggle.getAttribute('aria-expanded') === 'true';
    sidebarToggle.setAttribute('aria-expanded', String(!expanded));
    profileDetails.hidden = expanded;
  });

  activate(location.hash || '#about');
  if (window.matchMedia('(max-width: 579px)').matches) profileDetails.hidden = true;
  window.addEventListener('hashchange', () => activate(location.hash));
}

async function init() {
  try {
    const [profile, skills, education, experience, projects, certifications] = await Promise.all([
      loadJson(`${DATA_ROOT}profile.json`),
      loadJson(`${DATA_ROOT}skills.json`),
      loadJson(`${DATA_ROOT}education.json`),
      loadJson(`${DATA_ROOT}experience.json`),
      loadJson(`${DATA_ROOT}projects.json`),
      loadJson(`${DATA_ROOT}certifications.json`)
    ]);
    setProfile(profile);
    renderSkills(skills);
    renderProjects(projects.projects || []);
    renderTimeline('#education-list', education.items || []);
    renderTimeline('#experience-list', experience.items || []);
    const certificationSection = document.querySelector('#certification-list');
    if (certificationSection) renderTimeline('#certification-list', certifications.items || []);
  } catch (error) {
    console.error(error);
  }
  setupNavigation();
}

init();
