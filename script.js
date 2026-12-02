const scrollTopButton = document.getElementById('btnScrollTop');

if (scrollTopButton) {
  window.addEventListener('scroll', () => {
    scrollTopButton.classList.toggle('visible', window.scrollY > 250);
  });
}

function copyLog(buttonElement) {
  const row = buttonElement.closest('tr');
  const logTextEl = row && row.querySelector('.log-text');
  if (!logTextEl) return;

  const textToCopy = logTextEl.innerText;
  const statusMsg = row.querySelector('.status-msg');
  const textArea = document.getElementById('hidden-copy-area');
  if (textArea) {
    textArea.value = textToCopy;
    textArea.select();
    textArea.setSelectionRange(0, 99999);
  }

  try {
    if (textArea && document.execCommand('copy')) {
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
  setTimeout(() => { element.style.display = 'none'; }, 2000);
}

/* Search, popular chips, and active sidebar link */
(function () {
  const input = document.getElementById('kb-search-input');
  const status = document.getElementById('kb-search-status');
  const noResults = document.getElementById('kb-no-results');
  if (!input) return;

  function runSearch() {
    const query = input.value.trim().toLowerCase();
    let total = 0;
    document.querySelectorAll('.dashboard-panel').forEach((panel) => {
      const rows = Array.from(panel.querySelectorAll('tbody tr'));
      let shown = 0;
      rows.forEach((row) => {
        const match = !query || row.textContent.toLowerCase().includes(query);
        row.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      const heading = panel.querySelector('.kb-article-head');
      if (query && shown === 0 && heading && heading.textContent.toLowerCase().includes(query)) {
        rows.forEach((row) => row.classList.remove('is-hidden'));
        shown = rows.length;
      }
      panel.classList.toggle('is-hidden', shown === 0);
      const link = document.querySelector('.kb-sidenav a[data-target="' + panel.id + '"]');
      if (link) link.parentElement.classList.toggle('is-empty', shown === 0);
      total += shown;
    });
    if (noResults) noResults.hidden = total !== 0;
    if (status) status.textContent = query ? total + (total === 1 ? ' log matches' : ' logs match') + ' "' + input.value.trim() + '"' : '';
  }

  input.addEventListener('input', runSearch);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') document.getElementById('articles').scrollIntoView();
    if (event.key === 'Escape') { input.value = ''; runSearch(); }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement !== input) { event.preventDefault(); input.focus(); }
  });
  document.querySelectorAll('.kb-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.query;
      runSearch();
      document.getElementById('articles').scrollIntoView();
    });
  });
  const clear = document.getElementById('kb-clear-search');
  if (clear) clear.addEventListener('click', () => { input.value = ''; runSearch(); input.focus(); });

  let lockedId = null;
  let unlockTimer;
  function setActive(id) {
    const sidenav = document.querySelector('.kb-sidenav');
    let activeLink = null;
    document.querySelectorAll('.kb-sidenav a').forEach((link) => {
      const active = link.dataset.target === id;
      link.classList.toggle('is-active', active);
      if (active) { link.setAttribute('aria-current', 'true'); activeLink = link; }
      else link.removeAttribute('aria-current');
    });
    if (activeLink && sidenav && sidenav.scrollWidth > sidenav.clientWidth) {
      const navRect = sidenav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      sidenav.scrollLeft += (linkRect.left - navRect.left) - (navRect.width - linkRect.width) / 2;
    }
  }
  function updateFromScroll() {
    if (lockedId) return;
    const offset = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 40;
    let current = null;
    for (const panel of document.querySelectorAll('.dashboard-panel')) {
      if (panel.classList.contains('is-hidden')) continue;
      if (panel.getBoundingClientRect().top <= offset) current = panel;
      else break;
    }
    setActive(current ? current.id : null);
  }
  function lockTo(id, delay) {
    lockedId = id;
    setActive(id);
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(() => { lockedId = null; }, delay);
  }
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const panel = document.getElementById(link.getAttribute('href').slice(1));
    if (!panel || !panel.classList.contains('dashboard-panel')) return;
    if (panel.classList.contains('is-hidden')) { input.value = ''; runSearch(); }
    lockTo(panel.id, 400);
  });
  window.addEventListener('scroll', updateFromScroll, { passive: true });
  input.addEventListener('input', updateFromScroll);
  const initial = document.querySelector(location.hash + '.dashboard-panel');
  if (initial) lockTo(initial.id, 400);
  else updateFromScroll();
})();

/* Night / light theme toggle */
(function () {
  const root = document.documentElement;
  const button = document.getElementById('kb-theme-toggle');
  if (!button) return;
  const label = button.querySelector('.kb-theme-label');
  const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function stored() { try { return localStorage.getItem('kb-theme'); } catch (error) { return null; } }
  function apply(theme) {
    root.setAttribute('data-theme', theme);
    const text = 'Switch to ' + (theme === 'dark' ? 'light' : 'night') + ' mode';
    button.setAttribute('aria-label', text);
    button.setAttribute('title', text);
    if (label) label.textContent = theme === 'dark' ? 'Light' : 'Night';
  }
  apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  button.addEventListener('click', () => {
    const theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(theme);
    try { localStorage.setItem('kb-theme', theme); } catch (error) {}
  });
  if (media) {
    const onChange = (event) => { if (!stored()) apply(event.matches ? 'dark' : 'light'); };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  }
})();

/* Globally shared categories live in categories.json on GitHub (no database). */
(function () {
  const owner = 'FranzMejia';
  const repo = 'FM185140';
  const branch = 'main';
  const path = 'categories.json';
  const apiUrl = 'https://api.github.com/repos/' + owner + '/' + repo + '/contents/' + path;
  const section = document.querySelector('.kb-categories');
  const grid = section && section.querySelector('.grid');
  const sidenav = document.querySelector('.kb-sidenav');
  const content = document.querySelector('.kb-content');
  if (!section || !grid || !sidenav || !content) return;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function slug(value) {
    return value.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'category';
  }
  function categoryIsValid(item) {
    return item && typeof item.id === 'string' && typeof item.name === 'string' &&
      typeof item.code === 'string' && typeof item.description === 'string' &&
      Array.isArray(item.templates) && item.templates.length > 0 &&
      item.templates.every((template) => typeof template === 'string');
  }
  function renderCategory(category) {
    if (!categoryIsValid(category) || document.getElementById(category.id)) return;

    const card = element('a', 'card');
    card.href = '#' + category.id;
    const icon = element('span', 'card-icon', '＋');
    icon.setAttribute('aria-hidden', 'true');
    const body = element('div', 'card-body');
    body.append(element('div', 'card-title', category.name));
    body.append(element('p', 'card-desc', category.description || 'Additional templates.'));
    const tags = element('div', 'card-tags');
    tags.append(element('span', 'tag', category.code));
    tags.append(element('span', 'card-count', category.templates.length + (category.templates.length === 1 ? ' log' : ' logs')));
    body.append(tags);
    card.append(icon, body);
    grid.append(card);

    const listItem = element('li');
    const navLink = element('a');
    navLink.href = '#' + category.id;
    navLink.dataset.target = category.id;
    navLink.append(element('span', '', category.name), element('span', 'kb-sidenav-count', String(category.templates.length)));
    listItem.append(navLink);
    sidenav.append(listItem);

    const article = element('article', 'dashboard-panel');
    article.id = category.id;
    const header = element('header', 'kb-article-head');
    const breadcrumb = element('nav', 'kb-breadcrumb');
    breadcrumb.setAttribute('aria-label', 'Breadcrumb');
    const home = element('a', '', 'Knowledge Base');
    home.href = '#categories';
    breadcrumb.append(home, element('span', '', '/'), element('span', '', category.name));
    const titleWrap = element('div', 'kb-article-title');
    const titleIcon = element('span', 'card-icon', '＋');
    titleIcon.setAttribute('aria-hidden', 'true');
    const titleBody = element('div');
    const title = element('h2', '', category.name);
    title.append(element('span', 'tag', category.code));
    titleBody.append(title, element('p', 'kb-article-desc', category.description || 'Additional templates.'));
    titleWrap.append(titleIcon, titleBody);
    const meta = element('p', 'kb-article-meta');
    meta.append(element('span', 'kb-article-count', category.templates.length + (category.templates.length === 1 ? ' template' : ' templates')));
    header.append(breadcrumb, titleWrap, meta);

    const table = element('table');
    const thead = element('thead');
    const headRow = element('tr');
    headRow.append(element('th', '', category.name), element('th'));
    thead.append(headRow);
    const tbody = element('tbody');
    category.templates.forEach((template) => {
      const row = element('tr');
      const textCell = element('td');
      textCell.append(element('p', 'log-text', template));
      const actions = element('td', 'action-cell');
      actions.append(element('span', 'status-msg', 'Copied!'));
      const copyButton = element('button', 'btn', 'Copy');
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
    const summary = section.querySelector('.kb-section-head p');
    const panels = Array.from(document.querySelectorAll('.dashboard-panel'));
    const categoryCount = grid.querySelectorAll('.card').length;
    const templateCount = panels.reduce((sum, panel) => sum + panel.querySelectorAll('tbody tr').length, 0);
    if (summary) summary.textContent = categoryCount + ' categories · ' + templateCount + ' log templates';
    panels.forEach((panel) => {
      const count = panel.querySelector('.kb-article-count');
      const number = panel.querySelectorAll('tbody tr').length;
      if (count) count.textContent = number + (number === 1 ? ' template' : ' templates');
      const link = sidenav.querySelector('a[data-target="' + panel.id + '"]');
      const navCount = link && link.querySelector('.kb-sidenav-count');
      if (navCount) navCount.textContent = String(number);
      const card = grid.querySelector('a[href="#' + panel.id + '"]');
      const cardCount = card && card.querySelector('.card-count');
      if (cardCount) cardCount.textContent = number + (number === 1 ? ' log' : ' logs');
    });
  }
  function renderAll(categories) {
    categories.filter(categoryIsValid).forEach(renderCategory);
    updateCounts();
  }

  fetch('./categories.json', { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw new Error('Could not load shared categories.');
      return response.json();
    })
    .then((categories) => { if (Array.isArray(categories)) renderAll(categories); })
    .catch((error) => console.error('Category data could not be loaded:', error));

  // Keep the search behavior in sync with any categories loaded from the shared file.
  const search = document.getElementById('kb-search-input');
  if (search) search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    document.querySelectorAll('.dashboard-panel').forEach((panel) => {
      const rows = Array.from(panel.querySelectorAll('tbody tr'));
      if (!rows.length) return;
      const headingMatches = panel.querySelector('.kb-article-head').textContent.toLowerCase().includes(query);
      let visible = 0;
      rows.forEach((row) => {
        const match = !query || headingMatches || row.textContent.toLowerCase().includes(query);
        row.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });
      panel.classList.toggle('is-hidden', visible === 0);
      const link = sidenav.querySelector('a[data-target="' + panel.id + '"]');
      if (link) link.parentElement.classList.toggle('is-empty', visible === 0);
    });
  });

  // ?admin=1 only reveals the form; GitHub's narrowly-scoped token is the actual write permission.
  if (new URLSearchParams(window.location.search).get('admin') !== '1') return;
  const adminStyle = element('style');
  adminStyle.textContent = '.category-admin{margin:0 0 18px;padding:14px;border:1px dashed var(--line);border-radius:var(--radius);background:var(--bg)}.category-admin summary{color:var(--blue);font-weight:700;cursor:pointer}.category-admin p{margin:8px 0;color:var(--ink-2);font-size:.88rem}.category-admin form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}.category-admin label{display:grid;gap:4px;color:var(--ink-2);font-size:.85rem;font-weight:600}.category-admin input,.category-admin textarea{width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:7px;color:var(--ink);background:var(--surface);font:inherit}.category-admin textarea,.category-admin .wide{grid-column:1/-1}.category-admin textarea{min-height:100px;resize:vertical}.category-admin button{justify-self:start;padding:8px 14px;border:0;border-radius:7px;color:#fff;background:var(--blue);font:inherit;font-weight:700;cursor:pointer}.category-admin [role=status]{grid-column:1/-1}.category-admin .wide-note{grid-column:1/-1}@media(max-width:600px){.category-admin form{grid-template-columns:1fr}.category-admin textarea,.category-admin .wide{grid-column:auto}}';
  document.head.append(adminStyle);
  const admin = document.createElement('details');
  admin.className = 'category-admin';
  admin.innerHTML = '<summary>Creator tools — publish a category</summary><p class="wide-note">This writes categories.json to this public repository, so the category will appear for every visitor after GitHub Pages updates. Create a fine-grained GitHub token restricted to this repository with Contents: Read and write. The token is used only for this page session; never put it in a URL or share it.</p><form><label>GitHub fine-grained token<input name="token" type="password" autocomplete="off" required></label><label>Category name<input name="name" required maxlength="60"></label><label>Category code<input name="code" required maxlength="20" pattern="[A-Za-z0-9_-]+" title="Use letters, numbers, hyphens, or underscores"></label><label class="wide">Description<input name="description" maxlength="180"></label><label class="wide">Templates (one per line)<textarea name="templates" required maxlength="12000" placeholder="Enter one template per line"></textarea></label><button type="submit">Publish category</button><span role="status" aria-live="polite"></span></form>';
  section.insertBefore(admin, grid);

  function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary);
  }
  async function githubRequest(token, method, body) {
    const response = await fetch(apiUrl, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + token,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'GitHub rejected the request (HTTP ' + response.status + ').');
    return data;
  }
  admin.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = form.querySelector('[role="status"]');
    const button = form.querySelector('button');
    const token = form.elements.token.value.trim();
    const templates = form.elements.templates.value.split('\n').map((line) => line.trim()).filter(Boolean);
    const category = {
      name: form.elements.name.value.trim(),
      code: form.elements.code.value.trim().toUpperCase(),
      description: form.elements.description.value.trim(),
      templates
    };
    category.id = slug(category.code + '-' + category.name);
    if (!category.name || !category.code || !templates.length) {
      status.textContent = 'Enter a name, code, and at least one template.';
      return;
    }
    if (document.getElementById(category.id)) {
      status.textContent = 'A category with this code/name already exists.';
      return;
    }

    button.disabled = true;
    status.textContent = 'Publishing…';
    try {
      const current = await githubRequest(token, 'GET');
      const decoded = new TextDecoder().decode(Uint8Array.from(atob(current.content.replace(/\s/g, '')), (char) => char.charCodeAt(0)));
      const categories = JSON.parse(decoded);
      if (!Array.isArray(categories)) throw new Error('categories.json is not a JSON array.');
      if (categories.some((item) => item && item.id === category.id)) throw new Error('That category already exists in shared data.');
      categories.push(category);
      await githubRequest(token, 'PUT', {
        message: 'Add category: ' + category.name,
        content: encodeBase64(JSON.stringify(categories, null, 2) + '\n'),
        sha: current.sha,
        branch
      });
      renderCategory(category);
      updateCounts();
      form.elements.name.value = '';
      form.elements.code.value = '';
      form.elements.description.value = '';
      form.elements.templates.value = '';
      status.textContent = 'Published to GitHub. All visitors will see it after the Pages deployment finishes.';
    } catch (error) {
      status.textContent = error.message + ' Confirm the token has Contents: Read and write access to this repository.';
    } finally {
      button.disabled = false;
    }
  });
})();
