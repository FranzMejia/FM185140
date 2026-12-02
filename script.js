const scrollTopButton = document.getElementById('btnScrollTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 250) {
    scrollTopButton.classList.add('visible');
  } else {
    scrollTopButton.classList.remove('visible');
  }
});

function copyLog(buttonElement) {
  const row = buttonElement.closest('tr');
  if (!row) return;

  const logTextEl = row.querySelector('.log-text');
  if (!logTextEl) return;
  const textToCopy = logTextEl.innerText;
  const statusMsg = row.querySelector('.status-msg');
  const textArea = document.getElementById('hidden-copy-area');
  textArea.value = textToCopy;
  textArea.select();
  textArea.setSelectionRange(0, 99999);

  try {
    const successful = document.execCommand('copy');
    if (successful) {
      showSuccess(statusMsg);
      return;
    }
  } catch (err) {
    console.warn('Backup buffer copy method blocked.');
  }

  if (navigator.clipboard) {
    navigator.clipboard.writeText(textToCopy)
      .then(() => showSuccess(statusMsg))
      .catch(() => handleManualFallback(textToCopy));
  } else {
    handleManualFallback(textToCopy);
  }
}

function handleManualFallback(text) {
  alert('Browser security is blocking auto-copy.\n\nPlease select and copy this text manually:\n\n' + text);
}

function showSuccess(element) {
  if (!element) return;
  element.style.display = 'inline';
  setTimeout(() => {
    element.style.display = 'none';
  }, 2000);
}

/* Knowledge base: search, popular chips, active sidebar link */
(function () {
  const input = document.getElementById('kb-search-input');
  const status = document.getElementById('kb-search-status');
  const noResults = document.getElementById('kb-no-results');
  const panels = Array.from(document.querySelectorAll('.dashboard-panel'));
  const links = Array.from(document.querySelectorAll('.kb-sidenav a'));
  if (!input) return;

  function runSearch() {
    const q = input.value.trim().toLowerCase();
    let total = 0;
    panels.forEach((panel) => {
      let shown = 0;
      panel.querySelectorAll('tbody tr').forEach((row) => {
        const match = !q || row.textContent.toLowerCase().includes(q);
        row.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      const headMatch = q && panel.querySelector('.kb-article-head').textContent.toLowerCase().includes(q);
      if (headMatch && shown === 0) {
        panel.querySelectorAll('tbody tr').forEach((r) => r.classList.remove('is-hidden'));
        shown = panel.querySelectorAll('tbody tr').length;
      }
      panel.classList.toggle('is-hidden', shown === 0);
      const link = document.querySelector('.kb-sidenav a[data-target="' + panel.id + '"]');
      if (link) link.parentElement.classList.toggle('is-empty', shown === 0);
      total += shown;
    });
    noResults.hidden = total !== 0;
    status.textContent = q ? total + (total === 1 ? ' log matches' : ' logs match') + ' "' + input.value.trim() + '"' : '';
  }

  input.addEventListener('input', runSearch);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('articles').scrollIntoView();
    if (e.key === 'Escape') { input.value = ''; runSearch(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  });
  document.querySelectorAll('.kb-chip').forEach((chip) => {
    chip.addEventListener('click', () => { input.value = chip.dataset.query; runSearch(); document.getElementById('articles').scrollIntoView(); });
  });
  const clear = document.getElementById('kb-clear-search');
  if (clear) clear.addEventListener('click', () => { input.value = ''; runSearch(); input.focus(); });

  /* Active sidebar link: follows clicks (cards, sidebar, breadcrumbs) and scroll position */
  const sidenav = document.querySelector('.kb-sidenav');
  let lockedId = null;
  let unlockTimer;

  function setActive(id) {
    let activeLink = null;
    links.forEach((l) => {
      const on = l.dataset.target === id;
      l.classList.toggle('is-active', on);
      if (on) { l.setAttribute('aria-current', 'true'); activeLink = l; } else l.removeAttribute('aria-current');
    });
    // Keep the active chip visible in the horizontal mobile sidebar
    if (activeLink && sidenav && sidenav.scrollWidth > sidenav.clientWidth) {
      const nav = sidenav.getBoundingClientRect();
      const a = activeLink.getBoundingClientRect();
      sidenav.scrollLeft += (a.left - nav.left) - (nav.width - a.width) / 2;
    }
  }

  function panelAtScroll() {
    const offset = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 40;
    let current = null;
    for (const p of panels) {
      if (p.classList.contains('is-hidden')) continue;
      if (p.getBoundingClientRect().top <= offset) current = p; else break;
    }
    return current;
  }

  function updateFromScroll() {
    if (lockedId) return;
    const p = panelAtScroll();
    setActive(p ? p.id : null);
  }

  function lockTo(id, delay) {
    lockedId = id;
    setActive(id);
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(() => { lockedId = null; }, delay);
  }

  // Clicking any link to a category highlights that category right away and holds it while the page scrolls
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const panel = panels.find((p) => p.id === id);
    if (!panel) return;
    if (panel.classList.contains('is-hidden')) { input.value = ''; runSearch(); }
    lockTo(id, 250);
  });

  window.addEventListener('scroll', () => {
    if (lockedId) { lockTo(lockedId, 150); return; }
    updateFromScroll();
  }, { passive: true });

  input.addEventListener('input', updateFromScroll);

  const initial = panels.find((p) => '#' + p.id === location.hash);
  if (initial) lockTo(initial.id, 400); else updateFromScroll();
})();

/* Night / light theme toggle */
(function () {
  const root = document.documentElement;
  const btn = document.getElementById('kb-theme-toggle');
  if (!btn) return;
  const label = btn.querySelector('.kb-theme-label');
  const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored() {
    try { return localStorage.getItem('kb-theme'); } catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    const next = theme === 'dark' ? 'light' : 'night';
    const text = 'Switch to ' + next + ' mode';
    btn.setAttribute('aria-label', text);
    btn.setAttribute('title', text);
    if (label) label.textContent = theme === 'dark' ? 'Light' : 'Night';
  }

  apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  btn.addEventListener('click', () => {
    const theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(theme);
    try { localStorage.setItem('kb-theme', theme); } catch (e) {}
  });

  // Follow the system setting until the user picks a theme themselves
  if (media) {
    const onChange = (e) => { if (!stored()) apply(e.matches ? 'dark' : 'light'); };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  }
})();

/* Custom categories: browser-local storage only; no database or remote writes. */
(function () {
  const storageKey = 'fm185140-custom-categories-v1';
  const section = document.querySelector('.kb-categories');
  const grid = section && section.querySelector('.grid');
  const sidenav = document.querySelector('.kb-sidenav');
  const content = document.querySelector('.kb-content');
  if (!section || !grid || !sidenav || !content) return;

  const style = document.createElement('style');
  style.textContent = `
    .category-admin { margin: 0 0 18px; padding: 14px; border: 1px dashed var(--line); border-radius: var(--radius); background: var(--bg); }
    .category-admin summary { color: var(--blue); font-weight: 700; cursor: pointer; }
    .category-admin p { margin: 8px 0; color: var(--ink-2); font-size: .88rem; }
    .category-admin form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }
    .category-admin label { display: grid; gap: 4px; color: var(--ink-2); font-size: .85rem; font-weight: 600; }
    .category-admin input, .category-admin textarea { width: 100%; padding: 9px 10px; border: 1px solid var(--line); border-radius: 7px; color: var(--ink); background: var(--surface); font: inherit; }
    .category-admin textarea, .category-admin .wide { grid-column: 1 / -1; }
    .category-admin textarea { min-height: 100px; resize: vertical; }
    .category-admin button { justify-self: start; padding: 8px 14px; border: 0; border-radius: 7px; color: #fff; background: var(--blue); font: inherit; font-weight: 700; cursor: pointer; }
    @media (max-width: 600px) { .category-admin form { grid-template-columns: 1fr; } .category-admin textarea, .category-admin .wide { grid-column: auto; } }
  `;
  document.head.appendChild(style);

  const params = new URLSearchParams(window.location.search);
  if (params.get('admin') === '1') {
    const admin = document.createElement('details');
    admin.className = 'category-admin';
    admin.innerHTML = '<summary>Creator tools — add a category</summary><p>Changes are saved only in this browser. They do not update the public site or other visitors. Do not enter a password or other secret here.</p>' +
      '<form><label>Category name<input name="name" required maxlength="60"></label>' +
      '<label>Category code<input name="code" required maxlength="20" pattern="[A-Za-z0-9_-]+" title="Use letters, numbers, hyphens, or underscores"></label>' +
      '<label class="wide">Description<input name="description" maxlength="180"></label>' +
      '<label class="wide">Templates (one per line)<textarea name="templates" required maxlength="12000" placeholder="Enter one template per line"></textarea></label>' +
      '<button type="submit">Add category</button></form>';
    section.insertBefore(admin, grid);
    admin.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const entries = form.elements.templates.value.split('\n').map((line) => line.trim()).filter(Boolean);
      const category = {
        name: form.elements.name.value.trim(),
        code: form.elements.code.value.trim().toUpperCase(),
        description: form.elements.description.value.trim(),
        templates: entries
      };
      if (!category.name || !category.code || entries.length === 0) return;
      let saved = readSaved();
      const id = slug(category.code + '-' + category.name);
      if (document.getElementById(id) || saved.some((item) => item.id === id)) {
        window.alert('A category with this code/name already exists.');
        return;
      }
      category.id = id;
      saved.push(category);
      if (!writeSaved(saved)) {
        window.alert('Could not save this category. Check that browser storage is enabled and has space.');
        return;
      }
      renderCategory(category);
      updateCounts();
      form.reset();
      admin.open = false;
    });
  }

  function readSaved() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(data) ? data.filter((item) => item && typeof item.name === 'string' && typeof item.code === 'string' && Array.isArray(item.templates)) : [];
    } catch (error) { return []; }
  }

  function writeSaved(data) {
    try { localStorage.setItem(storageKey, JSON.stringify(data)); return true; }
    catch (error) { return false; }
  }

  function slug(value) {
    return value.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'custom-category';
  }

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function renderCategory(category) {
    if (!category.id || document.getElementById(category.id)) return;
    const card = make('a', 'card');
    card.href = '#' + category.id;
    const icon = make('span', 'card-icon', '＋');
    icon.setAttribute('aria-hidden', 'true');
    const body = make('div', 'card-body');
    body.append(make('div', 'card-title', category.name));
    body.append(make('p', 'card-desc', category.description || 'Additional templates.'));
    const tags = make('div', 'card-tags');
    tags.append(make('span', 'tag', category.code));
    tags.append(make('span', 'card-count', category.templates.length + (category.templates.length === 1 ? ' log' : ' logs')));
    body.append(tags);
    card.append(icon, body);
    grid.append(card);

    const item = make('li');
    const navLink = make('a');
    navLink.href = '#' + category.id;
    navLink.dataset.target = category.id;
    navLink.append(make('span', '', category.name), make('span', 'kb-sidenav-count', String(category.templates.length)));
    item.append(navLink);
    sidenav.append(item);

    const article = make('article', 'dashboard-panel');
    article.id = category.id;
    const header = make('header', 'kb-article-head');
    const breadcrumb = make('nav', 'kb-breadcrumb');
    breadcrumb.setAttribute('aria-label', 'Breadcrumb');
    const home = make('a', '', 'Knowledge Base');
    home.href = '#categories';
    breadcrumb.append(home, make('span', '', '/'), make('span', '', category.name));
    const titleWrap = make('div', 'kb-article-title');
    const titleIcon = make('span', 'card-icon', '＋');
    titleIcon.setAttribute('aria-hidden', 'true');
    const titleBody = make('div');
    const title = make('h2', '', category.name);
    title.append(make('span', 'tag', category.code));
    titleBody.append(title, make('p', 'kb-article-desc', category.description || 'Additional templates.'));
    titleWrap.append(titleIcon, titleBody);
    const meta = make('p', 'kb-article-meta');
    meta.append(make('span', 'kb-article-count', category.templates.length + (category.templates.length === 1 ? ' template' : ' templates')));
    header.append(breadcrumb, titleWrap, meta);
    const table = make('table');
    const thead = make('thead');
    const headRow = make('tr');
    headRow.append(make('th', '', category.name), make('th'));
    thead.append(headRow);
    const tbody = make('tbody');
    category.templates.forEach((template) => {
      const row = make('tr');
      const textCell = make('td');
      textCell.append(make('p', 'log-text', template));
      const actions = make('td', 'action-cell');
      actions.append(make('span', 'status-msg', 'Copied!'));
      const copyButton = make('button', 'btn', 'Copy');
      copyButton.type = 'button';
      copyButton.addEventListener('click', () => copyLog(copyButton));
      actions.append(copyButton);
      row.append(textCell, actions);
      tbody.append(row);
    });
    table.append(thead, tbody);
    article.append(header, table);
    content.append(article);
  }

  function updateCounts() {
    const categoryCount = grid.querySelectorAll('.card').length;
    const templateCount = document.querySelectorAll('.dashboard-panel tbody tr').length;
    const summary = section.querySelector('.kb-section-head p');
    if (summary) summary.textContent = categoryCount + ' categories · ' + templateCount + ' log templates';
    document.querySelectorAll('.dashboard-panel').forEach((panel) => {
      const count = panel.querySelector('.kb-article-count');
      if (count) {
        const number = panel.querySelectorAll('tbody tr').length;
        count.textContent = number + (number === 1 ? ' template' : ' templates');
      }
      const link = sidenav.querySelector('a[data-target="' + panel.id + '"]');
      if (link) {
        const navCount = link.querySelector('.kb-sidenav-count');
        if (navCount) navCount.textContent = String(panel.querySelectorAll('tbody tr').length);
      }
      const panelCard = grid.querySelector('a[href="#' + panel.id + '"]');
      if (panelCard) {
        const cardCount = panelCard.querySelector('.card-count');
        if (cardCount) {
          const number = panel.querySelectorAll('tbody tr').length;
          cardCount.textContent = number + (number === 1 ? ' log' : ' logs');
        }
      }
    });
  }

  readSaved().forEach(renderCategory);
  updateCounts();

  // The original search handlers capture the initial HTML panels; extend search to locally added panels.
  const search = document.getElementById('kb-search-input');
  if (search) search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    const customPanels = readSaved().map((category) => document.getElementById(category.id)).filter(Boolean);
    customPanels.forEach((panel) => {
      let visible = 0;
      panel.querySelectorAll('tbody tr').forEach((row) => {
        const match = !query || row.textContent.toLowerCase().includes(query) || panel.querySelector('.kb-article-head').textContent.toLowerCase().includes(query);
        row.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });
      panel.classList.toggle('is-hidden', visible === 0);
      const link = sidenav.querySelector('a[data-target="' + panel.id + '"]');
      if (link) link.parentElement.classList.toggle('is-empty', visible === 0);
    });
  });
})();
