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
