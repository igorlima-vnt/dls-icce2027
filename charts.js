// Charts of the companion page. All numbers come from the paper (icce_paper_revisao.tex) and from
// results/E18_ablation.csv, results/E30_heuristic_labels.csv and results/E26_E23_unseen.csv.
const C = { dls: '#2e6db4', dlsLight: '#8fb3dc', dep: '#d17a22', cls: '#8c929b', ink: '#1f2430', ink2: '#5b6270', grid: '#eceef2' };
const NS = 'http://www.w3.org/2000/svg';
const tip = document.getElementById('tip');

function el(name, attrs, parent, text) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
function showTip(ev, html) { tip.innerHTML = html; tip.hidden = false; moveTip(ev); }
function moveTip(ev) { tip.style.left = (ev.clientX + 14) + 'px'; tip.style.top = (ev.clientY + 14) + 'px'; }
function hideTip() { tip.hidden = true; }
// authorship credit drawn inside every chart, so any capture of a chart carries it
const CREDIT = '\u00a9 Lima et al., IEEE ICCE 2027';
function credit(svg, W, H) {
  el('text', { x: W - 2, y: H - 3, 'text-anchor': 'end', class: 'credit' }, svg, CREDIT);
}
const f4 = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(4);
const s4 = v => (v > 0 ? '+' : '') + f4(v);

// horizontal bars from zero, optional 95% interval, value label at the end
function hbar(host, rows, o) {
  host.innerHTML = '';
  const W = 520, lab = o.labelWidth || 170, right = 70, rowH = o.rowH || 30, top = 6;
  const gapAfter = o.gapAfter ?? -1;
  const H = top + rows.length * rowH + (gapAfter >= 0 ? 14 : 0) + 52;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, host);
  const x0 = lab + 8, x1 = W - right;
  const sx = v => x0 + (v - o.min) / (o.max - o.min) * (x1 - x0);
  const g = el('g', { class: 'grid' }, svg);
  const ax = el('g', { class: 'axis' }, svg);
  const yEnd = top + rows.length * rowH + (gapAfter >= 0 ? 14 : 0);
  o.ticks.forEach(t => {
    el('line', { x1: sx(t), x2: sx(t), y1: top, y2: yEnd }, g);
    el('text', { x: sx(t), y: yEnd + 18, 'text-anchor': 'middle' }, ax, o.tickFmt ? o.tickFmt(t) : t);
  });
  if (o.xlabel) el('text', { x: (x0 + x1) / 2, y: yEnd + 33, 'text-anchor': 'middle' }, ax, o.xlabel);
  rows.forEach((r, i) => {
    const y = top + i * rowH + (gapAfter >= 0 && i > gapAfter ? 14 : 0);
    const cy = y + rowH / 2;
    el('text', { x: lab, y: cy + 4, 'text-anchor': 'end', 'font-weight': r.bold ? 700 : 400, fill: r.labelColor || C.ink }, svg, r.label);
    const a = sx(Math.min(0, r.value)), b = sx(Math.max(0, r.value));
    el('rect', { class: 'mark', x: a, y: cy - rowH * 0.3, width: Math.max(b - a, 1.5), height: rowH * 0.6, rx: 3, fill: r.color }, svg);
    let end = Math.max(b, a);
    if (r.lo !== undefined) {
      el('line', { x1: sx(r.lo), x2: sx(r.hi), y1: cy, y2: cy, stroke: C.ink, 'stroke-width': 1.6 }, svg);
      [r.lo, r.hi].forEach(v => el('line', { x1: sx(v), x2: sx(v), y1: cy - 5, y2: cy + 5, stroke: C.ink, 'stroke-width': 1.6 }, svg));
      end = Math.max(end, sx(r.hi));
    }
    const vx = r.value < 0 && r.lo === undefined ? sx(0) + 6 : end + 6;
    el('text', { x: vx, y: cy + 4, 'font-weight': r.bold ? 700 : 400 }, svg, o.valFmt ? o.valFmt(r.value) : f4(r.value));
    const hit = el('rect', { class: 'hit', x: 0, y, width: W, height: rowH }, svg);
    const html = `<b>${r.label}</b><br>${o.valName || 'value'}: ${o.valFmt ? o.valFmt(r.value) : f4(r.value)}` +
      (r.lo !== undefined ? `<br>95% interval: ${f4(r.lo)} to ${f4(r.hi)}` : '');
    hit.addEventListener('mouseenter', ev => showTip(ev, html));
    hit.addEventListener('mousemove', moveTip);
    hit.addEventListener('mouseleave', hideTip);
  });
  if (o.min < 0) el('line', { x1: sx(0), x2: sx(0), y1: top - 2, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, svg);
  credit(svg, W, H);
}

// ---------- 14 feature weights ----------
const weights = [
  ['count', 0.33, 'Frequency and rarity'], ['share', 0.15, 'Frequency and rarity'], ['rarity', 0.55, 'Frequency and rarity'],
  ['absent from corpus', -0.05, 'Frequency and rarity'], ['first position', -0.13, 'Position and extent'],
  ['spread', 0.07, 'Position and extent'], ['length', 0.05, 'Position and extent'],
  ['noun ending (-ção)', 0.18, 'Morphology'], ['verb ending (-ando)', -0.52, 'Morphology'], ['ending -mente', -0.42, 'Morphology'],
  ['after preposition', 0.29, 'Local context'], ['repeated bigram', 0.07, 'Local context'],
  ['share of last 8 windows', 0.10, 'Session'], ['seen before', 0.10, 'Session'],
];
hbar(document.getElementById('chart-weights'),
  weights.map(([l, v, g]) => ({ label: l, value: v, color: C.dls, bold: Math.abs(v) >= 0.4, group: g })),
  { min: -0.6, max: 0.6, ticks: [-0.6, -0.3, 0, 0.3, 0.6], tickFmt: t => t.toFixed(1), rowH: 26,
    valFmt: v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2), valName: 'weight', xlabel: 'weight of the standardized feature' });

// ---------- P@5 of the 10 methods (Table II of the paper) ----------
// [method, CORAA exact, stem, sem, TV News exact, stem, sem]
const methods = [
  ['DLS', .4813, .5390, .5177, .8145, .8327, .8236],
  ['deployed rule', .4239, .4911, .4598, .7673, .7945, .7800],
  ['TextRank', .3897, .4504, .4215, .7164, .7436, .7236],
  ['term frequency', .3842, .4454, .4167, .7055, .7273, .7127],
  ['SingleRank', .3842, .4430, .4143, .7055, .7345, .7145],
  ['YAKE', .3834, .4428, .4141, .7836, .8018, .7945],
  ['KP-Miner', .3640, .4274, .3968, .6764, .6927, .6800],
  ['TopicRank', .3504, .4068, .3804, .6055, .6309, .6182],
  ['PositionRank', .3210, .3712, .3466, .7764, .7873, .7800],
  ['RAKE', .1444, .1813, .1671, .4018, .4145, .4164],
];
const oracle = ['extractive oracle', .9601, .9913, .9815, .9945, .9945, .9945];
const colorOf = m => m === 'DLS' ? C.dls : m === 'deployed rule' ? C.dep : C.cls;
function drawMethods(k) {
  [['chart-coraa', 1], ['chart-news', 4]].forEach(([id, base]) => {
    hbar(document.getElementById(id),
      methods.map(r => ({ label: r[0], value: r[base + k], color: colorOf(r[0]), bold: r[0] === 'DLS',
        labelColor: r[0] === 'DLS' ? C.dls : r[0] === 'deployed rule' ? C.dep : C.ink })),
      { min: 0, max: 1, ticks: [0, .2, .4, .6, .8, 1], tickFmt: t => t.toFixed(1), labelWidth: 120, rowH: 26, valName: 'P@5', xlabel: 'P@5' });
  });
}
drawMethods(0);
document.querySelectorAll('.toggle button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.toggle button').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
  drawMethods(+b.dataset.m);
}));

// full table
(function () {
  const t = document.getElementById('table-methods');
  t.innerHTML = '<thead><tr><th rowspan="2">Method</th><th colspan="3">CORAA</th><th colspan="3">TV News</th></tr>' +
    '<tr><th>Exact</th><th>Stem</th><th>Sem.</th><th>Exact</th><th>Stem</th><th>Sem.</th></tr></thead>';
  const tb = el('tbody', {}, null); t.appendChild(tb);
  [...methods, oracle].forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r[0]}</td>` + r.slice(1).map(v => `<td class="${i === 0 ? 'best' : ''}">${v.toFixed(4)}</td>`).join('');
    tb.appendChild(tr);
  });
})();

// ---------- gain of the DLS over the deployed rule ----------
hbar(document.getElementById('chart-gain'), [
  { label: 'CORAA, exact', value: .0574, lo: .0502, hi: .0645, color: C.dls, bold: true },
  { label: 'CORAA, stem', value: .0479, lo: .0407, hi: .0553, color: C.dlsLight },
  { label: 'CORAA, semantic', value: .0578, lo: .0507, hi: .0651, color: C.dlsLight },
  { label: 'TV News, exact', value: .0473, lo: .0182, hi: .0782, color: C.dls, bold: true },
  { label: 'TV News, stem', value: .0382, lo: .0091, hi: .0673, color: C.dlsLight },
  { label: 'TV News, semantic', value: .0436, lo: .0127, hi: .0745, color: C.dlsLight },
], { min: 0, max: .1, ticks: [0, .02, .04, .06, .08, .1], tickFmt: t => t.toFixed(2), gapAfter: 2, labelWidth: 150,
  valFmt: s4, valName: 'gain', xlabel: 'paired P@5 gain over the deployed rule' });

// ---------- ablation (E18, E30) ----------
hbar(document.getElementById('chart-ablation'), [
  { label: 'DLS, all five groups (14)', value: .0574, lo: .0502, hi: .0645, color: C.dls, bold: true },
  { label: 'without position (11)', value: .0551, lo: .0481, hi: .0620, color: C.dlsLight },
  { label: 'without session (12)', value: .0491, lo: .0424, hi: .0558, color: C.dlsLight },
  { label: 'without context (12)', value: .0454, lo: .0386, hi: .0520, color: C.dlsLight },
  { label: 'without morphology (11)', value: .0403, lo: .0338, hi: .0468, color: C.dlsLight, bold: true },
  { label: 'frequency, rarity, morphology (7)', value: .0324, lo: .0269, hi: .0379, color: C.dlsLight },
  { label: 'frequency and rarity only (4)', value: .0045, lo: .0015, hi: .0078, color: C.dlsLight },
  { label: 'same 14 features, heuristic labels', value: -.0028, lo: -.0054, hi: -.0003, color: C.cls, bold: true },
], { min: -.01, max: .07, ticks: [0, .02, .04, .06], tickFmt: t => t.toFixed(2), gapAfter: 6, labelWidth: 220,
  valFmt: s4, valName: 'gain', xlabel: 'P@5 gain over the deployed rule, CORAA' });

// ---------- speech recognition (E26) ----------
(function () {
  const host = document.getElementById('chart-asr');
  const W = 520, H = 318, L = 46, R = 16, T = 14, B = 70;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, host);
  const sx = v => L + (v + .03) / (.62 + .03) * (W - L - R), sy = v => T + (1.05 - v) / (1.05 - .15) * (H - T - B);
  const pts = [['human', 0], ['small', .3566], ['base', .4691], ['tiny', .5708]];
  const series = [
    ['extractive oracle', C.cls, [.9751, .8485, .7550, .6781], '6 4'],
    ['DLS', C.dls, [.5112, .3692, .3183, .2485], ''],
    ['deployed rule', C.dep, [.4249, .3231, .2734, .2320], ''],
  ];
  const g = el('g', { class: 'grid' }, svg), ax = el('g', { class: 'axis' }, svg);
  [.2, .4, .6, .8, 1].forEach(v => { el('line', { x1: L, x2: W - R, y1: sy(v), y2: sy(v) }, g); el('text', { x: L - 8, y: sy(v) + 4, 'text-anchor': 'end' }, ax, v.toFixed(1)); });
  pts.forEach(([n, w]) => {
    el('text', { x: sx(w), y: H - B + 18, 'text-anchor': 'middle' }, ax, n);
    el('text', { x: sx(w), y: H - B + 33, 'text-anchor': 'middle' }, ax, w.toFixed(2));
  });
  el('text', { x: (L + W - R) / 2, y: H - B + 50, 'text-anchor': 'middle' }, ax, 'transcript source and word error rate');
  el('text', { x: 12, y: sy(.6), 'text-anchor': 'middle', transform: `rotate(-90 12 ${sy(.6)})` }, ax, 'P@5');
  series.forEach(([name, col, ys, dash]) => {
    el('polyline', { points: pts.map(([, w], i) => `${sx(w)},${sy(ys[i])}`).join(' '), fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-dasharray': dash }, svg);
    pts.forEach(([n, w], i) => {
      el('circle', { cx: sx(w), cy: sy(ys[i]), r: 5, fill: col, stroke: '#fff', 'stroke-width': 2 }, svg);
      const hit = el('circle', { class: 'hit', cx: sx(w), cy: sy(ys[i]), r: 12 }, svg);
      hit.addEventListener('mouseenter', ev => showTip(ev, `<b>${name}</b>, ${n} transcripts<br>P@5: ${ys[i].toFixed(4)}<br>word error rate: ${w.toFixed(2)}`));
      hit.addEventListener('mousemove', moveTip); hit.addEventListener('mouseleave', hideTip);
    });
    el('text', { x: sx(0) + 10, y: sy(ys[0]) + (name === 'deployed rule' ? 18 : -9), fill: col, 'font-weight': name === 'DLS' ? 700 : 400 }, svg, name);
  });
  credit(svg, W, H);
})();
hbar(document.getElementById('chart-asr-gain'), [
  { label: 'human transcripts', value: .0864, lo: .0620, hi: .1167, color: C.dls },
  { label: 'Whisper small', value: .0462, lo: .0114, hi: .0839, color: C.dlsLight },
  { label: 'Whisper base', value: .0450, lo: .0219, hi: .0716, color: C.dlsLight },
  { label: 'Whisper tiny', value: .0166, lo: -.0049, hi: .0467, color: C.dlsLight, bold: true },
], { min: -.02, max: .14, ticks: [0, .04, .08, .12], tickFmt: t => t.toFixed(2), labelWidth: 140, rowH: 40,
  valFmt: s4, valName: 'gain', xlabel: 'P@5 gain over the deployed rule' });
