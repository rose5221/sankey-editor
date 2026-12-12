export const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, PingFang SC, Microsoft YaHei, Segoe UI, sans-serif';

export const THEMES = {
  classic: {
    label: '经典蓝',
    bg: '#ffffff', text: '#1f2937', sub: '#6b7280',
    colors: ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7', '#9c755f', '#8cd17d']
  },
  cool: {
    label: '冷色渐层',
    bg: '#ffffff', text: '#1f2937', sub: '#6b7280',
    colors: ['#2f6bff', '#4f9dff', '#1b3a6b', '#6fb3d2', '#2c3e50', '#5dade2', '#85c1e9', '#aed6f1', '#34495e', '#7f8c8d']
  },
  warm: {
    label: '暖色日照',
    bg: '#ffffff', text: '#3f2d1c', sub: '#8b6f52',
    colors: ['#e74c3c', '#e67e22', '#f39c12', '#f1c40f', '#d35400', '#c0392b', '#e58e26', '#f0b27a', '#f8c471', '#f9e79f']
  },
  morandi: {
    label: '莫兰迪',
    bg: '#faf9f7', text: '#3d3d3d', sub: '#8c8c8c',
    colors: ['#95a5a6', '#a3b6bf', '#b8c4cc', '#c9d6d5', '#a3a8ad', '#8d99ae', '#9a8c98', '#7f8c8d', '#b6b6b6', '#c8b6b6']
  },
  forest: {
    label: '森野绿',
    bg: '#ffffff', text: '#1f3325', sub: '#5f7a68',
    colors: ['#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2', '#b7e4c7', '#1b4332', '#081c15', '#40916c', '#74c69d']
  },
  vivid: {
    label: '明快高饱和',
    bg: '#ffffff', text: '#111827', sub: '#6b7280',
    colors: ['#ff4d4f', '#ff7a45', '#faad14', '#fadb14', '#52c41a', '#13c2c2', '#1890ff', '#722ed1', '#eb2f96', '#fa8c16']
  },
  dark: {
    label: '深色夜幕',
    bg: '#0f172a', text: '#e2e8f0', sub: '#94a3b8',
    colors: ['#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#22d3ee', '#fb923c', '#4ade80', '#f87171', '#c084fc']
  }
};

const ALIGN = {
  justify: 'sankeyJustify',
  left: 'sankeyLeft',
  center: 'sankeyCenter',
  right: 'sankeyRight'
};

const CURVES = {
  bump: 'curveBumpX',
  linear: 'curveLinear',
  monotone: 'curveMonotoneX',
  step: 'curveStep'
};

export function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeAttr(value) {
  return escapeHtml(value).replace(/\\/g, '\\\\');
}

export function formatNumber(value) {
  const n = Number(value);
  if (!isFinite(n)) return '0';
  return n.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
}

export function themeOf(key) {
  return THEMES[key] || THEMES.classic;
}

/**
 * Runs the d3-sankey layout for the given state.
 * Returns { graph, titleH } or throws when the data cannot be laid out.
 */
export function computeLayout(state, width, height) {
  const o = state.options;
  const nodes = state.nodes.map(function (n) {
    return { id: n.id, name: n.name };
  });
  const links = state.links.map(function (l) {
    return { id: l.id, source: l.source, target: l.target, value: Math.max(0, Number(l.value) || 0) };
  });

  const titleH = (o.showTitle !== false && state.title) ? 52 : 18;

  const generator = d3.sankey()
    .nodeId(function (d) { return d.id; })
    .nodeAlign(d3[ALIGN[o.align] || 'sankeyJustify'])
    .nodeWidth(o.nodeWidth)
    .nodePadding(o.nodePadding)
    .iterations(o.iterations)
    .extent([[o.padLeft, o.padTop + titleH], [width - o.padRight, height - o.padBottom]]);

  if (o.manualOrder) {
    const order = {};
    state.nodes.forEach(function (n, i) { order[n.id] = i; });
    generator.nodeSort(function (a, b) {
      const av = order[a.id] === undefined ? 0 : order[a.id];
      const bv = order[b.id] === undefined ? 0 : order[b.id];
      return av - bv;
    });
  }

  const graph = generator({ nodes: nodes, links: links });
  return { graph: graph, titleH: titleH };
}

/**
 * Builds the inner SVG markup of the chart (defs, background, title, links, nodes).
 * Used both for the live canvas and for file exports so that both stay identical.
 */
export function buildChartContent(state, opts) {
  const o = state.options;
  const theme = themeOf(o.theme);
  const width = Math.max(320, Math.round(opts.width || 1200));
  const height = Math.max(240, Math.round(opts.height || 700));
  const bg = o.background || theme.bg;

  let layout = null;
  let error = null;
  if (state.nodes.length) {
    try {
      layout = computeLayout(state, width, height);
    } catch (err) {
      error = String((err && err.message) || err);
      if (/circular/i.test(error)) error = '数据中存在环路，桑基图无法布局（请断开循环连线）';
      else error = '布局失败：' + error;
    }
  }

  const parts = [];
  parts.push('<defs>');
  const colorById = {};
  state.nodes.forEach(function (n, i) {
    colorById[n.id] = theme.colors[i % theme.colors.length];
  });

  let graph = layout ? layout.graph : null;
  let maxValue = 0;
  if (graph) {
    graph.nodes.forEach(function (n) { if (n.value > maxValue) maxValue = n.value; });
  }

  if (graph && o.gradient) {
    graph.links.forEach(function (l) {
      const from = colorById[l.source.id] || theme.colors[0];
      const to = colorById[l.target.id] || theme.colors[0];
      parts.push('<linearGradient id="grad-' + escapeAttr(l.id) + '" gradientUnits="userSpaceOnUse" x1="' + l.source.x1 + '" y1="' + l.y0 + '" x2="' + l.target.x0 + '" y2="' + l.y1 + '">' +
        '<stop offset="0%" stop-color="' + from + '"/>' +
        '<stop offset="100%" stop-color="' + to + '"/>' +
        '</linearGradient>');
    });
  }
  parts.push('</defs>');

  parts.push('<rect class="chart-bg" x="0" y="0" width="' + width + '" height="' + height + '" fill="' + bg + '"/>');

  const fs = o.fontSize;
  if (o.showTitle !== false && state.title) {
    parts.push('<text class="chart-title" x="' + o.padLeft + '" y="' + (o.padTop + 18) + '" font-size="' + (fs + 5) + '" fill="' + theme.text + '">' + escapeHtml(state.title) + '</text>');
    if (state.subtitle) {
      parts.push('<text class="chart-subtitle" x="' + o.padLeft + '" y="' + (o.padTop + 37) + '" font-size="' + Math.max(9, fs - 1) + '" fill="' + theme.sub + '">' + escapeHtml(state.subtitle) + '</text>');
    }
  }

  if (graph) {
    const curveName = CURVES[o.curve] || 'curveBumpX';
    const pathGen = d3.link(d3[curveName])
      .source(function (d) { return [d.source.x1, d.y0]; })
      .target(function (d) { return [d.target.x0, d.y1]; })
      .x(function (p) { return p[0]; })
      .y(function (p) { return p[1]; });

    parts.push('<g class="links">');
    graph.links.forEach(function (l) {
      const color = colorById[l.source.id] || theme.colors[0];
      const stroke = o.gradient ? 'url(#grad-' + escapeAttr(l.id) + ')' : color;
      parts.push('<path class="link" data-link-id="' + escapeAttr(l.id) + '" data-source="' + escapeAttr(l.source.id) + '" data-target="' + escapeAttr(l.target.id) + '"' +
        ' d="' + pathGen(l) + '" fill="none" stroke="' + stroke + '" stroke-width="' + Math.max(1, l.width) + '" stroke-opacity="' + o.linkOpacity + '" stroke-linecap="butt"></path>');
    });
    parts.push('</g>');

    const maxDepth = graph.nodes.reduce(function (m, n) { return Math.max(m, n.depth); }, 0);
    parts.push('<g class="nodes">');
    graph.nodes.forEach(function (n) {
      const h = Math.max(2, n.y1 - n.y0);
      const y = n.y0 + (n.y1 - n.y0 - h) / 2;
      const color = colorById[n.id] || theme.colors[0];
      const isLast = n.depth === maxDepth;
      const lx = isLast ? n.x0 - 9 : n.x1 + 9;
      const anchor = isLast ? 'end' : 'start';
      const midY = (n.y0 + n.y1) / 2;
      const showValue = o.labelMode === 'value' || o.labelMode === 'percent';
      let second = '';
      if (o.labelMode === 'value') second = formatNumber(n.value);
      else if (o.labelMode === 'percent') second = (maxValue ? (n.value / maxValue * 100).toFixed(1) : '0.0') + '%';

      let out = '<g class="node" data-node-id="' + escapeAttr(n.id) + '" data-name="' + escapeAttr(n.name) + '" data-value="' + n.value + '">';
      out += '<rect x="' + n.x0 + '" y="' + y + '" width="' + o.nodeWidth + '" height="' + h + '" rx="3" fill="' + color + '"></rect>';
      if (o.labelMode !== 'off') {
        const halo = ' stroke="' + bg + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"';
        out += '<text class="node-label" x="' + lx + '" y="' + (showValue ? midY - 2 : midY + fs * 0.36) + '" text-anchor="' + anchor + '" font-size="' + fs + '" fill="' + theme.text + '"' + halo + '>' + escapeHtml(n.name) + '</text>';
        if (showValue) {
          out += '<text class="node-value" x="' + lx + '" y="' + (midY + fs) + '" text-anchor="' + anchor + '" font-size="' + Math.max(9, fs - 1.5) + '" fill="' + theme.sub + '" stroke="' + bg + '" stroke-width="2" stroke-linejoin="round" paint-order="stroke">' + escapeHtml(second) + '</text>';
        }
      }
      out += '</g>';
      parts.push(out);
    });
    parts.push('</g>');
  }

  return {
    inner: parts.join(''),
    width: width,
    height: height,
    layout: layout,
    error: error
  };
}

/** Standalone SVG document used for file export and embedding. */
export function buildStandaloneSvg(state, opts) {
  const content = buildChartContent(state, opts);
  const scale = opts.scale || 1;
  const w = content.width * scale;
  const h = content.height * scale;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + content.width + ' ' + content.height + '"' +
    ' font-family="' + FONT_FAMILY + '">' + content.inner + '</svg>';
}
