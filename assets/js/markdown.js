'use strict';

(function () {
  function escapeHtml(value) {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
  }

  function safeUrl(value) {
    const url = value.trim();
    if (/^(https?:|mailto:)/i.test(url) || /^(#|\.{1,2}\/)/.test(url)) return url;
    return '';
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

  function inlineMarkdown(value) {
    const pattern = /(!?)\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
    let output = '';
    let lastIndex = 0;
    let match;
    while ((match = pattern.exec(value))) {
      output += escapeHtml(value.slice(lastIndex, match.index));
      if (match[5] !== undefined) {
        output += `<code>${escapeHtml(match[5])}</code>`;
      } else if (match[6] !== undefined) {
        output += `<strong>${escapeHtml(match[6])}</strong>`;
      } else if (match[7] !== undefined) {
        output += `<em>${escapeHtml(match[7])}</em>`;
      } else {
        const [, image, label, rawUrl, title] = match;
        const url = image ? safeAssetUrl(rawUrl) : safeUrl(rawUrl);
        if (image) {
          output += url
            ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(label)}"${title ? ` title="${escapeHtml(title)}"` : ''} loading="lazy">`
            : escapeHtml(label);
        } else {
          output += url
            ? `<a href="${escapeHtml(url)}"${/^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : ''}${title ? ` title="${escapeHtml(title)}"` : ''}>${escapeHtml(label)}</a>`
            : escapeHtml(label);
        }
      }
      lastIndex = pattern.lastIndex;
    }
    return output + escapeHtml(value.slice(lastIndex));
  }

  function markdownToHtml(markdown) {
    const lines = markdown.replace(/\r/g, '').split('\n');
    const blocks = [];
    let paragraph = [];
    let listType = '';
    let listItems = [];
    let quoteLines = [];
    let codeLines = [];
    let codeLanguage = '';
    let inCode = false;
    let tableRows = [];

    const flushParagraph = () => {
      if (paragraph.length) blocks.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
      paragraph = [];
    };
    const flushList = () => {
      if (listItems.length) {
        blocks.push(`<${listType}>${listItems.map((item) => `<li>${inlineMarkdown(item)}</li>`).join('')}</${listType}>`);
      }
      listItems = [];
      listType = '';
    };
    const flushQuote = () => {
      if (quoteLines.length) blocks.push(`<blockquote>${markdownToHtml(quoteLines.join('\n'))}</blockquote>`);
      quoteLines = [];
    };
    const flushTable = () => {
      if (tableRows.length < 2) {
        tableRows.forEach((row) => blocks.push(`<p>${inlineMarkdown(row)}</p>`));
      } else {
        const cells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
        const header = cells(tableRows[0]);
        const rows = tableRows.slice(1).map(cells);
        blocks.push(`<div class="table-scroll"><table><thead><tr>${header.map((cell) => `<th scope="col">${inlineMarkdown(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${header.map((_, index) => `<td>${inlineMarkdown(row[index] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      }
      tableRows = [];
    };

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (inCode) {
        if (line.startsWith('```')) {
          blocks.push(`<pre><code${codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : ''}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
          codeLines = [];
          codeLanguage = '';
          inCode = false;
        } else {
          codeLines.push(line);
        }
        continue;
      }
      if (line.startsWith('```')) {
        flushParagraph(); flushList(); flushQuote(); flushTable();
        codeLanguage = line.slice(3).trim();
        codeLines = [];
        inCode = true;
        continue;
      }
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
      const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      const quote = line.match(/^\s*>\s?(.*)$/);
      const isTable = /^\s*\|?.+\|.+\|?\s*$/.test(line);
      const separator = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);

      if (isTable && (tableRows.length || (index + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1])))) {
        flushParagraph(); flushList(); flushQuote();
        if (!separator) tableRows.push(line);
        else if (!tableRows.length) tableRows.push(line);
        continue;
      }
      flushTable();

      if (heading) {
        flushParagraph(); flushList(); flushQuote();
        const level = heading[1].length;
        const slug = heading[2].toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
        blocks.push(`<h${level} id="${slug}">${inlineMarkdown(heading[2])}</h${level}>`);
      } else if (unordered || ordered) {
        flushParagraph(); flushQuote();
        const nextType = ordered ? 'ol' : 'ul';
        if (listType && listType !== nextType) flushList();
        listType = nextType;
        listItems.push((unordered || ordered)[1]);
      } else if (quote) {
        flushParagraph(); flushList();
        quoteLines.push(quote[1]);
      } else if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) {
        flushParagraph(); flushList(); flushQuote();
        blocks.push('<hr>');
      } else if (line.trim()) {
        flushList(); flushQuote();
        paragraph.push(line.trim());
      } else {
        flushParagraph(); flushList(); flushQuote();
      }
    }
    if (inCode) {
      blocks.push(`<pre><code${codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : ''}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
    }
    flushParagraph(); flushList(); flushQuote(); flushTable();
    return blocks.join('\n');
  }

  window.PortfolioMarkdown = { markdownToHtml, safeUrl, safeAssetUrl, isLocalContentPath };
}());
