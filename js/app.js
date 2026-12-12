import { SAMPLE_LIST, SAMPLES } from './samples.js';
import { cloneState, createEmptyState, normalizeState, validateState } from './state.js';
import { buildChartContent, buildStandaloneSvg, escapeAttr, escapeHtml, formatNumber, themeOf, THEMES } from './render.js';
import {
  buildShareURL, copyText, downloadCSV, downloadJSON, downloadPNG, downloadSVG,
  parseTable, readFileText, readShareHash
} from './io.js';

const STORAGE_KEY = 'sankey-studio:state:v1';

const $ = function (sel, root) { return (root || document).querySelector(sel); };
const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

const els = {};
let state = createEmptyState();
let undoStack = [];
let histIndex = -1;
let zoomBehavior = null;
let zoomTransform = null;
let chartInfo = null;
let dragging = null;
let hoverKey = '';
let saveTimer = null;
let toastTimer = null;

init();

function init() {
  cacheElements();
  state = initialState();
  undoStack = [cloneState(state)];
  histIndex = 0;
  buildThemeSelect();
  buildSampleMenu();
  setupZoom();
  bindEvents();
  renderAll();
  fitView();
}

function cacheElements() {
  const ids = [
    'canvas', 'viewport', 'canvas-wrap', 'tooltip', 'status-text', 'status-meta',
    'nodes-body', 'links-body', 'chart-title', 'chart-subtitle', 'link-src', 'link-dst',
    'link-value', 'data-text', 'data-format', 'toast', 'file-json', 'file-csv',
    'canvas-banner', 'empty-state', 'st-theme', 'st-align', 'st-curve', 'st-label-mode',
    'st-label-style', 'st-color-mode', 'st-show-sub',
    'st-node-width', 'st-node-width-val', 'st-node-padding', 'st-node-padding-val',
    'st-link-opacity', 'st-link-opacity-val', 'st-font-size', 'st-font-size-val',
    'st-gradient', 'st-manual-order', 'st-bg', 'st-canvas', 'stage-canvas-size'
  ];
  ids.forEach(function (id) { els[id] = document.getElementById(id); });
  els.undo = document.querySelector('[data-action="undo"]');
  els.redo = document.querySelector('[data-action="redo"]');
}

function initialState() {
  const shared = readShareHash(location.hash);
  if (shared) {
    setTimeout(function () { toast('已从分享链接载入数据'); }, 400);
    return normalizeState(shared);
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.nodes)) return normalizeState(parsed);
    }
  } catch (err) {}
  return normalizeState(SAMPLES.park);
}

function buildThemeSelect() {
  els['st-theme'].innerHTML = Object.keys(THEMES).map(function (key) {
    return '<option value="' + key + '">' + escapeHtml(THEMES[key].label) + '</option>';
  }).join('');
}

function buildSampleMenu() {
  const list = document.querySelector('[data-menu="samples"] .menu-list');
  list.innerHTML = SAMPLE_LIST.map(function (s) {
    return '<button data-action="load-sample" data-sample="' + escapeAttr(s.key) + '">' +
      escapeHtml(s.name) + '<small>' + escapeHtml(s.desc) + '</small></button>';
  }).join('');
}

/* ---------------- history ---------------- */

function pushHistory() {
  undoStack = undoStack.slice(0, histIndex + 1);
  undoStack.push(cloneState(state));
  if (undoStack.length > 80) undoStack.shift();
  histIndex = undoStack.length - 1;
  updateHistoryButtons();
  saveSoon();
}

function commit(mutator) {
  const next = cloneState(state);
  mutator(next);
  state = next;
  pushHistory();
  renderAll();
}

function replaceState(next) {
  state = next;
  pushHistory();
  renderAll();
}

function undo() {
  if (histIndex <= 0) return;
  histIndex--;
  state = cloneState(undoStack[histIndex]);
  renderAll();
  saveNow();
  toast('已撤销');
}

function redo() {
  if (histIndex >= undoStack.length - 1) return;
  histIndex++;
  state = cloneState(undoStack[histIndex]);
  renderAll();
  saveNow();
  toast('已重做');
}

function updateHistoryButtons() {
  if (els.undo) els.undo.disabled = histIndex <= 0;
  if (els.redo) els.redo.disabled = histIndex >= undoStack.length - 1;
}

/* ---------------- rendering ---------------- */

function renderAll() {
  renderTables();
  renderCanvas();
  syncStyleControls();
  updateHistoryButtons();
  saveSoon();
}

function canvasSize() {
  const value = state.options.canvasSize;
  if (value && value !== 'responsive') {
    const parts = String(value).split('x');
    return { width: Number(parts[0]) || 1600, height: Number(parts[1]) || 900 };
  }
  const rect = els['canvas-wrap'].getBoundingClientRect();
  return {
    width: Math.max(320, Math.round(rect.width)),
    height: Math.max(240, Math.round(rect.height))
  };
}

function renderCanvas() {
  const size = canvasSize();
  chartInfo = buildChartContent(state, { width: size.width, height: size.height });
  els.viewport.innerHTML = chartInfo.inner;
  els.canvas.setAttribute('viewBox', '0 0 ' + chartInfo.width + ' ' + chartInfo.height);
  els['canvas-wrap'].style.background = state.options.background || themeOf(state.options.theme).bg;
  els['canvas-banner'].hidden = !chartInfo.error;
  els['canvas-banner'].textContent = chartInfo.error || '';
  els['empty-state'].hidden = state.nodes.length > 0;
  updateStatus();
  updateNodeValues();
}

function updateStatus() {
  const info = validateState(state);
  els['status-text'].textContent = info.message;
  const total = state.links.reduce(function (sum, l) { return sum + (Number(l.value) || 0); }, 0);
  els['status-meta'].textContent = '节点 ' + state.nodes.length + ' · 连线 ' + state.links.length +
    ' · 流量合计 ' + formatNumber(total);
}

function renderTables() {
  renderNodesTable();
  renderLinksTable();
  els['chart-title'].value = state.title;
  els['chart-subtitle'].value = state.subtitle;
  populateLinkSelectors();
}

function optionList(selected) {
  return state.nodes.map(function (n) {
    return '<option value="' + escapeAttr(n.id) + '"' + (n.id === selected ? ' selected' : '') + '>' +
      escapeHtml(n.name) + '</option>';
  }).join('');
}

function renderNodesTable() {
  if (!state.nodes.length) {
    els['nodes-body'].innerHTML = '<tr class="empty-row"><td colspan="3">还没有节点</td></tr>';
    return;
  }
  els['nodes-body'].innerHTML = state.nodes.map(function (n) {
    return '<tr data-node-id="' + escapeAttr(n.id) + '">' +
      '<td><input type="text" value="' + escapeAttr(n.name) + '" data-field="name" spellcheck="false"></td>' +
      '<td class="num" data-role="value">—</td>' +
      '<td><button class="icon-btn" data-action="delete-node" title="删除节点">×</button></td>' +
      '</tr>';
  }).join('');
}

function renderLinksTable() {
  if (!state.links.length) {
    els['links-body'].innerHTML = '<tr class="empty-row"><td colspan="4">还没有连线</td></tr>';
    return;
  }
  els['links-body'].innerHTML = state.links.map(function (l) {
    return '<tr data-link-id="' + escapeAttr(l.id) + '">' +
      '<td><select data-field="source">' + optionList(l.source) + '</select></td>' +
      '<td><select data-field="target">' + optionList(l.target) + '</select></td>' +
      '<td><input type="number" min="0" step="1" value="' + l.value + '" data-field="value"></td>' +
      '<td><button class="icon-btn" data-action="delete-link" title="删除连线">×</button></td>' +
      '</tr>';
  }).join('');
}

function populateLinkSelectors() {
  const opts = optionList('');
  els['link-src'].innerHTML = opts;
  els['link-dst'].innerHTML = opts;
  if (state.nodes.length > 1) els['link-dst'].selectedIndex = 1;
}

function updateNodeValues() {
  const graph = chartInfo && chartInfo.layout ? chartInfo.layout.graph : null;
  $$('#nodes-body tr[data-node-id]').forEach(function (row) {
    const cell = row.querySelector('[data-role="value"]');
    if (!cell) return;
    if (!graph) { cell.textContent = '—'; return; }
    const id = row.dataset.nodeId;
    let value = null;
    graph.nodes.forEach(function (n) { if (n.id === id) value = n.value; });
    cell.textContent = value === null ? '—' : formatNumber(value);
  });
}

function syncStyleControls() {
  const o = state.options;
  els['st-theme'].value = o.theme;
  els['st-color-mode'].value = o.colorMode;
  els['st-align'].value = o.align;
  els['st-curve'].value = o.curve;
  els['st-label-mode'].value = o.labelMode;
  els['st-label-style'].value = o.labelStyle;
  els['st-show-sub'].checked = o.showSub !== false;
  els['st-node-width'].value = o.nodeWidth;
  els['st-node-width-val'].textContent = o.nodeWidth;
  els['st-node-padding'].value = o.nodePadding;
  els['st-node-padding-val'].textContent = o.nodePadding;
  els['st-link-opacity'].value = Math.round(o.linkOpacity * 100);
  els['st-link-opacity-val'].textContent = Math.round(o.linkOpacity * 100) + '%';
  els['st-font-size'].value = o.fontSize;
  els['st-font-size-val'].textContent = o.fontSize;
  els['st-gradient'].checked = !!o.gradient;
  els['st-manual-order'].checked = !!o.manualOrder;
  els['st-bg'].value = o.background || '#ffffff';
  els['st-canvas'].value = o.canvasSize;
  els['stage-canvas-size'].value = o.canvasSize;
}

/* ---------------- events ---------------- */

function bindEvents() {
  $$('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      $$('.tab').forEach(function (t) { t.classList.toggle('is-active', t === tab); });
      $$('.panel').forEach(function (p) { p.classList.toggle('is-active', p.dataset.panel === tab.dataset.tab); });
    });
  });

  $$('.menu').forEach(function (menu) {
    const trigger = menu.querySelector('[data-action="toggle-menu"]');
    if (!trigger) return;
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      const wasOpen = menu.classList.contains('is-open');
      closeMenus();
      if (!wasOpen) menu.classList.add('is-open');
    });
  });

  document.addEventListener('click', function (e) {
    const actionEl = e.target.closest && e.target.closest('[data-action]');
    if (!actionEl) { closeMenus(); return; }
    const action = actionEl.dataset.action;
    if (action === 'toggle-menu') return;
    closeMenus();
    handleAction(action, actionEl);
  });

  els['nodes-body'].addEventListener('input', onNodeInput);
  els['nodes-body'].addEventListener('change', onNodeInputChange);
  els['links-body'].addEventListener('input', onLinkInput);
  els['links-body'].addEventListener('change', onLinkChange);

  els['chart-title'].addEventListener('input', function () {
    state.title = els['chart-title'].value;
    renderCanvas();
    saveSoon();
  });
  els['chart-title'].addEventListener('change', pushHistory);
  els['chart-subtitle'].addEventListener('input', function () {
    state.subtitle = els['chart-subtitle'].value;
    renderCanvas();
    saveSoon();
  });
  els['chart-subtitle'].addEventListener('change', pushHistory);

  bindStyleControls();

  els.canvas.addEventListener('mousemove', onMouseMove);
  els.canvas.addEventListener('mouseleave', onMouseLeave);
  els.canvas.addEventListener('dblclick', onDblClick);
  els.canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  els['file-json'].addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) importJsonFile(file);
  });
  els['file-csv'].addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) importCsvFile(file);
  });

  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('beforeunload', saveNow);
}

function bindStyleControls() {
  const simple = [
    ['st-theme', 'theme'], ['st-align', 'align'], ['st-curve', 'curve'],
    ['st-label-mode', 'labelMode'], ['st-label-style', 'labelStyle'],
    ['st-color-mode', 'colorMode'], ['st-bg', 'background']
  ];
  simple.forEach(function (pair) {
    els[pair[0]].addEventListener('change', function () {
      setOption(pair[1], els[pair[0]].value);
    });
  });

  const ranges = [
    ['st-node-width', 'nodeWidth', 'st-node-width-val', function (v) { return String(v); }],
    ['st-node-padding', 'nodePadding', 'st-node-padding-val', function (v) { return String(v); }],
    ['st-link-opacity', 'linkOpacity', 'st-link-opacity-val', function (v) { return Math.round(v * 100) + '%'; }],
    ['st-font-size', 'fontSize', 'st-font-size-val', function (v) { return String(v); }]
  ];
  ranges.forEach(function (item) {
    const input = els[item[0]];
    const label = els[item[2]];
    input.addEventListener('input', function () {
      let v = Number(input.value);
      if (item[1] === 'linkOpacity') v = v / 100;
      state.options[item[1]] = v;
      label.textContent = item[3](v);
      renderCanvas();
      saveSoon();
    });
    input.addEventListener('change', pushHistory);
  });

  els['st-gradient'].addEventListener('change', function () {
    setOption('gradient', els['st-gradient'].checked);
  });
  els['st-show-sub'].addEventListener('change', function () {
    setOption('showSub', els['st-show-sub'].checked);
  });
  els['st-manual-order'].addEventListener('change', function () {
    setOption('manualOrder', els['st-manual-order'].checked);
  });

  function applyCanvasSize(value) {
    setOption('canvasSize', value);
  }
  els['st-canvas'].addEventListener('change', function () { applyCanvasSize(els['st-canvas'].value); });
  els['stage-canvas-size'].addEventListener('change', function () { applyCanvasSize(els['stage-canvas-size'].value); });
}

function setOption(key, value) {
  commit(function (next) { next.options[key] = value; });
}

function onNodeInput(e) {
  const input = e.target.closest && e.target.closest('input[data-field="name"]');
  if (!input) return;
  const row = input.closest('tr');
  const id = row && row.dataset.nodeId;
  let node = null;
  state.nodes.forEach(function (n) { if (n.id === id) node = n; });
  if (!node) return;
  node.name = input.value;
  renderCanvas();
  saveSoon();
}

function onNodeInputChange(e) {
  if (e.target.closest && e.target.closest('input[data-field="name"]')) pushHistory();
}

function onLinkInput(e) {
  const input = e.target.closest && e.target.closest('input[data-field="value"]');
  if (!input) return;
  const row = input.closest('tr');
  const id = row && row.dataset.linkId;
  let link = null;
  state.links.forEach(function (l) { if (l.id === id) link = l; });
  if (!link) return;
  const v = Number(input.value);
  link.value = isFinite(v) ? v : 0;
  renderCanvas();
  saveSoon();
}

function onLinkChange(e) {
  const el = e.target.closest && e.target.closest('[data-field]');
  if (!el) return;
  const row = el.closest('tr');
  const id = row && row.dataset.linkId;
  let link = null;
  state.links.forEach(function (l) { if (l.id === id) link = l; });
  if (!link) return;
  const field = el.dataset.field;
  if (field === 'source') link.source = el.value;
  else if (field === 'target') link.target = el.value;
  else if (field === 'value') {
    const v = Number(el.value);
    link.value = isFinite(v) ? v : 0;
  }
  pushHistory();
  renderCanvas();
}

function handleAction(action, el) {
  switch (action) {
    case 'new': newChart(); break;
    case 'load-sample': loadSample(el.dataset.sample); break;
    case 'add-node': addNode(); break;
    case 'add-link': addLink(); break;
    case 'delete-node': deleteNode(el); break;
    case 'delete-link': deleteLink(el); break;
    case 'apply-data': applyData(); break;
    case 'fill-sample-data': fillSampleData(); break;
    case 'clear-data': els['data-text'].value = ''; break;
    case 'import-json': els['file-json'].click(); break;
    case 'import-csv': els['file-csv'].click(); break;
    case 'import-clipboard': importFromClipboard(); break;
    case 'export-json': downloadJSON(state); toast('已导出 JSON 数据文件'); break;
    case 'export-svg': downloadSVG(state, { width: canvasSize().width, height: canvasSize().height, scale: 1 }); toast('已导出 SVG 矢量图'); break;
    case 'export-png': downloadPNG(state, { width: canvasSize().width, height: canvasSize().height, scale: 2 }); toast('已导出 PNG 图片（2 倍分辨率）'); break;
    case 'export-csv': downloadCSV(state); toast('已导出 CSV 表格'); break;
    case 'copy-svg': copySvgCode(); break;
    case 'copy-embed': copyEmbedCode(); break;
    case 'share': share(); break;
    case 'undo': undo(); break;
    case 'redo': redo(); break;
    case 'zoom-in': zoomBy(1.25); break;
    case 'zoom-out': zoomBy(0.8); break;
    case 'zoom-fit': fitView(); break;
    case 'reset-style': resetStyle(); break;
    default: break;
  }
}

/* ---------------- actions ---------------- */

function nextNodeId(list) {
  let i = (list || state.nodes).length + 1;
  let id = 'n' + i;
  while ((list || state.nodes).some(function (n) { return n.id === id; })) { i++; id = 'n' + i; }
  return id;
}

function nextLinkId(list) {
  let i = (list || state.links).length + 1;
  let id = 'l' + i;
  while ((list || state.links).some(function (l) { return l.id === id; })) { i++; id = 'l' + i; }
  return id;
}

function newChart() {
  if (!window.confirm('新建空白图表？当前数据将被清空（可用撤销恢复）。')) return;
  replaceState(normalizeState({ nodes: [], links: [] }));
  toast('已新建空白图表');
}

function loadSample(key) {
  const sample = SAMPLES[key];
  if (!sample) return;
  replaceState(normalizeState(sample));
  fitView();
  toast('已载入示例：' + (SAMPLE_LIST.filter(function (s) { return s.key === key; })[0] || {}).name);
}

function addNode() {
  commit(function (next) {
    next.nodes.push({ id: nextNodeId(next.nodes), name: '节点 ' + (next.nodes.length + 1) });
  });
  toast('已添加节点');
}

function addLink() {
  if (state.nodes.length < 2) { toast('至少需要两个节点才能连线', true); return; }
  const source = els['link-src'].value;
  const target = els['link-dst'].value;
  if (!source || !target || source === target) { toast('请选择两个不同的节点', true); return; }
  const value = Math.max(0.01, Number(els['link-value'].value) || 1);
  commit(function (next) {
    next.links.push({ id: nextLinkId(next.links), source: source, target: target, value: value });
  });
  toast('已添加连线');
}

function deleteNode(el) {
  const row = el.closest('tr');
  const id = row && row.dataset.nodeId;
  let node = null;
  state.nodes.forEach(function (n) { if (n.id === id) node = n; });
  if (!node) return;
  const related = state.links.filter(function (l) { return l.source === id || l.target === id; }).length;
  const text = related
    ? '删除节点「' + node.name + '」及其 ' + related + ' 条相关连线？'
    : '删除节点「' + node.name + '」？';
  if (!window.confirm(text)) return;
  commit(function (next) {
    next.nodes = next.nodes.filter(function (n) { return n.id !== id; });
    next.links = next.links.filter(function (l) { return l.source !== id && l.target !== id; });
  });
  toast('已删除节点');
}

function deleteLink(el) {
  const row = el.closest('tr');
  const id = row && row.dataset.linkId;
  if (!id) return;
  commit(function (next) {
    next.links = next.links.filter(function (l) { return l.id !== id; });
  });
  toast('已删除连线');
}

function fillSampleData() {
  const sample = SAMPLES.park;
  const names = {};
  sample.nodes.forEach(function (n) { names[n.id] = n.name; });
  const lines = ['来源,去向,数值'];
  sample.links.forEach(function (l) {
    lines.push(names[l.source] + ',' + names[l.target] + ',' + l.value);
  });
  els['data-text'].value = lines.join('\n');
  els['data-format'].value = 'csv';
  toast('已填入示例数据，点击「应用到画布」');
}

function applyData() {
  const text = els['data-text'].value.trim();
  if (!text) { toast('请先粘贴数据', true); return; }
  const fmt = els['data-format'].value;
  const isJson = fmt === 'json' || (fmt === 'auto' && text.charAt(0) === '{');
  try {
    if (isJson) {
      replaceState(normalizeState(JSON.parse(text)));
      toast('已应用 JSON 数据');
    } else {
      const table = parseTable(text);
      replaceState(normalizeState({
        title: state.title, subtitle: state.subtitle,
        nodes: table.nodes, links: table.links
      }));
      toast('已应用 ' + table.links.length + ' 条连线');
    }
  } catch (err) {
    toast('解析失败：' + (err && err.message ? err.message : err), true);
  }
}

function importJsonFile(file) {
  readFileText(file).then(function (text) {
    try {
      replaceState(normalizeState(JSON.parse(text)));
      toast('已导入 JSON 文件');
    } catch (err) {
      toast('JSON 解析失败：' + (err && err.message ? err.message : err), true);
    }
  }).catch(function () { toast('文件读取失败', true); });
}

function importCsvFile(file) {
  readFileText(file).then(function (text) {
    try {
      const table = parseTable(text);
      replaceState(normalizeState({
        title: state.title, subtitle: state.subtitle,
        nodes: table.nodes, links: table.links
      }));
      toast('已导入 CSV，共 ' + table.links.length + ' 条连线');
    } catch (err) {
      toast('CSV 解析失败：' + (err && err.message ? err.message : err), true);
    }
  }).catch(function () { toast('文件读取失败', true); });
}

function importFromClipboard() {
  if (!navigator.clipboard || !navigator.clipboard.readText) {
    toast('当前浏览器不支持读取剪贴板，请改用「数据」页手动粘贴', true);
    return;
  }
  navigator.clipboard.readText().then(function (text) {
    els['data-text'].value = text;
    applyData();
  }).catch(function () {
    toast('无法读取剪贴板，请手动粘贴到「数据」页', true);
  });
}

function copySvgCode() {
  const size = canvasSize();
  const svg = buildStandaloneSvg(state, { width: size.width, height: size.height, scale: 1 });
  copyText(svg).then(function () { toast('SVG 代码已复制'); })
    .catch(function () { toast('复制失败，请改用「导出 SVG」', true); try { window.prompt('复制 SVG 代码：', svg); } catch (err) {} });
}

function copyEmbedCode() {
  const code = '<iframe src="' + buildShareURL(state) + '" width="100%" height="640" style="border:0;max-width:100%" loading="lazy" title="桑基图"></iframe>';
  copyText(code).then(function () { toast('嵌入代码已复制，可直接粘贴到网页'); })
    .catch(function () { toast('复制失败，请重试', true); try { window.prompt('复制嵌入代码：', code); } catch (err) {} });
}

function share() {
  const url = buildShareURL(state);
  copyText(url).then(function () { toast('分享链接已复制到剪贴板'); })
    .catch(function () {
      toast('浏览器未授权剪贴板，请手动复制下方链接', true);
      try { window.prompt('复制以下链接：', url); } catch (err) {}
    });
  try { window.history.replaceState(null, '', url); } catch (err) {}
}

function resetStyle() {
  commit(function (next) { next.options = createEmptyState().options; });
  toast('已恢复默认样式');
}

/* ---------------- zoom / view ---------------- */

function setupZoom() {
  zoomBehavior = d3.zoom()
    .scaleExtent([0.2, 5])
    .filter(function (event) {
      const t = event.target;
      return !(t && t.closest && t.closest('[data-node-id]'));
    })
    .on('zoom', function (event) {
      zoomTransform = event.transform;
      els.viewport.setAttribute('transform', zoomTransform.toString());
    });
  d3.select(els.canvas).call(zoomBehavior).on('dblclick.zoom', null);
  zoomTransform = d3.zoomIdentity;
}

function zoomBy(factor) {
  d3.select(els.canvas).transition().duration(220).call(zoomBehavior.scaleBy, factor);
}

function fitView() {
  const bounds = chartInfo && chartInfo.viewBounds;
  if (!bounds) return;
  const bw = Math.max(1, bounds.x1 - bounds.x0);
  const bh = Math.max(1, bounds.y1 - bounds.y0);
  const rect = els['canvas-wrap'].getBoundingClientRect();
  const vw = Math.max(120, rect.width - 40);
  const vh = Math.max(120, rect.height - 40);
  const k = Math.min(vw / bw, vh / bh, 1.4);
  const tx = (vw - bw * k) / 2 - bounds.x0 * k + 20;
  const ty = (vh - bh * k) / 2 - bounds.y0 * k + 20;
  const target = d3.zoomIdentity.translate(tx, ty).scale(k);
  d3.select(els.canvas).transition().duration(280).call(zoomBehavior.transform, target);
}

function onResize() {
  if (state.options.canvasSize === 'responsive') {
    renderCanvas();
  }
}

/* ---------------- hover / tooltip ---------------- */

function onMouseMove(e) {
  const nodeEl = e.target.closest && e.target.closest('[data-node-id]');
  const linkEl = e.target.closest && e.target.closest('[data-link-id]');
  let key = '';
  if (nodeEl) key = 'n:' + nodeEl.getAttribute('data-node-id');
  else if (linkEl) key = 'l:' + linkEl.getAttribute('data-link-id');
  if (key !== hoverKey) {
    hoverKey = key;
    applyHighlight();
  }
  if (nodeEl) showNodeTip(nodeEl, e);
  else if (linkEl) showLinkTip(linkEl, e);
  else hideTip();
}

function onMouseLeave() {
  hoverKey = '';
  applyHighlight();
  hideTip();
}

function applyHighlight() {
  $$('#viewport .is-hot').forEach(function (el) { el.classList.remove('is-hot'); });
  els.canvas.classList.remove('is-hovering');
  if (!hoverKey) return;
  els.canvas.classList.add('is-hovering');
  const type = hoverKey.slice(0, 1);
  const id = hoverKey.slice(2);
  if (type === 'n') {
    const nodeEl = els.viewport.querySelector('[data-node-id="' + cssEscape(id) + '"]');
    if (nodeEl) nodeEl.classList.add('is-hot');
    const graph = chartInfo && chartInfo.layout ? chartInfo.layout.graph : null;
    if (graph) {
      graph.links.forEach(function (l) {
        if (l.source.id === id || l.target.id === id) {
          const linkEl = els.viewport.querySelector('[data-link-id="' + cssEscape(l.id) + '"]');
          if (linkEl) linkEl.classList.add('is-hot');
        }
      });
    }
  } else {
    const linkEl = els.viewport.querySelector('[data-link-id="' + cssEscape(id) + '"]');
    if (linkEl) linkEl.classList.add('is-hot');
    const graph = chartInfo && chartInfo.layout ? chartInfo.layout.graph : null;
    if (graph) {
      graph.links.forEach(function (l) {
        if (l.id !== id) return;
        [['data-node-id', l.source.id], ['data-node-id', l.target.id]].forEach(function (pair) {
          const el = els.viewport.querySelector('[' + pair[0] + '="' + cssEscape(pair[1]) + '"]');
          if (el) el.classList.add('is-hot');
        });
      });
    }
  }
}

function cssEscape(value) {
  return String(value).replace(/["\\]/g, '\\$&');
}

function showNodeTip(el, e) {
  const id = el.getAttribute('data-node-id');
  const name = el.getAttribute('data-name');
  const value = Number(el.getAttribute('data-value')) || 0;
  const outgoing = state.links.filter(function (l) { return l.source === id; });
  const incoming = state.links.filter(function (l) { return l.target === id; });
  const outTotal = outgoing.reduce(function (s, l) { return s + (Number(l.value) || 0); }, 0);
  const inTotal = incoming.reduce(function (s, l) { return s + (Number(l.value) || 0); }, 0);
  const html = '<b>' + escapeHtml(name) + '</b>' +
    '<div class="tt-row"><span>流量</span><span>' + formatNumber(value) + '</span></div>' +
    '<div class="tt-row"><span>流入 / 流出</span><span>' + incoming.length + ' / ' + outgoing.length + '</span></div>' +
    '<div class="tt-row"><span>流入量 / 流出量</span><span>' + formatNumber(inTotal) + ' / ' + formatNumber(outTotal) + '</span></div>';
  renderTip(html, e);
}

function showLinkTip(el, e) {
  const id = el.getAttribute('data-link-id');
  let link = null;
  state.links.forEach(function (l) { if (l.id === id) link = l; });
  if (!link) return;
  const names = {};
  state.nodes.forEach(function (n) { names[n.id] = n.name; });
  const outTotal = state.links
    .filter(function (l) { return l.source === link.source; })
    .reduce(function (s, l) { return s + (Number(l.value) || 0); }, 0);
  const share = outTotal ? (link.value / outTotal * 100).toFixed(1) : '0.0';
  const html = '<b>' + escapeHtml(names[link.source] || link.source) + ' → ' + escapeHtml(names[link.target] || link.target) + '</b>' +
    '<div class="tt-row"><span>数值</span><span>' + formatNumber(link.value) + '</span></div>' +
    '<div class="tt-row"><span>占源节点流出</span><span>' + share + '%</span></div>';
  renderTip(html, e);
}

function renderTip(html, e) {
  const tip = els.tooltip;
  tip.innerHTML = html;
  tip.hidden = false;
  const rect = els['canvas-wrap'].getBoundingClientRect();
  let x = e.clientX - rect.left + 16;
  let y = e.clientY - rect.top + 16;
  if (x + tip.offsetWidth > rect.width - 10) x = e.clientX - rect.left - tip.offsetWidth - 16;
  if (y + tip.offsetHeight > rect.height - 10) y = e.clientY - rect.top - tip.offsetHeight - 16;
  tip.style.left = Math.max(8, x) + 'px';
  tip.style.top = Math.max(8, y) + 'px';
}

function hideTip() {
  els.tooltip.hidden = true;
}

/* ---------------- drag to reorder ---------------- */

function layoutScale() {
  if (!chartInfo) return 1;
  const rect = els['canvas-wrap'].getBoundingClientRect();
  const viewScale = chartInfo.width / Math.max(1, rect.width);
  const zoom = zoomTransform && zoomTransform.k ? zoomTransform.k : 1;
  return viewScale / zoom;
}

function onPointerDown(e) {
  if (e.button !== 0) return;
  const nodeEl = e.target.closest && e.target.closest('[data-node-id]');
  if (!nodeEl) return;
  dragging = {
    id: nodeEl.getAttribute('data-node-id'),
    startY: e.clientY,
    dy: 0,
    el: nodeEl,
    moved: false,
    scale: layoutScale()
  };
  nodeEl.classList.add('is-dragging');
  document.body.style.userSelect = 'none';
}

function onPointerMove(e) {
  if (!dragging) return;
  dragging.dy = e.clientY - dragging.startY;
  if (Math.abs(dragging.dy) > 2) dragging.moved = true;
  dragging.el.setAttribute('transform', 'translate(0,' + (dragging.dy * dragging.scale) + ')');
}

function onPointerUp() {
  if (!dragging) return;
  const d = dragging;
  dragging = null;
  document.body.style.userSelect = '';
  d.el.classList.remove('is-dragging');
  d.el.removeAttribute('transform');
  if (!d.moved) return;
  const graph = chartInfo && chartInfo.layout ? chartInfo.layout.graph : null;
  if (!graph) return;
  let node = null;
  graph.nodes.forEach(function (n) { if (n.id === d.id) node = n; });
  if (!node) return;
  reorderNode(d.id, node.y0 + d.dy * d.scale);
}

function reorderNode(id, targetY) {
  const graph = chartInfo && chartInfo.layout ? chartInfo.layout.graph : null;
  if (!graph) return;
  let node = null;
  graph.nodes.forEach(function (n) { if (n.id === id) node = n; });
  if (!node) return;
  const peers = graph.nodes.filter(function (n) { return n.depth === node.depth; });
  const others = peers.filter(function (n) { return n.id !== id; })
    .sort(function (a, b) { return a.y0 - b.y0; });
  let insertBefore = null;
  for (let i = 0; i < others.length; i++) {
    const mid = others[i].y0 + (others[i].y1 - others[i].y0) / 2;
    if (targetY < mid) { insertBefore = others[i]; break; }
  }
  const moved = state.nodes.filter(function (n) { return n.id === id; })[0];
  if (!moved) return;
  const ordered = state.nodes.filter(function (n) { return n.id !== id; });
  let insertAt = ordered.length;
  if (insertBefore) {
    for (let i = 0; i < ordered.length; i++) {
      if (ordered[i].id === insertBefore.id) { insertAt = i; break; }
    }
  } else if (others.length) {
    const last = others[others.length - 1];
    for (let i = 0; i < ordered.length; i++) {
      if (ordered[i].id === last.id) { insertAt = i + 1; break; }
    }
  }
  ordered.splice(insertAt, 0, moved);
  commit(function (next) {
    next.nodes = ordered;
    next.options.manualOrder = true;
  });
  toast('已调整节点顺序（已开启手动排列）');
}

/* ---------------- misc ---------------- */

function onDblClick(e) {
  const nodeEl = e.target.closest && e.target.closest('[data-node-id]');
  if (!nodeEl) return;
  const id = nodeEl.getAttribute('data-node-id');
  $$('.tab').forEach(function (t) { t.classList.toggle('is-active', t.dataset.tab === 'nodes'); });
  $$('.panel').forEach(function (p) { p.classList.toggle('is-active', p.dataset.panel === 'nodes'); });
  const input = els['nodes-body'].querySelector('tr[data-node-id="' + cssEscape(id) + '"] input[data-field="name"]');
  if (input) {
    input.focus();
    input.select();
  }
}

function onKeydown(e) {
  const meta = e.metaKey || e.ctrlKey;
  if (!meta) return;
  const key = String(e.key).toLowerCase();
  if (key === 'z') {
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
  } else if (key === 'y') {
    e.preventDefault();
    redo();
  }
}

function closeMenus() {
  $$('.menu').forEach(function (m) { m.classList.remove('is-open'); });
}

function toast(message, isError) {
  const el = els.toast;
  el.textContent = message;
  el.hidden = false;
  el.classList.toggle('is-error', !!isError);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, 2400);
}

function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 600);
}

function saveNow() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {}
}
