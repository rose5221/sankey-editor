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
  },
  editorial: {
    label: '杂志大地色',
    bg: '#f6f1e7', text: '#2e2118', sub: '#8b7663',
    colors: ['#a9553c', '#c07a5e', '#8f2b22', '#d9a79c', '#c98a3f', '#e0b04a', '#b05a3a', '#9a4a2f', '#d8c070', '#a3a25a', '#8f6b3f', '#c47a4a', '#e3c04a', '#7d8a4b', '#b56548', '#d9a53f'],
    depthColors: [
      ['#a9553c', '#d9a79c', '#8f2b22', '#3b241c'],
      ['#c98a3f', '#e0b04a', '#b05a3a', '#9a4a2f', '#d8c070', '#a3a25a', '#8f6b3f', '#c47a4a', '#e3c04a', '#7d8a4b', '#b56548', '#d9a53f', '#a3271f', '#e0c070', '#8f6b3f', '#c98a3f', '#d8c070', '#b05a3a', '#d9a53f', '#9a4a2f'],
      ['#7d8a4b', '#a8b58a', '#5f7a4a', '#8f9a5f'],
      ['#8f2b22', '#a9553c', '#7d8a4b', '#5f7a4a']
    ]
  },
  celadon: {
    label: '青瓷雅绿',
    bg: '#f3f5f0', text: '#22302a', sub: '#6f7f72',
    colors: ['#5f7f6a', '#89a08c', '#3f5a4c', '#b3c3ad', '#7d9a83', '#a8b9a0', '#4e6b57', '#c2cfbf', '#6b8a74', '#96ab93'],
    depthColors: [
      ['#3f5a4c', '#5f7f6a', '#7d9a83', '#9db3a0'],
      ['#5f7f6a', '#89a08c', '#a8b9a0', '#c2cfbf', '#6b8a74', '#96ab93', '#4e6b57', '#b3c3ad'],
      ['#3f5a4c', '#7d9a83', '#a8b9a0', '#96ab93'],
      ['#3f5a4c', '#5f7f6a', '#7d8a4b', '#96ab93']
    ]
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

/** Approximate rendered text width in px (CJK counts as one em, latin as ~0.56em). */
export function textWidth(text, fontSize) {
  let width = 0;
  const chars = Array.from(String(text === null || text === undefined ? '' : text));
  for (let i = 0; i < chars.length; i++) {
    const code = chars[i].codePointAt(0);
    const wide = (code >= 0x2e80 && code <= 0x9fff) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xff00 && code <= 0xff6f) ||
      (code >= 0x3000 && code <= 0x303f);
    width += fontSize * (wide ? 1 : 0.56);
  }
  return width;
}

/** "58%", "16.5%", "7.5%" – one decimal only when needed. */
export function formatPercent(value, total) {
  const v = Number(value) || 0;
  const t = Number(total) || 0;
  if (t <= 0) return '0%';
  return (v / t * 100).toFixed(1).replace(/\.0$/, '') + '%';
}

function isLightColor(hexColor) {
  try {
    const c = d3.color(hexColor);
    if (!c) return false;
    const rgb = c.rgb();
    return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) > 158;
  } catch (err) {
    return false;
  }
}

function colorMap(state, graph, theme, colorMode) {
  const map = {};
  if (colorMode === 'depth' && graph) {
    const byDepth = new Map();
    graph.nodes.forEach(function (n) {
      const list = byDepth.get(n.depth) || [];
      list.push(n);
      byDepth.set(n.depth, list);
    });
    byDepth.forEach(function (nodes, depth) {
      const palette = (theme.depthColors && theme.depthColors[depth]) || theme.colors;
      const offset = (theme.depthColors ? 0 : depth * 3);
      nodes.forEach(function (n, i) {
        map[n.id] = palette[(i + offset) % palette.length];
      });
    });
  } else {
    state.nodes.forEach(function (n, i) {
      map[n.id] = theme.colors[i % theme.colors.length];
    });
  }
  return map;
}

function nodeValue(state, id) {
  let inSum = 0;
  let outSum = 0;
  state.links.forEach(function (l) {
    const v = Math.max(0, Number(l.value) || 0);
    if (l.target === id) inSum += v;
    if (l.source === id) outSum += v;
  });
  return Math.max(inSum, outSum);
}

/** Second label line content (value / percent of max / percent of column). */
function nodeSecondText(n, o, depthTotal, maxValue) {
  if (o.labelMode === 'value') return formatNumber(n.value);
  if (o.labelMode === 'percent') return maxValue ? (n.value / maxValue * 100).toFixed(1) + '%' : '0.0%';
  if (o.labelMode === 'percentColumn') return formatPercent(n.value, depthTotal);
  return '';
}

function runLayout(state, o, width, height, titleH, padLeft, padRight) {
  const nodes = state.nodes.map(function (n) {
    return { id: n.id, name: n.name, sub: n.sub || '' };
  });
  const links = state.links.map(function (l) {
    return { id: l.id, source: l.source, target: l.target, value: Math.max(0, Number(l.value) || 0) };
  });

  const generator = d3.sankey()
    .nodeId(function (d) { return d.id; })
    .nodeAlign(d3[ALIGN[o.align] || 'sankeyJustify'])
    .nodeWidth(o.nodeWidth)
    .nodePadding(o.nodePadding)
    .iterations(o.iterations)
    .extent([[padLeft, o.padTop + titleH], [width - padRight, height - o.padBottom]]);

  if (o.manualOrder) {
    const order = {};
    state.nodes.forEach(function (n, i) { order[n.id] = i; });
    generator.nodeSort(function (a, b) {
      const av = order[a.id] === undefined ? 0 : order[a.id];
      const bv = order[b.id] === undefined ? 0 : order[b.id];
      return av - bv;
    });
  }

  return generator({ nodes: nodes, links: links });
}

/** Width a solid end label block needs for the given column. */
function measureBlockWidth(nodes, o, depthTotal, maxValue) {
  const fs = Number(o.fontSize) || 13;
  let width = 0;
  nodes.forEach(function (n) {
    const second = o.labelMode === 'off' ? '' : nodeSecondText(n, o, depthTotal, maxValue);
    if (second) width = Math.max(width, textWidth(second, fs + 4));
    width = Math.max(width, textWidth(n.name, fs + 1));
    if (o.showSub && n.sub) width = Math.max(width, textWidth(n.sub, Math.max(8.5, fs - 2)));
  });
  return Math.ceil(width + 18);
}

/**
 * Runs the d3-sankey layout for the given state.
 * With block labels the layout is computed twice so the end columns reserve
 * enough horizontal room for their label blocks.
 */
export function computeLayout(state, width, height) {
  const o = state.options;
  const titleH = (o.showTitle !== false && state.title) ? 52 : 18;

  let graph = runLayout(state, o, width, height, titleH, o.padLeft, o.padRight);
  let blockPad = { left: 0, right: 0 };

  if (o.labelStyle === 'block' && graph.nodes.length) {
    let maxDepth = 0;
    const totals = {};
    graph.nodes.forEach(function (n) {
      if (n.depth > maxDepth) maxDepth = n.depth;
      totals[n.depth] = (totals[n.depth] || 0) + n.value;
    });
    let maxValue = 0;
    graph.nodes.forEach(function (n) { if (n.value > maxValue) maxValue = n.value; });
    const leftW = measureBlockWidth(graph.nodes.filter(function (n) { return n.depth === 0; }), o, totals[0], maxValue);
    const rightW = measureBlockWidth(graph.nodes.filter(function (n) { return n.depth === maxDepth; }), o, totals[maxDepth], maxValue);
    const padLeft = Math.max(o.padLeft, leftW + 20);
    const padRight = Math.max(o.padRight, rightW + 20);
    if (padLeft !== o.padLeft || padRight !== o.padRight) {
      graph = runLayout(state, o, width, height, titleH, padLeft, padRight);
    }
    blockPad = { left: leftW, right: rightW };
  }

  return { graph: graph, titleH: titleH, blockPad: blockPad };
}

function buildEndBlock(n, o, theme, side, blockW, color, depthTotal, maxValue, canvasHeight) {
  const fs = Number(o.fontSize) || 13;
  const second = o.labelMode === 'off' ? '' : nodeSecondText(n, o, depthTotal, maxValue);
  const sub = (o.showSub && n.sub) ? n.sub : '';
  const lines = [];
  if (second) lines.push({ text: second, size: fs + 4, weight: 700 });
  lines.push({ text: n.name, size: fs + 1, weight: 700 });
  if (sub) lines.push({ text: sub, size: Math.max(8.5, fs - 2), weight: 400, opacity: 0.82 });

  const gap = 2;
  function stackHeight(arr) {
    return arr.reduce(function (s, l) { return s + l.size * 1.16; }, 0) + gap * Math.max(0, arr.length - 1);
  }

  const nodeH = Math.max(2, n.y1 - n.y0);
  let picked = lines;
  if (stackHeight(lines) + 12 > nodeH) {
    if (lines.length === 3 && stackHeight(lines.slice(0, 2)) + 12 <= nodeH) {
      picked = lines.slice(0, 2);
    } else if (lines.length >= 2 && stackHeight([lines[1]]) + 12 <= nodeH) {
      picked = [lines[1]];
    } else {
      picked = [{ text: n.name, size: Math.max(8.5, Math.min(fs + 1, nodeH * 0.7)), weight: 700 }];
    }
  }

  const contentH = stackHeight(picked);
  const blockH = Math.max(nodeH, contentH + 12);
  const centerY = (n.y0 + n.y1) / 2;
  let blockY = centerY - blockH / 2;
  blockY = Math.max(2, Math.min(blockY, Math.max(2, canvasHeight - blockH - 2)));
  const x = side === 'left' ? n.x0 - 10 - blockW : n.x1 + 10;
  const light = isLightColor(color);
  const textColor = light ? '#2b2018' : '#ffffff';

  let out = '<rect class="label-block" x="' + x + '" y="' + blockY + '" width="' + blockW + '" height="' + blockH + '" rx="2" fill="' + color + '"/>';
  let ty = blockY + (blockH - contentH) / 2;
  picked.forEach(function (line) {
    const lineH = line.size * 1.16;
    out += '<text class="node-label" x="' + (x + 9) + '" y="' + (ty + line.size * 0.92) + '" font-size="' + line.size +
      '" style="font-weight:' + line.weight + '"' + (line.opacity ? ' fill-opacity="' + line.opacity + '"' : '') +
      ' fill="' + textColor + '">' + escapeHtml(line.text) + '</text>';
    ty += lineH + gap;
  });
  return out;
}

function buildInlineLabel(n, o, theme, bg) {
  const fs = Number(o.fontSize) || 13;
  const cy = (n.y0 + n.y1) / 2;
  const width = textWidth(n.name, fs) + 11;
  const height = fs + 7;
  const x = n.x0 - 8 - width;
  const y = cy - height / 2;
  return '<rect class="label-pill" x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="3" fill="' + bg + '" fill-opacity="0.92"/>' +
    '<text class="node-label" x="' + (x + 5.5) + '" y="' + (cy + fs * 0.36) + '" font-size="' + fs +
    '" style="font-weight:500" fill="' + theme.text + '">' + escapeHtml(n.name) + '</text>';
}

function buildTextLabel(n, o, theme, isLast, depthTotal, maxValue) {
  const fs = Number(o.fontSize) || 13;
  const midY = (n.y0 + n.y1) / 2;
  const x = isLast ? n.x0 - 9 : n.x1 + 9;
  const anchor = isLast ? 'end' : 'start';
  const bg = o.background || theme.bg;

  const second = nodeSecondText(n, o, depthTotal, maxValue);
  const sub = (o.showSub && n.sub) ? n.sub : '';
  const lines = [{ text: n.name, size: fs + 0.5, weight: 700, halo: 3 }];
  if (second) lines.push({ text: second, size: Math.max(9, fs - 1), weight: 400, color: theme.sub, halo: 2.5 });
  if (sub) lines.push({ text: sub, size: Math.max(8.5, fs - 2), weight: 400, color: theme.sub, halo: 2.5, opacity: 0.9 });

  const heightOf = function (l) { return l.size * 1.18; };
  const total = lines.reduce(function (s, l) { return s + heightOf(l); }, 0);
  let ty = midY - total / 2;

  let out = '';
  lines.forEach(function (line) {
    const baseline = ty + line.size * 0.88;
    out += '<text class="node-label" x="' + x + '" y="' + baseline + '" text-anchor="' + anchor + '" font-size="' + line.size +
      '" style="font-weight:' + line.weight + '"' + (line.opacity ? ' fill-opacity="' + line.opacity + '"' : '') +
      ' fill="' + (line.color || theme.text) + '" stroke="' + bg + '" stroke-width="' + line.halo +
      '" stroke-linejoin="round" paint-order="stroke">' + escapeHtml(line.text) + '</text>';
    ty += heightOf(line);
  });
  return out;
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
  const fs = Number(o.fontSize) || 13;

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

  const graph = layout && layout.graph ? layout.graph : null;
  const colorById = colorMap(state, graph, theme, o.colorMode);
  const parts = [];

  let maxValue = 0;
  let maxDepth = 0;
  const depthTotals = {};
  if (graph) {
    graph.nodes.forEach(function (n) {
      if (n.value > maxValue) maxValue = n.value;
      depthTotals[n.depth] = (depthTotals[n.depth] || 0) + n.value;
      if (n.depth > maxDepth) maxDepth = n.depth;
    });
  }

  const blockWidths = {};
  if (graph && o.labelStyle === 'block') {
    [0, maxDepth].forEach(function (depth) {
      if (blockWidths[depth]) return;
      const colNodes = graph.nodes.filter(function (n) { return n.depth === depth; });
      blockWidths[depth] = measureBlockWidth(colNodes, o, depthTotals[depth], maxValue);
    });
  }

  parts.push('<defs>');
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

  if (o.showTitle !== false && state.title) {
    parts.push('<text class="chart-title" x="' + o.padLeft + '" y="' + (o.padTop + 19) + '" font-size="' + (fs + 8) +
      '" style="font-weight:700" fill="' + theme.text + '">' + escapeHtml(state.title) + '</text>');
    if (state.subtitle) {
      parts.push('<text class="chart-subtitle" x="' + o.padLeft + '" y="' + (o.padTop + 40) + '" font-size="' + Math.max(9, fs - 1) +
        '" fill="' + theme.sub + '">' + escapeHtml(state.subtitle) + '</text>');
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

    parts.push('<g class="nodes">');
    graph.nodes.forEach(function (n) {
      const color = colorById[n.id] || theme.colors[0];
      const y = n.y0;
      const h = Math.max(2, n.y1 - n.y0);
      const depthTotal = depthTotals[n.depth];

      let out = '<g class="node" data-node-id="' + escapeAttr(n.id) + '" data-name="' + escapeAttr(n.name) + '" data-value="' + n.value + '">';
      out += '<rect class="node-bar" x="' + n.x0 + '" y="' + y + '" width="' + o.nodeWidth + '" height="' + h + '" rx="3" fill="' + color + '"></rect>';
      if (o.labelMode !== 'off') {
        if (o.labelStyle === 'block' && (n.depth === 0 || n.depth === maxDepth)) {
          const side = n.depth === 0 ? 'left' : 'right';
          out += buildEndBlock(n, o, theme, side, blockWidths[n.depth], color, depthTotal, maxValue, height);
        } else if (o.labelStyle === 'block') {
          out += buildInlineLabel(n, o, theme, bg);
        } else {
          out += buildTextLabel(n, o, theme, n.depth === maxDepth, depthTotal, maxValue);
        }
      }
      out += '</g>';
      parts.push(out);
    });
    parts.push('</g>');
  }

  let viewBounds = null;
  if (graph && graph.nodes.length) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    graph.nodes.forEach(function (n) {
      if (n.x0 < x0) x0 = n.x0;
      if (n.x1 > x1) x1 = n.x1;
      if (n.y0 < y0) y0 = n.y0;
      if (n.y1 > y1) y1 = n.y1;
    });
    if (o.showTitle !== false && state.title) y0 = Math.min(y0, o.padTop);
    if (o.labelStyle === 'block') {
      if (blockWidths[0]) x0 -= blockWidths[0] + 12;
      if (blockWidths[maxDepth]) x1 += blockWidths[maxDepth] + 12;
    }
    viewBounds = { x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  return {
    inner: parts.join(''),
    width: width,
    height: height,
    layout: layout,
    error: error,
    viewBounds: viewBounds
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
