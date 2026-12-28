const procedureList = document.getElementById('procedures-list');
const procedureFilters = document.getElementById('procedure-filters');
const procedureSort = document.getElementById('procedure-sort');
const procedureCount = document.getElementById('procedure-count');
const procedureFilterTitle = document.getElementById('procedure-filter-title');
const procedureDialog = document.getElementById('procedure-dialog');
const procedureDialogContent = document.getElementById('procedure-dialog-content');
const favoriteStorageKey = 'kb-procedure-favorites';

let procedures = [];
let activeCategory = 'All procedures';
let favorites = loadFavorites();

function textElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text || '';
  return element;
}

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoriteStorageKey) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch (error) {
    console.warn('Unable to load saved procedure favorites.', error);
    return new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(favoriteStorageKey, JSON.stringify(Array.from(favorites)));
  } catch (error) {
    console.warn('Unable to save procedure favorites.', error);
  }
}

function getVisibleProcedures() {
  const visible = activeCategory === 'All procedures'
    ? procedures.slice()
    : procedures.filter((procedure) => procedure.category === activeCategory);

  if (procedureSort.value === 'title') {
    visible.sort((a, b) => a.title.localeCompare(b.title));
  } else if (procedureSort.value === 'category') {
    visible.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
  } else {
    visible.sort((a, b) => Date.parse(b.lastReviewed) - Date.parse(a.lastReviewed));
  }

  return visible;
}

function createProcedureCard(procedure) {
  const card = document.createElement('article');
  card.className = 'procedure-tile';

  const top = document.createElement('div');
  top.className = 'procedure-tile-top';
  top.appendChild(textElement('span', 'procedure-category', procedure.category));

  const favorite = document.createElement('button');
  favorite.type = 'button';
  favorite.className = 'procedure-favorite';
  favorite.setAttribute('aria-pressed', String(favorites.has(procedure.title)));
  favorite.setAttribute('aria-label', favorites.has(procedure.title) ? 'Remove from favorites' : 'Add to favorites');
  favorite.textContent = favorites.has(procedure.title) ? '★' : '☆';
  favorite.addEventListener('click', () => {
    if (favorites.has(procedure.title)) {
      favorites.delete(procedure.title);
    } else {
      favorites.add(procedure.title);
    }
    saveFavorites();
    renderProcedures();
  });
  top.appendChild(favorite);
  card.appendChild(top);

  card.appendChild(textElement('h2', 'procedure-tile-title', procedure.title));
  card.appendChild(textElement('p', 'procedure-tile-summary', procedure.summary));

  const preview = document.createElement('p');
  preview.className = 'procedure-tile-preview';
  preview.textContent = procedure.steps.slice(0, 2).map((step) => step.title).join(' · ');
  card.appendChild(preview);

  const footer = document.createElement('div');
  footer.className = 'procedure-tile-footer';
  footer.append(
    textElement('span', '', procedure.audience),
    textElement('span', 'procedure-tile-separator', '·'),
    textElement('span', '', procedure.estimatedTime)
  );
  card.appendChild(footer);

  const actions = document.createElement('div');
  actions.className = 'procedure-tile-actions';
  const openButton = textElement('button', 'procedure-tile-action', 'View steps');
  openButton.type = 'button';
  openButton.addEventListener('click', () => openProcedure(procedure));

  const copyButton = textElement('button', 'procedure-tile-action procedure-tile-action--secondary', 'Copy');
  copyButton.type = 'button';
  copyButton.addEventListener('click', () => copyProcedure(procedure, copyButton));
  actions.append(openButton, copyButton);
  card.appendChild(actions);

  return card;
}

function createProcedureDetails(procedure) {
  const fragment = document.createDocumentFragment();
  const header = document.createElement('header');
  header.className = 'procedure-dialog-header';
  header.append(
    textElement('span', 'procedure-category', procedure.category),
    textElement('h2', '', procedure.title),
    textElement('p', '', procedure.summary)
  );
  fragment.appendChild(header);

  const metadata = document.createElement('div');
  metadata.className = 'procedure-meta';
  [
    ['Audience', procedure.audience],
    ['Estimated time', procedure.estimatedTime],
    ['Last reviewed', procedure.lastReviewed]
  ].forEach(([label, value]) => {
    const item = document.createElement('div');
    item.append(textElement('span', '', label), textElement('strong', '', value));
    metadata.appendChild(item);
  });
  fragment.appendChild(metadata);

  const layout = document.createElement('div');
  layout.className = 'procedure-layout';
  const sidebar = document.createElement('aside');
  sidebar.className = 'procedure-sidebar';
  sidebar.appendChild(textElement('h3', '', 'Before you start'));
  const prerequisites = document.createElement('ul');
  procedure.beforeYouStart.forEach((item) => prerequisites.appendChild(textElement('li', '', item)));
  sidebar.appendChild(prerequisites);
  if (procedure.tip) {
    const tip = document.createElement('div');
    tip.className = 'procedure-tip';
    tip.append(textElement('strong', '', 'Newbie tip'), textElement('p', '', procedure.tip));
    sidebar.appendChild(tip);
  }
  layout.appendChild(sidebar);

  const content = document.createElement('div');
  content.className = 'procedure-content';
  const steps = document.createElement('ol');
  steps.className = 'procedure-steps';
  procedure.steps.forEach((step, index) => {
    const item = document.createElement('li');
    item.appendChild(textElement('span', 'step-number', String(index + 1)));
    const stepBody = document.createElement('div');
    stepBody.className = 'step-body';
    stepBody.append(textElement('h3', '', step.title), textElement('p', '', step.description));
    if (Array.isArray(step.images)) {
      step.images.forEach((imageData) => {
        const figure = document.createElement('figure');
        figure.className = 'procedure-step-figure';

        const image = document.createElement('img');
        image.src = imageData.src;
        image.alt = imageData.alt;
        image.loading = 'lazy';
        image.decoding = 'async';
        figure.appendChild(image);

        if (imageData.caption) {
          figure.appendChild(textElement('figcaption', '', imageData.caption));
        }
        stepBody.appendChild(figure);
      });
    }
    if (step.example) {
      const example = document.createElement('div');
      example.className = 'step-example';
      example.append(
        textElement('span', '', step.exampleLabel || 'Example'),
        textElement('p', '', step.example)
      );
      stepBody.appendChild(example);
    }
    item.appendChild(stepBody);
    steps.appendChild(item);
  });
  content.appendChild(steps);

  if (procedure.checklist.length) {
    const checklist = document.createElement('section');
    checklist.className = 'procedure-checklist';
    checklist.appendChild(textElement('h3', '', procedure.checklistTitle || 'Checklist'));
    procedure.checklist.forEach((itemText) => {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      label.append(checkbox, document.createTextNode(itemText));
      checklist.appendChild(label);
    });
    content.appendChild(checklist);
  }
  layout.appendChild(content);
  fragment.appendChild(layout);

  const printButton = textElement('button', 'procedure-print', 'Print procedure');
  printButton.type = 'button';
  printButton.addEventListener('click', () => {
    document.body.classList.add('printing-procedure');
    window.print();
    document.body.classList.remove('printing-procedure');
  });
  fragment.appendChild(printButton);
  return fragment;
}

function openProcedure(procedure) {
  procedureDialogContent.replaceChildren(createProcedureDetails(procedure));
  procedureDialog.showModal();
}

async function copyProcedure(procedure, button) {
  const lines = [
    procedure.title,
    procedure.summary,
    '',
    'Before you start:',
    ...procedure.beforeYouStart.map((item) => '- ' + item),
    '',
    ...procedure.steps.map((step, index) => (index + 1) + '. ' + step.title + '\n' + step.description)
  ];

  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    button.textContent = 'Copied!';
    window.setTimeout(() => { button.textContent = 'Copy'; }, 1800);
  } catch (error) {
    console.error('Unable to copy the procedure.', error);
    button.textContent = 'Copy failed';
    window.setTimeout(() => { button.textContent = 'Copy'; }, 1800);
  }
}

function renderFilters() {
  const categories = ['All procedures', ...new Set(procedures.map((procedure) => procedure.category))];
  procedureFilters.replaceChildren();

  categories.forEach((category) => {
    const button = textElement('button', 'procedure-filter', category);
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', String(activeCategory === category));
    button.addEventListener('click', () => {
      activeCategory = category;
      renderProcedures();
    });
    procedureFilters.appendChild(button);
  });
}

function renderProcedures() {
  const visible = getVisibleProcedures();
  procedureFilterTitle.textContent = activeCategory;
  procedureCount.textContent = String(visible.length);
  procedureFilters.querySelectorAll('.procedure-filter').forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.textContent === activeCategory));
  });

  if (!visible.length) {
    procedureList.replaceChildren(textElement('p', 'procedure-empty', 'No procedures in this category yet.'));
    return;
  }

  procedureList.replaceChildren(...visible.map(createProcedureCard));
}

async function loadProcedures() {
  try {
    const response = await fetch('./procedures.json');
    if (!response.ok) throw new Error('Procedure data request failed: ' + response.status);

    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Procedure data must be a JSON array.');
    procedures = data;
    renderFilters();
    renderProcedures();
  } catch (error) {
    console.error('Unable to load procedures.', error);
    procedureCount.textContent = '!';
    procedureList.replaceChildren(textElement('p', 'procedure-error', 'Procedures could not be loaded. Please try again later.'));
  }
}

procedureSort.addEventListener('change', renderProcedures);
document.querySelectorAll('.procedure-view-switch button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.procedure-view-switch button').forEach((viewButton) => {
      const selected = viewButton === button;
      viewButton.classList.toggle('is-selected', selected);
      viewButton.setAttribute('aria-pressed', String(selected));
    });
    procedureList.classList.toggle('is-list-view', button.dataset.view === 'list');
  });
});

document.querySelector('.procedure-dialog-close').addEventListener('click', () => procedureDialog.close());
procedureDialog.addEventListener('click', (event) => {
  if (event.target === procedureDialog) procedureDialog.close();
});

loadProcedures();
