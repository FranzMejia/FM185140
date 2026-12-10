/* Register Heatmap — department legend for register numbers */
(function () {
  'use strict';

  const DEPTS = {
    FE: { name: 'Front End', h: 212, s: 75 },
    MEMB: { name: 'Membership', h: 44, s: 90 },
    RX: { name: 'Pharmacy', h: 145, s: 60 },
    RAP: { name: 'RAP Station', h: 240, s: 60 },
    COS: { name: 'Cosmetics', h: 325, s: 70 },
    JWL: { name: 'Jewelry', h: 295, s: 55 },
    MC: { name: 'Money Center', h: 100, s: 55 },
    EL: { name: 'Electronics', h: 190, s: 80 },
    GDC: { name: 'Garden Center', h: 70, s: 70 },
    SG: { name: 'Sporting Goods', h: 24, s: 85 },
    LIQ: { name: 'Liquor Store', h: 345, s: 55 },
    FUEL: { name: 'Fuel Station', h: 44, s: 90 },
    TLE: { name: 'Tire & Lube Express', h: 215, s: 14 },
    SD: { name: 'Service Desk', h: 6, s: 70 },
    VC: { name: 'Vision Center', h: 268, s: 50 },
    LAY: { name: 'Layaway Register', h: 172, s: 60 },
    CAFE: { name: 'Café', h: 24, s: 50 },
    SCO: { name: "Sam's SCO", h: 190, s: 80 }
  };

  function range(from, to) {
    const values = [];
    for (let number = from; number <= to; number++) values.push(number);
    return values;
  }

  const STORES = {
    walmart: {
      name: 'Walmart',
      groups: [
        { code: 'FE', regs: range(1, 30) },
        { code: 'RX', regs: [...range(40, 42), { n: 69, tbc: true }, ...range(79, 82)] },
        { code: 'RAP', regs: [{ n: 52, tbc: true }, { n: 53, tbc: true }, { n: 55, tbc: true }] },
        { code: 'COS', regs: [58] },
        { code: 'JWL', regs: [59] },
        { code: 'MC', regs: [...range(60, 64), { n: 65, tbc: true }], note: '65 on some stores' },
        { code: 'EL', regs: [67, 68, 70] },
        { code: 'GDC', regs: range(71, 75) },
        { code: 'SG', regs: range(77, 78) },
        { code: 'LIQ', regs: range(83, 86).map((number) => ({ n: number, tbc: true })), note: 'TBC' },
        { code: 'FUEL', regs: range(88, 89) },
        { code: 'TLE', regs: [90, 95] },
        { code: 'SD', regs: [91, ...range(92, 94), { n: 96, tbc: true }, { n: 97, tbc: true }] },
        { code: 'VC', regs: [98] }
      ]
    },
    sams: {
      name: "Sam's Club",
      groups: [
        { code: 'FE', regs: range(1, 15) },
        { code: 'MEMB', regs: [36, 38, 46] },
        { code: 'TLE', regs: [42] },
        { code: 'JWL', regs: [59] },
        { code: 'VC', regs: [77] },
        { code: 'RX', regs: range(78, 82) },
        { code: 'CAFE', regs: range(84, 85) },
        { code: 'SCO', regs: [...range(90, 96), ...range(97, 99).map((number) => ({ n: number, tbc: true }))], note: '97–99 TBC' }
      ]
    }
  };

  const body = document.getElementById('rg-body');
  const legend = document.getElementById('rg-legend');
  const tabs = Array.from(document.querySelectorAll('.rg-tab'));
  const lookup = document.getElementById('rg-lookup-input');
  const result = document.getElementById('rg-lookup-result');
  if (!body || !legend) return;

  let current = 'walmart';
  let focusCode = null;

  function normalizeRegister(register) {
    return typeof register === 'number'
      ? { n: register, tbc: false }
      : { n: register.n, tbc: Boolean(register.tbc) };
  }

  function plural(number, word) {
    return number + ' ' + word + (number === 1 ? '' : 's');
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function paint(element, code) {
    const department = DEPTS[code];
    if (!department) return;
    element.style.setProperty('--h', department.h);
    element.style.setProperty('--s', department.s + '%');
  }

  const registerIndex = {};
  Object.entries(STORES).forEach(([storeKey, store]) => {
    const index = new Map();
    store.groups.forEach((group) => {
      group.regs.map(normalizeRegister).forEach((register) => {
        index.set(register.n, { group, register });
      });
    });
    registerIndex[storeKey] = index;
  });

  function find(storeKey, number) {
    return registerIndex[storeKey]?.get(number) || null;
  }

  function renderLegend(store) {
    const fragment = document.createDocumentFragment();
    fragment.appendChild(createElement('span', 'rg-legend-title', 'Legend:'));

    const seen = new Set();
    store.groups.forEach((group) => {
      if (seen.has(group.code)) return;
      seen.add(group.code);

      const department = DEPTS[group.code];
      if (!department) return;

      const item = createElement('button', 'rg-legend-item');
      item.type = 'button';
      item.dataset.code = group.code;
      item.setAttribute('aria-pressed', 'false');
      item.title = 'Highlight ' + department.name;
      paint(item, group.code);
      item.appendChild(createElement('span', 'rg-swatch'));
      item.appendChild(createElement('span', 'rg-legend-code', group.code));
      item.appendChild(createElement('span', 'rg-legend-name', department.name));
      fragment.appendChild(item);
    });

    const tbc = createElement('span', 'rg-legend-item rg-legend-item--tbc');
    tbc.appendChild(createElement('span', 'rg-swatch rg-swatch--tbc'));
    tbc.appendChild(createElement('span', 'rg-legend-name', 'TBC / varies'));
    fragment.appendChild(tbc);

    legend.replaceChildren(fragment);
  }

  function renderGroups(store) {
    const fragment = document.createDocumentFragment();

    store.groups.forEach((group) => {
      const registers = group.regs.map(normalizeRegister);
      const department = DEPTS[group.code];
      if (!department) return;

      const groupElement = createElement('div', 'rg-group');
      groupElement.dataset.code = group.code;
      paint(groupElement, group.code);

      const heading = createElement('div', 'rg-group-head');
      heading.appendChild(createElement('span', 'rg-chip', group.code));
      heading.appendChild(createElement('span', 'rg-group-name', group.label || department.name));

      const metadata = [plural(registers.length, 'register')];
      if (group.note) metadata.push(group.note);
      heading.appendChild(createElement('span', 'rg-group-meta', metadata.join(' · ')));
      groupElement.appendChild(heading);

      const tiles = createElement('div', 'rg-tiles');
      registers.forEach((register) => {
        const tile = createElement(
          'span',
          'rg-tile' + (register.tbc ? ' is-tbc' : ''),
          String(register.n)
        );
        tile.dataset.reg = String(register.n);
        tile.title = 'Register ' + register.n + ' — ' + (group.label || department.name) + (register.tbc ? ' (TBC)' : '');
        tiles.appendChild(tile);
      });

      groupElement.appendChild(tiles);
      fragment.appendChild(groupElement);
    });

    body.replaceChildren(fragment);
    const total = store.groups.reduce((sum, group) => sum + group.regs.length, 0);
    body.setAttribute('aria-label', store.name + ' registers, ' + total + ' total');
  }

  function applyFocus() {
    body.classList.toggle('has-focus', Boolean(focusCode));
    body.querySelectorAll('.rg-group').forEach((group) => {
      group.classList.toggle('is-focus', group.dataset.code === focusCode);
    });

    legend.querySelectorAll('.rg-legend-item[data-code]').forEach((item) => {
      const active = item.dataset.code === focusCode;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function runLookup() {
    if (!lookup || !result) return;

    const digitsOnly = lookup.value.replace(/\D/g, '');
    if (digitsOnly !== lookup.value) lookup.value = digitsOnly;

    body.querySelectorAll('.rg-tile.is-match').forEach((tile) => tile.classList.remove('is-match'));
    body.classList.remove('has-match');
    result.replaceChildren();
    result.classList.remove('is-miss');

    if (!digitsOnly) return;

    const number = Number.parseInt(digitsOnly, 10);
    const hit = find(current, number);
    const otherKey = current === 'walmart' ? 'sams' : 'walmart';
    const other = find(otherKey, number);

    if (hit) {
      body.classList.add('has-match');
      const tile = body.querySelector('.rg-tile[data-reg="' + number + '"]');
      if (tile) tile.classList.add('is-match');

      const chip = createElement('span', 'rg-chip', hit.group.code);
      paint(chip, hit.group.code);
      result.append(
        'Register ' + number + ' is ',
        chip,
        ' ' + (hit.group.label || DEPTS[hit.group.code].name) + (hit.register.tbc ? ' (TBC)' : '')
      );
    } else {
      result.classList.add('is-miss');
      result.append('Register ' + number + ' is not on the ' + STORES[current].name + ' list');
    }

    if (other) {
      result.append(createElement(
        'span',
        'rg-lookup-other',
        STORES[otherKey].name + ': ' + other.group.code + ' · ' + (other.group.label || DEPTS[other.group.code].name)
      ));
    }
  }

  function selectStore(key, updateHash) {
    if (!STORES[key]) key = 'walmart';
    current = key;
    focusCode = null;

    tabs.forEach((tab) => {
      const active = tab.dataset.store === key;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });

    body.setAttribute('aria-labelledby', 'rg-tab-' + key);
    renderLegend(STORES[key]);
    renderGroups(STORES[key]);
    applyFocus();
    runLookup();

    if (updateHash) {
      try {
        window.history.replaceState(null, '', '#' + key);
      } catch (error) {
        // Hash navigation is optional in restricted environments.
      }
    }
  }

  legend.addEventListener('click', (event) => {
    const item = event.target.closest('.rg-legend-item[data-code]');
    if (!item) return;
    focusCode = focusCode === item.dataset.code ? null : item.dataset.code;
    applyFocus();
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectStore(tab.dataset.store, true));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : tabs.length - 1;
      const next = tabs[(index + offset) % tabs.length];
      next.focus();
      selectStore(next.dataset.store, true);
    });
  });

  if (lookup) {
    lookup.addEventListener('input', runLookup);
    lookup.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        lookup.value = '';
        runLookup();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === '/' && document.activeElement !== lookup) {
        event.preventDefault();
        lookup.focus();
      }
    });
  }

  selectStore(window.location.hash.slice(1), false);
})();
