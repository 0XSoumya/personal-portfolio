'use strict';

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function inlineMarkdown(value) {
  let output = escapeHtml(value);
  output = output.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  output = output.replace(/`([^`]+)`/g, '<code>$1</code>');
  output = output.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return output;
}

function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r/g, '').split('\n');
  let html = '';
  let list = null;
  let paragraph = [];

  function flushParagraph() {
    if (!paragraph.length) return;
    html += `<p>${inlineMarkdown(paragraph.join(' '))}</p>`;
    paragraph = [];
  }

  function closeList() {
    if (!list) return;
    html += `</${list}>`;
    list = null;
  }

  lines.forEach((line) => {
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    const item = line.match(/^[-*]\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      html += `<h${level}>${inlineMarkdown(heading[2])}</h${level}>`;
    } else if (item) {
      flushParagraph();
      if (!list) {
        list = 'ul';
        html += '<ul>';
      }
      html += `<li>${inlineMarkdown(item[1])}</li>`;
    } else if (line.trim()) {
      closeList();
      paragraph.push(line.trim());
    } else {
      flushParagraph();
      closeList();
    }
  });
  flushParagraph();
  closeList();
  return html;
}

async function init() {
  const id = new URLSearchParams(location.search).get('project');
  if (!id) {
    document.querySelector('#markdown').textContent = 'Project not specified.';
    return;
  }

  try {
    const response = await fetch('./data/projects.json');
    if (!response.ok) throw new Error('Unable to load projects');
    const data = await response.json();
    const project = (data.projects || []).find((item) => item.id === id);
    if (!project || !project.caseStudy) {
      document.querySelector('#markdown').textContent = 'Case study not available.';
      return;
    }

    document.querySelector('#case-study-title').textContent = project.title;
    document.querySelector('#case-study-summary').textContent = project.summary;
    document.title = `${project.title} — Case Study`;

    const markdownResponse = await fetch(project.caseStudy);
    if (!markdownResponse.ok) throw new Error('Unable to load case study');
    const markdown = await markdownResponse.text();
    document.querySelector('#markdown').innerHTML = markdownToHtml(markdown);

    if (project.github) {
      const link = document.createElement('a');
      link.href = project.github;
      link.textContent = 'GitHub repository';
      link.className = 'button-link';
      document.querySelector('#case-study-header').append(link);
    }
  } catch (error) {
    console.error(error);
    document.querySelector('#markdown').textContent = 'This case study could not be loaded.';
  }
}

init();
