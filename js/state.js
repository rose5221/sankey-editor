export function createEmptyState() {
  return {
    title: '',
    subtitle: '',
    nodes: [],
    links: [],
    options: {
      theme: 'classic',
      align: 'justify',
      curve: 'bump',
      labelMode: 'value',
      labelStyle: 'text',
      colorMode: 'index',
      showSub: true,
      nodeWidth: 18,
      nodePadding: 14,
      linkOpacity: 0.45,
      fontSize: 13,
      gradient: false,
      manualOrder: false,
      background: '',
      canvasSize: 'responsive',
      showTitle: true,
      padLeft: 28,
      padRight: 28,
      padTop: 20,
      padBottom: 20,
      iterations: 6
    }
  };
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function defaultOptions() {
  return createEmptyState().options;
}

function resolveRef(ref, nodes, byName) {
  if (ref === null || ref === undefined) return null;
  if (typeof ref === 'object') return ref.id || null;
  const raw = String(ref).trim();
  if (!raw) return null;
  if (byName[raw]) return byName[raw];
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === raw) return raw;
  }
  const asIndex = Number(raw);
  if (!isNaN(asIndex) && nodes[asIndex]) return nodes[asIndex].id;
  return null;
}

/**
 * Accepts a raw object (our own export, or a bare {nodes, links} graph) and
 * returns a fully-formed state with defaults filled in.
 */
export function normalizeState(raw) {
  const out = createEmptyState();
  if (!raw || typeof raw !== 'object') return out;

  if (typeof raw.title === 'string') out.title = raw.title;
  else if (raw.title && typeof raw.title.name === 'string') out.title = raw.title.name;
  if (typeof raw.subtitle === 'string') out.subtitle = raw.subtitle;

  const rawNodes = Array.isArray(raw.nodes) ? raw.nodes : [];
  const used = {};
  out.nodes = rawNodes.map(function (n, i) {
    let id, name, sub = '';
    if (typeof n === 'string') {
      id = n;
      name = n;
    } else if (n && typeof n === 'object') {
      id = n.id !== undefined && n.id !== null ? String(n.id) : 'n' + (i + 1);
      name = n.name !== undefined && n.name !== null ? String(n.name) : id;
      if (n.sub !== undefined && n.sub !== null && String(n.sub).trim()) sub = String(n.sub).trim();
      else if (n.en !== undefined && n.en !== null && String(n.en).trim()) sub = String(n.en).trim();
    } else {
      id = 'n' + (i + 1);
      name = '节点 ' + (i + 1);
    }
    // "名称|English" shorthand for a bilingual node label.
    if (!sub && name.indexOf('|') >= 0) {
      const chunks = name.split('|');
      name = chunks[0].trim();
      sub = chunks.slice(1).join('|').trim();
    }
    if (!name) name = id;
    if (used[id]) {
      let k = 2;
      while (used[id + '_' + k]) k++;
      id = id + '_' + k;
    }
    used[id] = true;
    return { id: id, name: name, sub: sub };
  });

  const byName = {};
  out.nodes.forEach(function (n) {
    if (!(n.name in byName)) byName[n.name] = n.id;
  });

  const rawLinks = Array.isArray(raw.links) ? raw.links : [];
  const usedLink = {};
  out.links = rawLinks.map(function (l, i) {
    if (!l || typeof l !== 'object') return null;
    const source = resolveRef(l.source, out.nodes, byName);
    const target = resolveRef(l.target, out.nodes, byName);
    if (!source || !target) return null;
    let value = Number(l.value);
    if (!isFinite(value) || value <= 0) value = 1;
    let id = l.id !== undefined && l.id !== null ? String(l.id) : 'l' + (i + 1);
    if (usedLink[id]) {
      let k = 2;
      while (usedLink[id + '_' + k]) k++;
      id = id + '_' + k;
    }
    usedLink[id] = true;
    return { id: id, source: source, target: target, value: value };
  }).filter(Boolean);

  if (raw.options && typeof raw.options === 'object') {
    const base = defaultOptions();
    Object.keys(base).forEach(function (key) {
      if (raw.options[key] !== undefined && raw.options[key] !== null && typeof raw.options[key] === typeof base[key]) {
        base[key] = raw.options[key];
      }
    });
    out.options = base;
  }

  return out;
}

/** Detects a cycle (including self loops) in the current graph. */
export function hasCycle(state) {
  const adj = {};
  const mark = {};
  state.nodes.forEach(function (n) { adj[n.id] = []; mark[n.id] = 0; });
  state.links.forEach(function (l) {
    if (adj[l.source] && adj[l.target]) adj[l.source].push(l.target);
  });
  let cycle = false;
  function visit(id) {
    if (cycle) return;
    mark[id] = 1;
    const next = adj[id] || [];
    for (let i = 0; i < next.length; i++) {
      const target = next[i];
      if (mark[target] === 1) { cycle = true; return; }
      if (mark[target] === 0) visit(target);
      if (cycle) return;
    }
    mark[id] = 2;
  }
  state.nodes.forEach(function (n) { if (!cycle && mark[n.id] === 0) visit(n.id); });
  return cycle;
}

/** Human-readable validation result used by the status bar and canvas banner. */
export function validateState(state) {
  if (!state.nodes.length) {
    return { level: 'info', message: '等待数据：添加节点或粘贴 CSV 开始绘制' };
  }
  const ids = {};
  state.nodes.forEach(function (n) { ids[n.id] = true; });
  const broken = state.links.filter(function (l) { return !ids[l.source] || !ids[l.target]; });
  if (broken.length) {
    return { level: 'error', message: '有 ' + broken.length + ' 条连线的源或目标节点不存在，请修正或删除' };
  }
  const nonPositive = state.links.filter(function (l) { return !(Number(l.value) > 0); });
  if (nonPositive.length) {
    return { level: 'error', message: '有 ' + nonPositive.length + ' 条连线的数值不大于 0' };
  }
  if (hasCycle(state)) {
    return { level: 'error', message: '数据中存在环路：桑基图要求流向是无环的，请断开循环连线' };
  }
  const orphan = state.nodes.filter(function (n) {
    return !state.links.some(function (l) { return l.source === n.id || l.target === n.id; });
  });
  if (orphan.length) {
    return { level: 'warn', message: '有 ' + orphan.length + ' 个节点尚未连接任何连线' };
  }
  return { level: 'ok', message: '数据正常 · 可继续编辑或导出' };
}
