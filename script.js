/* Light / night mode */
(function setupThemeToggle() {
  const toggle = document.getElementById('kb-theme-toggle');
  if (!toggle) return;

  const root = document.documentElement;

  function applyTheme(theme) {
    const activeTheme = theme === 'dark' ? 'dark' : 'light';
    const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';
    const action = nextTheme === 'dark' ? 'night' : 'light';

    root.setAttribute('data-theme', activeTheme);
    toggle.setAttribute('aria-label', 'Switch to ' + action + ' mode');
    toggle.title = 'Switch to ' + action + ' mode';
  }

  applyTheme(root.getAttribute('data-theme'));

  toggle.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);

    try {
      localStorage.setItem('kb-theme', nextTheme);
    } catch (error) {
      // The toggle still works when browser storage is unavailable.
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'kb-theme' && (event.newValue === 'light' || event.newValue === 'dark')) {
      applyTheme(event.newValue);
    }
  });
})();

const pageMenu = document.querySelector('.kb-nav-dropdown');
if (pageMenu) {
  document.addEventListener('click', (event) => {
    if (!pageMenu.contains(event.target)) pageMenu.open = false;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && pageMenu.open) {
      pageMenu.open = false;
      pageMenu.querySelector('summary').focus();
    }
  });
}

const scrollTopButton = document.getElementById('btnScrollTop');

function setScrollTopVisibility() {
  if (!scrollTopButton) return;
  scrollTopButton.classList.toggle('visible', window.scrollY > 250);
}

let scrollFrame = 0;
window.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    setScrollTopVisibility();
    scrollFrame = 0;
  });
}, { passive: true });
setScrollTopVisibility();

async function copyLog(buttonElement) {
  if (!buttonElement) return;

  const row = buttonElement.closest('tr');
  if (!row) return;

  const logTextElement = row.querySelector('.log-text');
  const statusMessage = row.querySelector('.status-msg');
  if (!logTextElement) return;

  const text = logTextElement.innerText;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textArea = document.getElementById('hidden-copy-area');
      if (!textArea) throw new Error('Clipboard fallback area is unavailable');

      textArea.value = text;
      textArea.removeAttribute('aria-hidden');
      textArea.focus();
      textArea.select();

      if (!document.execCommand('copy')) {
        throw new Error('Copy command was rejected');
      }

      textArea.setAttribute('aria-hidden', 'true');
      textArea.blur();
    }

    showSuccess(statusMessage);
  } catch (error) {
    console.warn('Unable to copy text automatically.', error);
  }
}

const successTimers = new WeakMap();

function showSuccess(element) {
  if (!element) return;

  const existingTimer = successTimers.get(element);
  if (existingTimer) window.clearTimeout(existingTimer);

  element.style.display = 'inline';
  const timer = window.setTimeout(() => {
    element.style.display = 'none';
    successTimers.delete(element);
  }, 2000);
  successTimers.set(element, timer);
}

function textElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text || '';
  return element;
}

const categoryIconShapes = {
  phone: [
    ['path', { d: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z' }]
  ],
  delivery: [
    ['path', { d: 'M10 17h4V5H2v12h3' }],
    ['path', { d: 'M14 9h4l4 4v4h-2' }],
    ['circle', { cx: '7.5', cy: '17.5', r: '2.5' }],
    ['circle', { cx: '17.5', cy: '17.5', r: '2.5' }]
  ],
  tools: [
    ['path', { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8Z' }]
  ],
  redirect: [
    ['path', { d: 'M16 3h5v5' }],
    ['path', { d: 'M4 20 21 3' }],
    ['path', { d: 'M21 16v5h-5' }],
    ['path', { d: 'm15 15 6 6' }],
    ['path', { d: 'M4 4l5 5' }]
  ],
  cancel: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['path', { d: 'm15 9-6 6' }],
    ['path', { d: 'm9 9 6 6' }]
  ],
  people: [
    ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
    ['circle', { cx: '9', cy: '7', r: '4' }],
    ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.9' }],
    ['path', { d: 'M16 3.1a4 4 0 0 1 0 7.8' }]
  ],
  duplicate: [
    ['rect', { x: '9', y: '9', width: '13', height: '13', rx: '2' }],
    ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }]
  ],
  resolved: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['path', { d: 'm9 12 2 2 4-4' }]
  ],
  rework: [
    ['path', { d: 'M3 12a9 9 0 0 1 15-6.7L21 8' }],
    ['path', { d: 'M21 3v5h-5' }],
    ['path', { d: 'M21 12a9 9 0 0 1-15 6.7L3 16' }],
    ['path', { d: 'M8 16H3v5' }]
  ],
  refused: [
    ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
    ['circle', { cx: '9', cy: '7', r: '4' }],
    ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.9' }],
    ['path', { d: 'M16 3.1a4 4 0 0 1 0 7.8' }],
    ['path', { d: 'M3 3l18 18' }]
  ]
};

function createCategoryIcon(category) {
  const namespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(namespace, 'svg');
  icon.setAttribute('class', 'icon');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '2');
  icon.setAttribute('stroke-linecap', 'round');
  icon.setAttribute('stroke-linejoin', 'round');

  const shapes = categoryIconShapes[category.icon];
  if (!shapes) throw new Error('Unknown category icon: ' + category.icon);
  shapes.forEach(([tagName, attributes]) => {
    const shape = document.createElementNS(namespace, tagName);
    Object.entries(attributes).forEach(([name, value]) => shape.setAttribute(name, value));
    icon.appendChild(shape);
  });

  return icon;
}

function createCategoryMark(category) {
  const mark = document.createElement('span');
  mark.className = 'card-icon';
  mark.setAttribute('aria-hidden', 'true');
  const icon = createCategoryIcon(category);
  icon.setAttribute('aria-hidden', 'true');
  mark.appendChild(icon);
  return mark;
}

function createCategoryCard(category, count) {
  const card = document.createElement('a');
  card.href = '#' + category.id;
  card.className = 'card';
  card.dataset.target = category.id;
  card.appendChild(createCategoryMark(category));

  const body = document.createElement('div');
  body.className = 'card-body';
  body.append(
    textElement('div', 'card-title', category.name),
    textElement('p', 'card-desc', category.cardDescription)
  );

  const tags = document.createElement('div');
  tags.className = 'card-tags';
  tags.append(
    textElement('span', 'tag', category.code),
    textElement('span', 'card-count', count + (count === 1 ? ' log' : ' logs'))
  );
  body.appendChild(tags);
  card.appendChild(body);
  return card;
}

function createCategoryLink(category, count) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = '#' + category.id;
  link.dataset.target = category.id;
  link.append(
    createCategoryIcon(category),
    textElement('span', '', category.name),
    textElement('span', 'kb-sidenav-count', String(count))
  );
  item.appendChild(link);
  return item;
}

function createLogRow(log) {
  const row = document.createElement('tr');
  const tags = Array.isArray(log.tags) ? log.tags : [];
  row.dataset.searchText = [log.text, ...tags].join(' ').toLowerCase();

  const textCell = document.createElement('td');
  tags.forEach((tag) => textCell.appendChild(textElement('div', 'label-tag', tag)));
  textCell.appendChild(textElement('p', 'log-text', log.text));

  const actionCell = document.createElement('td');
  actionCell.className = 'action-cell';
  const status = textElement('span', 'status-msg', 'Copied!');
  const button = textElement('button', 'btn', 'Copy');
  button.type = 'button';
  button.addEventListener('click', () => copyLog(button));
  actionCell.append(status, button);
  row.append(textCell, actionCell);
  return row;
}

function createCategoryPanel(category, logs, count) {
  const panel = document.createElement('article');
  panel.id = category.id;
  panel.className = 'dashboard-panel';
  panel.dataset.searchText = [
    category.name,
    category.code,
    category.description,
    category.cardDescription
  ].join(' ').toLowerCase();

  const header = document.createElement('header');
  header.className = 'kb-article-head';

  const breadcrumb = document.createElement('nav');
  breadcrumb.className = 'kb-breadcrumb';
  breadcrumb.setAttribute('aria-label', 'Breadcrumb');
  breadcrumb.append(
    textElement('a', '', 'Knowledge Base'),
    textElement('span', '', '/'),
    textElement('span', '', category.name)
  );
  breadcrumb.firstElementChild.href = '#categories';

  const titleRow = document.createElement('div');
  titleRow.className = 'kb-article-title';
  titleRow.appendChild(createCategoryMark(category));
  const titleBody = document.createElement('div');
  const title = textElement('h2', '', category.name);
  title.appendChild(textElement('span', 'tag', category.code));
  titleBody.append(title, textElement('p', 'kb-article-desc', category.description));
  titleRow.appendChild(titleBody);

  const meta = document.createElement('p');
  meta.className = 'kb-article-meta';
  meta.appendChild(textElement('span', 'kb-article-count', count + (count === 1 ? ' template' : ' templates')));
  header.append(breadcrumb, titleRow, meta);
  panel.appendChild(header);

  if (!logs.length) {
    panel.appendChild(textElement('p', 'kb-empty-category', 'No templates have been added to this category yet.'));
    return panel;
  }

  const table = document.createElement('table');
  const head = document.createElement('thead');
  const headRow = document.createElement('tr');
  headRow.append(textElement('th', '', category.name), textElement('th', '', ''));
  head.appendChild(headRow);
  const body = document.createElement('tbody');
  logs.forEach((log) => body.appendChild(createLogRow(log)));
  table.append(head, body);
  panel.appendChild(table);
  return panel;
}

function validateIncidentData(categories, logs) {
  if (!Array.isArray(categories) || !Array.isArray(logs)) {
    throw new Error('categories.json and logs.json must each contain a JSON array.');
  }

  const categoryIds = new Set();
  categories.forEach((category) => {
    if (!category || typeof category !== 'object'
      || typeof category.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(category.id)
      || typeof category.name !== 'string' || !category.name.trim()
      || typeof category.code !== 'string' || !category.code.trim()
      || typeof category.icon !== 'string' || !categoryIconShapes[category.icon]
      || typeof category.cardDescription !== 'string' || !category.cardDescription.trim()
      || typeof category.description !== 'string' || !category.description.trim()) {
      throw new Error('Each category needs a valid id, name, code, cardDescription, and description.');
    }
    if (categoryIds.has(category.id)) throw new Error('Duplicate category id: ' + category.id);
    categoryIds.add(category.id);
  });

  logs.forEach((log, index) => {
    if (!log || typeof log !== 'object'
      || typeof log.categoryId !== 'string' || !categoryIds.has(log.categoryId)
      || typeof log.text !== 'string' || !log.text.trim()
      || (log.tags !== undefined
        && (!Array.isArray(log.tags) || log.tags.some((tag) => typeof tag !== 'string' || !tag.trim())))) {
      throw new Error('Log entry ' + (index + 1) + ' needs a known categoryId and non-empty text.');
    }
  });
}

function highlightText(element, text, query) {
  if (!query) {
    element.textContent = text;
    return;
  }

  const lowerText = text.toLowerCase();
  const fragment = document.createDocumentFragment();
  let position = 0;
  let match = lowerText.indexOf(query, position);
  while (match !== -1) {
    fragment.appendChild(document.createTextNode(text.slice(position, match)));
    const mark = textElement('mark', '', text.slice(match, match + query.length));
    fragment.appendChild(mark);
    position = match + query.length;
    match = lowerText.indexOf(query, position);
  }
  fragment.appendChild(document.createTextNode(text.slice(position)));
  element.replaceChildren(fragment);
}

function setupLogSearch(panels) {
  const input = document.getElementById('kb-search-input');
  const noResults = document.getElementById('kb-no-results');
  const clearButton = document.getElementById('kb-clear-search');
  if (!input || !noResults) return;

  function runSearch() {
    const query = input.value.trim().toLowerCase();
    let visibleLogs = 0;

    panels.forEach((panel) => {
      const categoryMatches = query && panel.dataset.searchText.includes(query);
      let panelLogs = 0;
      panel.querySelectorAll('tbody tr').forEach((row) => {
        const textElement = row.querySelector('.log-text');
        const text = textElement.dataset.originalText || textElement.textContent;
        const searchableText = row.dataset.searchText || text.toLowerCase();
        const matches = !query || categoryMatches || searchableText.includes(query);
        row.classList.toggle('is-hidden', !matches);
        if (matches) {
          panelLogs += 1;
          highlightText(textElement, text, query && text.toLowerCase().includes(query) ? query : '');
        }
      });

      const emptyPanel = panel.querySelector('.kb-empty-category');
      if (emptyPanel) emptyPanel.classList.toggle('is-hidden', Boolean(query) && !categoryMatches);
      panel.classList.toggle('is-hidden', Boolean(query) && !categoryMatches && panelLogs === 0);
      visibleLogs += panelLogs;
    });

    noResults.hidden = !query || visibleLogs > 0;
  }

  panels.forEach((panel) => {
    panel.querySelectorAll('.log-text').forEach((element) => {
      element.dataset.originalText = element.textContent;
    });
  });
  input.addEventListener('input', runSearch);
  if (clearButton) {
    clearButton.addEventListener('click', () => {
      input.value = '';
      runSearch();
      input.focus();
    });
  }
  runSearch();
}

function setActiveCategory(categoryId) {
  document.querySelectorAll('.kb-sidenav a').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.target === categoryId);
  });
}

async function loadIncidentData() {
  const cards = document.getElementById('category-cards');
  const sideNav = document.getElementById('kb-sidenav');
  const panelsContainer = document.getElementById('log-panels');
  const summary = document.getElementById('category-summary');
  if (!cards || !sideNav || !panelsContainer || !summary) return;

  try {
    const [categoriesResponse, logsResponse] = await Promise.all([
      fetch('./categories.json'),
      fetch('./logs.json')
    ]);
    if (!categoriesResponse.ok) throw new Error('Category data request failed: ' + categoriesResponse.status);
    if (!logsResponse.ok) throw new Error('Log data request failed: ' + logsResponse.status);

    const [categories, logs] = await Promise.all([
      categoriesResponse.json(),
      logsResponse.json()
    ]);
    validateIncidentData(categories, logs);

    const logsByCategory = new Map(categories.map((category) => [category.id, []]));
    logs.forEach((log) => logsByCategory.get(log.categoryId).push(log));
    const categoryCounts = new Map(categories.map((category) => [category.id, logsByCategory.get(category.id).length]));

    cards.replaceChildren(...categories.map((category) => createCategoryCard(category, categoryCounts.get(category.id))));
    sideNav.replaceChildren(...categories.map((category) => createCategoryLink(category, categoryCounts.get(category.id))));
    const panels = categories.map((category) => createCategoryPanel(category, logsByCategory.get(category.id), categoryCounts.get(category.id)));
    panelsContainer.replaceChildren(...panels);

    const categoryWord = categories.length === 1 ? 'category' : 'categories';
    const templateWord = logs.length === 1 ? 'log template' : 'log templates';
    summary.textContent = categories.length + ' ' + categoryWord + ' · ' + logs.length + ' ' + templateWord;

    setupLogSearch(panels);
    const updateActiveCategory = () => setActiveCategory(window.location.hash.slice(1));
    window.addEventListener('hashchange', updateActiveCategory);
    updateActiveCategory();
  } catch (error) {
    console.error('Unable to load incident log data.', error);
    summary.textContent = 'Incident log data could not be loaded.';
    cards.replaceChildren(textElement('p', 'kb-content-error', 'Check categories.json and logs.json, then refresh the page.'));
    panelsContainer.replaceChildren(textElement('p', 'kb-content-error', 'Incident logs could not be loaded.'));
  }
}

loadIncidentData();
