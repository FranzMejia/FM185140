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
    if (noResults) noResults.hidden = total !== 0;
    if (status) status.textContent = q ? total + (total === 1 ? ' log matches' : ' logs match') + ' "' + input.value.trim() + '"' : '';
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

  if (media) {
    const onChange = (e) => { if (!stored()) apply(e.matches ? 'dark' : 'light'); };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  }
})();

/* Add categories in this browser. Static hosting cannot write changes back to the shared site. */
(function () {
  const STORAGE_KEY = 'incident-log-custom-categories-v1';
  const section = document.getElementById('categories');
  const grid = section && section.querySelector('.grid');
  const sidenav = document.querySelector('.kb-sidenav');
  const content = document.querySelector('.kb-content');
  if (!section || !grid || !sidenav || !content) return;

  const styleLink = document.createElement('link');
  styleLink.rel = 'stylesheet';
  styleLink.href = 'add-category.css';
  document.head.appendChild(styleLink);

  function readCategories() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value.filter((item) => item && typeof item.name === 'string' && typeof item.code === 'string' && typeof item.description === 'string' && Array.isArray(item.logs)) : [];
    } catch (error) {
      return [];
    }
  }

  let categories = readCategories();
  const formWrap = document.createElement('div');
  formWrap.className = 'kb-add-category-wrap';
  formWrap.innerHTML = '<button type="button" class="kb-add-category-trigger" aria-expanded="false">+ Add category</button>' +
    '<form class="kb-add-category-form" hidden>' +
    '<h3>Add a category</h3>' +
    '<p class="kb-add-category-note">Add a title, short code, description, and optional log templates (one per line). Saved on this device/browser.</p>' +
    '<label>Category name<input name="name" required maxlength="80" placeholder="e.g. Hardware Support"></label>' +
    '<label>Category code<input name="code" required maxlength="16" placeholder="e.g. POSHW"></label>' +
    '<label>Description<input name="description" maxlength="180" placeholder="Briefly describe this category"></label>' +
    '<label>Log templates<textarea name="logs" rows="4" placeholder="One template per line"></textarea></label>' +
    '<p class="kb-add-category-error" role="alert" hidden></p>' +
    '<div class="kb-add-category-actions"><button type="submit" class="kb-add-category-save">Save category</button><button type="button" class="kb-add-category-cancel">Cancel</button></div>' +
    '</form>';
  section.querySelector('.kb-section-head').appendChild(formWrap);

  const form = formWrap.querySelector('form');
  const trigger = formWrap.querySelector('.kb-add-category-trigger');
  const errorMessage = form.querySelector('.kb-add-category-error');
  trigger.addEventListener('click', () => {
    const opening = form.hidden;
    form.hidden = !opening;
    trigger.setAttribute('aria-expanded', String(opening));
    if (opening) form.elements.name.focus();
  });
  form.querySelector('.kb-add-category-cancel').addEventListener('click', () => {
    form.reset();
    errorMessage.hidden = true;
    form.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  });

  function makeSlug(name) {
    return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function renderCategory(category) {
    const card = document.createElement('a');
    card.className = 'card kb-custom-category';
    card.href = '#' + category.id;
    const icon = document.createElement('span');
    icon.className = 'card-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '＋';
    const body = document.createElement('div');
    body.className = 'card-body';
    const title = document.createElement('div');
    title.className = 'card-title';
    title.textContent = category.name;
    const description = document.createElement('p');
    description.className = 'card-desc';
    description.textContent = category.description || 'Custom category';
    const tags = document.createElement('div');
    tags.className = 'card-tags';
    const code = document.createElement('span');
    code.className = 'tag';
    code.textContent = category.code;
    const count = document.createElement('span');
    count.className = 'card-count';
    count.textContent = category.logs.length + (category.logs.length === 1 ? ' log' : ' logs');
    tags.append(code, count);
    body.append(title, description, tags);
    card.append(icon, body);
    grid.appendChild(card);

    const navItem = document.createElement('li');
    const navLink = document.createElement('a');
    navLink.href = '#' + category.id;
    navLink.dataset.target = category.id;
    const navName = document.createElement('span');
    navName.textContent = category.name;
    const navCount = document.createElement('span');
    navCount.className = 'kb-sidenav-count';
    navCount.textContent = String(category.logs.length);
    navLink.append(navName, navCount);
    navItem.appendChild(navLink);
    sidenav.appendChild(navItem);

    const article = document.createElement('article');
    article.id = category.id;
    article.className = 'dashboard-panel kb-custom-category';
    const header = document.createElement('header');
    header.className = 'kb-article-head';
    const breadcrumb = document.createElement('nav');
    breadcrumb.className = 'kb-breadcrumb';
    breadcrumb.setAttribute('aria-label', 'Breadcrumb');
    const home = document.createElement('a');
    home.href = '#categories';
    home.textContent = 'Knowledge Base';
    const slash = document.createElement('span');
    slash.setAttribute('aria-hidden', 'true');
    slash.textContent = '/';
    const breadcrumbTitle = document.createElement('span');
    breadcrumbTitle.textContent = category.name;
    breadcrumb.append(home, slash, breadcrumbTitle);
    const titleRow = document.createElement('div');
    titleRow.className = 'kb-article-title';
    const titleIcon = document.createElement('span');
    titleIcon.className = 'card-icon';
    titleIcon.setAttribute('aria-hidden', 'true');
    titleIcon.textContent = '＋';
    const titleBody = document.createElement('div');
    const h2 = document.createElement('h2');
    h2.append(document.createTextNode(category.name + ' '));
    const articleCode = document.createElement('span');
    articleCode.className = 'tag';
    articleCode.textContent = category.code;
    h2.appendChild(articleCode);
    const articleDescription = document.createElement('p');
    articleDescription.className = 'kb-article-desc';
    articleDescription.textContent = category.description;
    titleBody.append(h2, articleDescription);
    titleRow.append(titleIcon, titleBody);
    const meta = document.createElement('p');
    meta.className = 'kb-article-meta';
    const articleCount = document.createElement('span');
    articleCount.className = 'kb-article-count';
    articleCount.textContent = category.logs.length + (category.logs.length === 1 ? ' template' : ' templates');
    meta.appendChild(articleCount);
    header.append(breadcrumb, titleRow, meta);

    const table = document.createElement('table');
    const tbody = document.createElement('tbody');
    category.logs.forEach((log) => {
      const row = document.createElement('tr');
      const textCell = document.createElement('td');
      const text = document.createElement('p');
      text.className = 'log-text';
      text.textContent = log;
      textCell.appendChild(text);
      const actionCell = document.createElement('td');
      actionCell.className = 'action-cell';
      const copied = document.createElement('span');
      copied.className = 'status-msg';
      copied.textContent = 'Copied!';
      const copyButton = document.createElement('button');
      copyButton.type = 'button';
      copyButton.className = 'btn';
      copyButton.textContent = 'Copy';
      copyButton.addEventListener('click', () => copyLog(copyButton));
      actionCell.append(copied, copyButton);
      row.append(textCell, actionCell);
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    article.append(header, table);
    content.appendChild(article);
  }

  categories.forEach(renderCategory);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorMessage.hidden = true;
    const name = form.elements.name.value.trim();
    const code = form.elements.code.value.trim().toUpperCase();
    const description = form.elements.description.value.trim();
    const logs = form.elements.logs.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const idBase = makeSlug(name);
    if (!idBase) {
      errorMessage.textContent = 'Enter a category name containing letters or numbers.';
      errorMessage.hidden = false;
      return;
    }
    const duplicate = categories.some((category) => category.name.toLowerCase() === name.toLowerCase() || category.code.toLowerCase() === code.toLowerCase());
    if (duplicate) {
      errorMessage.textContent = 'A custom category with that name or code already exists.';
      errorMessage.hidden = false;
      return;
    }
    let id = 'custom-' + idBase;
    let suffix = 2;
    while (document.getElementById(id)) id = 'custom-' + idBase + '-' + suffix++;
    const category = { id, name, code, description, logs };
    categories.push(category);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
    } catch (error) {
      categories.pop();
      errorMessage.textContent = 'Could not save this category in browser storage. Check your browser settings or available storage.';
      errorMessage.hidden = false;
      return;
    }
    renderCategory(category);
    form.reset();
    form.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    location.hash = id;
  });

  const search = document.getElementById('kb-search-input');
  function filterCustomCategories() {
    const query = search ? search.value.trim().toLowerCase() : '';
    let customMatch = false;
    categories.forEach((category) => {
      const article = document.getElementById(category.id);
      const card = grid.querySelector('a[href="#' + category.id + '"]');
      const link = sidenav.querySelector('a[data-target="' + category.id + '"]');
      const rows = article ? Array.from(article.querySelectorAll('tbody tr')) : [];
      let shown = 0;
      rows.forEach((row) => {
        const match = !query || row.textContent.toLowerCase().includes(query) || category.name.toLowerCase().includes(query) || category.code.toLowerCase().includes(query) || category.description.toLowerCase().includes(query);
        row.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      const matches = !query || shown > 0 || category.name.toLowerCase().includes(query) || category.code.toLowerCase().includes(query) || category.description.toLowerCase().includes(query);
      if (article) article.classList.toggle('is-hidden', !matches);
      if (card) card.classList.toggle('is-hidden', !matches);
      if (link) link.parentElement.classList.toggle('is-empty', !matches);
      customMatch = customMatch || matches;
    });
    const noResults = document.getElementById('kb-no-results');
    if (noResults && customMatch) noResults.hidden = true;
  }
  if (search) search.addEventListener('input', filterCustomCategories);
})();
