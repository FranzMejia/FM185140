/* =========================================================
   Register Heatmap — department legend for register numbers
   Edit the data below to add or change registers.
   A register written as { n: 65, tbc: true } shows as dashed
   (to be confirmed / varies by store).
   ========================================================= */

(function () {
  // Department colours: hue + saturation (lightness is set per theme in CSS)
  const DEPTS = {
    FE:   { name: 'Front End',              h: 212, s: 75 },
    MEMB: { name: 'Membership',             h: 44,  s: 90 },
    RX:   { name: 'Pharmacy',               h: 145, s: 60 },
    RAP:  { name: 'RAP Station',            h: 240, s: 60 },
    COS:  { name: 'Cosmetics',              h: 325, s: 70 },
    JWL:  { name: 'Jewelry',                h: 295, s: 55 },
    MC:   { name: 'Money Center',           h: 100, s: 55 },
    EL:   { name: 'Electronics',            h: 190, s: 80 },
    GDC:  { name: 'Garden Center',          h: 70,  s: 70 },
    SG:   { name: 'Sporting Goods',         h: 24,  s: 85 },
    LIQ:  { name: 'Liquor Store',           h: 345, s: 55 },
    FUEL: { name: 'Fuel Station',           h: 44,  s: 90 },
    TLE:  { name: 'Tire & Lube Express',    h: 215, s: 14 },
    SD:   { name: 'Service Desk',           h: 6,   s: 70 },
    VC:   { name: 'Vision Center',          h: 268, s: 50 },
    LAY:  { name: 'Layaway Register',       h: 172, s: 60 },
    CAFE: { name: 'Café',                   h: 24,  s: 50 },
    SCO:  { name: "Sam's SCO",              h: 190, s: 80 }
  };

  function range(from, to) {
    const out = [];
    for (let i = from; i <= to; i++) out.push(i);
    return out;
  }

  const STORES = {
    walmart: {
      name: 'Walmart',
      groups: [
        { code: 'FE',   regs: range(1, 30) },
        { code: 'RX',   regs: [...range(40, 42), ...range(79, 82)] },
        { code: 'RAP',  regs: [52, 53, 55] },
        { code: 'COS',  regs: [58] },
        { code: 'JWL',  regs: [59] },
        { code: 'MC',   regs: [...range(60, 64), { n: 65, tbc: true }], note: '65 on some stores' },
        { code: 'EL',   regs: [67, 68, 70] },
        { code: 'GDC',  regs: range(71, 75) },
        { code: 'SG',   regs: range(77, 78) },
        { code: 'LIQ',  regs: range(83, 86).map((n) => ({ n, tbc: true })), note: 'TBC' },
        { code: 'FUEL', regs: range(88, 89).map((n) => ({ n, tbc: true })), note: 'TBC' },
        { code: 'TLE',  regs: [90, 95] },
        { code: 'SD',   regs: [{ n: 91, tbc: true }, ...range(92, 94)], note: '91 could be TBC' },
        { code: 'SD',   label: 'Service Desk (Layaway)', regs: range(96, 97) },
        { code: 'VC',   regs: [98] }
      ]
    },
    sams: {
      name: "Sam's Club",
      groups: [
        { code: 'FE',   regs: range(1, 15) },
        { code: 'MEMB', regs: [36, 38, 46] },
        { code: 'TLE',  regs: [42] },
        { code: 'JWL',  regs: [59] },
        { code: 'VC',   regs: [77] },
        { code: 'RX',   regs: range(78, 82) },
        { code: 'CAFE', regs: range(84, 85) },
        { code: 'SCO',  regs: [...range(90, 96), ...range(97, 99).map((n) => ({ n, tbc: true }))], note: '97–99 TBC' }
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

  const norm = (r) => (typeof r === 'number' ? { n: r, tbc: false } : { n: r.n, tbc: !!r.tbc });
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function paint(node, code) {
    const d = DEPTS[code];
    node.style.setProperty('--h', d.h);
    node.style.setProperty('--s', d.s + '%');
  }

  function find(storeKey, n) {
    for (const g of STORES[storeKey].groups) {
      const hit = g.regs.map(norm).find((r) => r.n === n);
      if (hit) return { group: g, reg: hit };
    }
    return null;
  }

  function renderLegend(store) {
    legend.replaceChildren();
    legend.appendChild(el('span', 'rg-legend-title', 'Legend:'));
    const seen = new Set();
    store.groups.forEach((g) => {
      if (seen.has(g.code)) return;
      seen.add(g.code);
      const item = el('button', 'rg-legend-item');
      item.type = 'button';
      item.dataset.code = g.code;
      item.setAttribute('aria-pressed', 'false');
      item.title = 'Highlight ' + DEPTS[g.code].name;
      paint(item, g.code);
      item.appendChild(el('span', 'rg-swatch'));
      item.appendChild(el('span', 'rg-legend-code', g.code));
      item.appendChild(el('span', 'rg-legend-name', DEPTS[g.code].name));
      legend.appendChild(item);
    });
    const tbc = el('span', 'rg-legend-item rg-legend-item--tbc');
    tbc.appendChild(el('span', 'rg-swatch rg-swatch--tbc'));
    tbc.appendChild(el('span', 'rg-legend-name', 'TBC / varies'));
    legend.appendChild(tbc);
  }

  function renderGroups(store) {
    body.replaceChildren();
    store.groups.forEach((g) => {
      const regs = g.regs.map(norm);
      const d = DEPTS[g.code];
      const group = el('div', 'rg-group');
      group.dataset.code = g.code;
      paint(group, g.code);

      const head = el('div', 'rg-group-head');
      head.appendChild(el('span', 'rg-chip', g.code));
      head.appendChild(el('span', 'rg-group-name', g.label || d.name));
      const meta = [plural(regs.length, 'register')];
      if (g.note) meta.push(g.note);
      head.appendChild(el('span', 'rg-group-meta', meta.join(' · ')));
      group.appendChild(head);

      const tiles = el('div', 'rg-tiles');
      regs.forEach((r) => {
        const t = el('span', 'rg-tile' + (r.tbc ? ' is-tbc' : ''), String(r.n));
        t.dataset.reg = r.n;
        t.title = 'Register ' + r.n + ' — ' + (g.label || d.name) + (r.tbc ? ' (TBC)' : '');
        tiles.appendChild(t);
      });
      group.appendChild(tiles);
      body.appendChild(group);
    });

    const total = store.groups.reduce((sum, g) => sum + g.regs.length, 0);
    body.setAttribute('aria-label', store.name + ' registers, ' + total + ' total');
  }

  function applyFocus() {
    body.classList.toggle('has-focus', !!focusCode);
    body.querySelectorAll('.rg-group').forEach((g) => g.classList.toggle('is-focus', g.dataset.code === focusCode));
    legend.querySelectorAll('.rg-legend-item[data-code]').forEach((i) => {
      const on = i.dataset.code === focusCode;
      i.classList.toggle('is-active', on);
      i.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function runLookup() {
    const raw = lookup.value.replace(/\D/g, '');
    if (raw !== lookup.value) lookup.value = raw;
    body.querySelectorAll('.rg-tile.is-match').forEach((t) => t.classList.remove('is-match'));
    body.classList.remove('has-match');
    result.replaceChildren();
    result.classList.remove('is-miss');
    if (!raw) return;

    const n = parseInt(raw, 10);
    const hit = find(current, n);
    const otherKey = current === 'walmart' ? 'sams' : 'walmart';
    const other = find(otherKey, n);

    if (hit) {
      body.classList.add('has-match');
      const tile = body.querySelector('.rg-tile[data-reg="' + n + '"]');
      if (tile) tile.classList.add('is-match');
      const chip = el('span', 'rg-chip', hit.group.code);
      paint(chip, hit.group.code);
      result.append('Register ' + n + ' is ', chip, ' ' + (hit.group.label || DEPTS[hit.group.code].name) + (hit.reg.tbc ? ' (TBC)' : ''));
    } else {
      result.classList.add('is-miss');
      result.append('Register ' + n + ' is not on the ' + STORES[current].name + ' list');
    }
    if (other) {
      result.append(el('span', 'rg-lookup-other', STORES[otherKey].name + ': ' + other.group.code + ' · ' + (other.group.label || DEPTS[other.group.code].name)));
    }
  }

  function select(key, updateHash) {
    if (!STORES[key]) key = 'walmart';
    current = key;
    focusCode = null;
    tabs.forEach((t) => {
      const on = t.dataset.store === key;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    body.setAttribute('aria-labelledby', 'rg-tab-' + key);
    renderLegend(STORES[key]);
    renderGroups(STORES[key]);
    applyFocus();
    if (lookup) runLookup();
    if (updateHash) history.replaceState(null, '', '#' + key);
  }

  legend.addEventListener('click', (e) => {
    const item = e.target.closest('.rg-legend-item[data-code]');
    if (!item) return;
    focusCode = focusCode === item.dataset.code ? null : item.dataset.code;
    applyFocus();
  });

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.dataset.store, true));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      select(next.dataset.store, true);
    });
  });

  if (lookup) {
    lookup.addEventListener('input', runLookup);
    lookup.addEventListener('keydown', (e) => { if (e.key === 'Escape') { lookup.value = ''; runLookup(); } });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== lookup) { e.preventDefault(); lookup.focus(); }
    });
  }

  select(location.hash.slice(1), false);
})();
