function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function appendListItems(list, items) {
  items.forEach((item) => list.appendChild(createTextElement('li', '', item)));
}

function createProcedure(procedure, index) {
  const card = document.createElement('article');
  card.className = 'procedure-card';

  const details = document.createElement('details');
  details.className = 'procedure-entry';
  if (index === 0) details.open = true;

  const summary = document.createElement('summary');
  summary.className = 'procedure-entry-summary';
  const heading = document.createElement('div');
  heading.className = 'procedure-entry-heading';
  heading.append(
    createTextElement('span', 'procedure-category', procedure.category),
    createTextElement('h3', '', procedure.title),
    createTextElement('p', '', procedure.summary)
  );
  const indicator = createTextElement('span', 'procedure-entry-indicator', 'View steps');
  summary.append(heading, indicator);
  details.appendChild(summary);

  const body = document.createElement('div');
  body.className = 'procedure-entry-body';

  const metadata = document.createElement('div');
  metadata.className = 'procedure-meta';
  [
    ['Audience', procedure.audience],
    ['Estimated time', procedure.estimatedTime],
    ['Last reviewed', procedure.lastReviewed]
  ].forEach(([label, value]) => {
    const item = document.createElement('div');
    item.append(createTextElement('span', '', label), createTextElement('strong', '', value));
    metadata.appendChild(item);
  });
  body.appendChild(metadata);

  const layout = document.createElement('div');
  layout.className = 'procedure-layout';

  const sidebar = document.createElement('aside');
  sidebar.className = 'procedure-sidebar';
  sidebar.appendChild(createTextElement('h4', '', 'Before you start'));
  const prerequisites = document.createElement('ul');
  appendListItems(prerequisites, procedure.beforeYouStart);
  sidebar.appendChild(prerequisites);
  if (procedure.tip) {
    const tip = document.createElement('div');
    tip.className = 'procedure-tip';
    tip.append(createTextElement('strong', '', 'Newbie tip'), createTextElement('p', '', procedure.tip));
    sidebar.appendChild(tip);
  }
  layout.appendChild(sidebar);

  const content = document.createElement('div');
  content.className = 'procedure-content';
  const steps = document.createElement('ol');
  steps.className = 'procedure-steps';
  procedure.steps.forEach((step, stepIndex) => {
    const item = document.createElement('li');
    item.appendChild(createTextElement('span', 'step-number', String(stepIndex + 1)));
    const stepBody = document.createElement('div');
    stepBody.className = 'step-body';
    stepBody.append(createTextElement('h4', '', step.title), createTextElement('p', '', step.description));
    if (step.example) {
      const example = document.createElement('div');
      example.className = 'step-example';
      example.append(
        createTextElement('span', '', step.exampleLabel || 'Example'),
        createTextElement('p', '', step.example)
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
    const checklistTitle = createTextElement('h4', '', procedure.checklistTitle || 'Checklist');
    checklist.appendChild(checklistTitle);
    procedure.checklist.forEach((labelText) => {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      label.append(checkbox, document.createTextNode(labelText));
      checklist.appendChild(label);
    });
    content.appendChild(checklist);
  }

  layout.appendChild(content);
  body.appendChild(layout);
  details.appendChild(body);
  card.appendChild(details);
  return card;
}

async function loadProcedures() {
  const list = document.getElementById('procedures-list');
  if (!list) return;

  try {
    const response = await fetch('./procedures.json');
    if (!response.ok) throw new Error('Procedure data request failed: ' + response.status);

    const procedures = await response.json();
    if (!Array.isArray(procedures) || procedures.length === 0) {
      list.replaceChildren(createTextElement('p', 'procedure-loading', 'No procedures have been added yet.'));
      return;
    }

    list.replaceChildren(...procedures.map(createProcedure));
  } catch (error) {
    console.error('Unable to load procedures.', error);
    list.replaceChildren(createTextElement('p', 'procedure-error', 'Procedures could not be loaded. Please try again later.'));
  }
}

loadProcedures();

document.getElementById('procedure-print')?.addEventListener('click', () => window.print());
