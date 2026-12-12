import { buildStandaloneSvg } from './render.js';

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
}

export function downloadText(filename, text, mime) {
  downloadBlob(filename, new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' }));
}

export function downloadJSON(state) {
  downloadText('sankey-data.json', JSON.stringify(state, null, 2), 'application/json');
}

export function stateToCsv(state) {
  const nameOf = {};
  state.nodes.forEach(function (n) { nameOf[n.id] = n.name; });
  const rows = [['source', 'target', 'value'].join(',')];
  state.links.forEach(function (l) {
    rows.push([(nameOf[l.source] || l.source), (nameOf[l.target] || l.target), l.value].join(','));
  });
  return rows.join('\n');
}

export function downloadCSV(state) {
  downloadText('sankey-data.csv', '\ufeff' + stateToCsv(state), 'text/csv');
}

export function downloadSVG(state, size) {
  const svg = buildStandaloneSvg(state, size);
  downloadText('sankey-diagram.svg', svg, 'image/svg+xml');
}

export function downloadPNG(state, size) {
  const svg = buildStandaloneSvg(state, size);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = function () {
    const canvas = document.createElement('canvas');
    canvas.width = size.width * size.scale;
    canvas.height = size.height * size.scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(function (out) {
      if (out) downloadBlob('sankey-diagram.png', out);
    }, 'image/png');
  };
  img.onerror = function () {
    URL.revokeObjectURL(url);
    console.error('PNG export failed');
  };
  img.src = url;
}

export function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise(function (resolve, reject) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      resolve();
    } catch (err) {
      reject(err);
    } finally {
      document.body.removeChild(ta);
    }
  });
}

function detectDelimiter(line) {
  const candidates = [',', '\t', ';', '|'];
  let best = ',';
  let bestCount = 0;
  candidates.forEach(function (d) {
    const count = line.split(d).length - 1;
    if (count > bestCount) { bestCount = count; best = d; }
  });
  return best;
}

function splitLine(line, delimiter) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; }
        else quoted = false;
      } else cur += ch;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === delimiter) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

/**
 * Parses a "source, target, value" table (CSV / TSV) into nodes and links.
 * Header rows are optional; Chinese headers are supported.
 */
export function parseTable(text) {
  const raw = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!raw) throw new Error('数据为空');
  const lines = raw.split('\n').filter(function (l) { return l.trim() !== ''; });
  const delimiter = detectDelimiter(lines[0]);
  const rows = lines.map(function (l) { return splitLine(l, delimiter); });

  let header = null;
  const first = rows[0].map(function (c) { return c.trim().toLowerCase(); });
  const looksLikeHeader = first.some(function (c) { return /source|src|来源|起点|^源$|from/.test(c); }) ||
    first.some(function (c) { return /target|dst|目标|终点|^去向$|to/.test(c); }) ||
    first.some(function (c) { return /value|val|amount|数量|数值|权重|人数/.test(c); });
  if (looksLikeHeader) header = rows.shift().map(function (c) { return c.trim(); });

  let sCol = 0, tCol = 1, vCol = 2;
  if (header) {
    const findCol = function (re) {
      for (let i = 0; i < header.length; i++) if (re.test(header[i].toLowerCase())) return i;
      return -1;
    };
    const s = findCol(/source|src|来源|起点|^源$|from/);
    const t = findCol(/target|dst|目标|终点|^去向$|to/);
    const v = findCol(/value|val|amount|数量|数值|权重|人数/);
    if (s >= 0) sCol = s;
    if (t >= 0) tCol = t;
    if (v >= 0) vCol = v;
  }

  const nodes = [];
  const links = [];
  const idByName = {};
  function nodeId(rawName) {
    let name = String(rawName).trim();
    let sub = '';
    if (name.indexOf('|') >= 0) {
      const chunks = name.split('|');
      name = chunks[0].trim();
      sub = chunks.slice(1).join('|').trim();
    }
    if (!idByName[name]) {
      const id = 'n' + (nodes.length + 1);
      idByName[name] = id;
      nodes.push({ id: id, name: name, sub: sub });
    }
    return idByName[name];
  }

  rows.forEach(function (row, i) {
    const sName = row[sCol];
    const tName = row[tCol];
    if (sName === undefined || tName === undefined) return;
    const s = String(sName).trim();
    const t = String(tName).trim();
    if (!s || !t) return;
    let value = 1;
    if (vCol < row.length) {
      const cleaned = String(row[vCol]).replace(/[^0-9.\-]/g, '');
      const parsed = parseFloat(cleaned);
      if (isFinite(parsed) && parsed > 0) value = parsed;
    }
    links.push({ id: 'l' + (i + 1), source: nodeId(s), target: nodeId(t), value: value });
  });

  if (!links.length) throw new Error('未解析到有效的“源, 目标, 数值”数据');
  return { nodes: nodes, links: links };
}

export function buildShareURL(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return location.origin + location.pathname + '#d=' + b64;
}

export function readShareHash(hash) {
  if (!hash) return null;
  const match = /[#&]d=([A-Za-z0-9\-_]+)/.exec(hash);
  if (!match) return null;
  try {
    const b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - b64.length % 4) % 4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

export function readFileText(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () { resolve(String(reader.result || '')); };
    reader.onerror = function () { reject(reader.error || new Error('文件读取失败')); };
    reader.readAsText(file, 'utf-8');
  });
}
