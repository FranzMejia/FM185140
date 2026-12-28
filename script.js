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

// Add the L2 issue-confirmation template to the Call Attempts section.
(function addL2LogTemplate() {
  const panel = document.getElementById('pos');
  if (!panel) return;

  const text = 'POS - Engaged with L2 for issue confirmation.';
  const existingRows = Array.from(panel.querySelectorAll('.log-text'));
  if (existingRows.some((element) => element.textContent.trim() === text)) return;

  const tableBody = panel.querySelector('tbody');
  if (!tableBody) return;

  const row = document.createElement('tr');

  const textCell = document.createElement('td');
  const logText = document.createElement('p');
  logText.className = 'log-text';
  logText.textContent = text;
  textCell.appendChild(logText);

  const actionCell = document.createElement('td');
  actionCell.className = 'action-cell';

  const status = document.createElement('span');
  status.className = 'status-msg';
  status.textContent = 'Copied!';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.textContent = 'Copy';
  button.addEventListener('click', () => copyLog(button));

  actionCell.append(status, button);
  row.append(textCell, actionCell);
  tableBody.appendChild(row);

  const count = tableBody.querySelectorAll('tr').length;
  const metaCount = panel.querySelector('.kb-article-count');
  if (metaCount) metaCount.textContent = count + ' templates';

  const posCard = document.querySelector('a[href="#pos"]');
  const cardCount = posCard?.querySelector('.card-count');
  if (cardCount) cardCount.textContent = count + ' logs';

  const categorySummary = document.querySelector('#categories .kb-section-head p');
  if (categorySummary) {
    const match = categorySummary.textContent.match(/(\d+)\s+categories\s*·\s*(\d+)\s+log templates/i);
    if (match) {
      categorySummary.textContent = match[1] + ' categories · ' + (Number(match[2]) + 1) + ' log templates';
    }
  }
})();

/* Knowledge base: search and active sidebar link */
(function () {
  const input = document.getElementById('kb-search-input');
  const status = document.getElementById('kb-search-status');
  const noResults = document.getElementById('kb-no-results');
  const panels = Array.from(document.querySelectorAll('.dashboard-panel'));
  const links = Array.from(document.querySelectorAll('.kb-sidenav a'));
  const sidenav = document.querySelector('.kb-sidenav');
  if (!input) return;

  const searchablePanels = panels.map((panel) => {
    const rows = Array.from(panel.querySelectorAll('tbody tr'));
    const heading = panel.querySelector('.kb-article-head');

    return {
      panel,
      rows: rows.map((row) => ({ row, text: (row.textContent || '').toLowerCase() })),
      headingText: heading ? (heading.textContent || '').toLowerCase() : ''
    };
  });

  let searchTimer = 0;

  function runSearch() {
    const query = input.value.trim().toLowerCase();
    let total = 0;

    searchablePanels.forEach(({ panel, rows, headingText }) => {
      let shown = 0;

      rows.forSource;
    });
  }

})();
