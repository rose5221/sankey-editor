/**
 * Headless smoke test: loads the vendored d3 + d3-sankey UMD bundles into the
 * current realm, then exercises the layout / export / CSV parsing code paths.
 * Run with: node scripts/smoke-test.mjs
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '..');

const vendor = fs.readFileSync(path.join(rootDir, 'vendor/d3.min.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(rootDir, 'vendor/d3-sankey.min.js'), 'utf8');
vm.runInThisContext(vendor, { filename: 'vendor-bundle.js' });

const { buildChartContent, buildStandaloneSvg } = await import('../js/render.js');
const { SAMPLES } = await import('../js/samples.js');
const { normalizeState, validateState, hasCycle } = await import('../js/state.js');
const { parseTable } = await import('../js/io.js');

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log('  ok   ' + name);
  } else {
    failures++;
    console.log('  FAIL ' + name + (detail ? ' -> ' + detail : ''));
  }
}

console.log('d3 version:', globalThis.d3 && globalThis.d3.version);
check('d3 global loaded', !!(globalThis.d3 && globalThis.d3.sankey));

for (const key of Object.keys(SAMPLES)) {
  const state = normalizeState(SAMPLES[key]);
  const content = buildChartContent(state, { width: 1600, height: 900 });
  const svg = buildStandaloneSvg(state, { width: 1600, height: 900, scale: 2 });
  const graph = content.layout && content.layout.graph;
  console.log('\nsample: ' + key + ' (' + state.nodes.length + ' nodes, ' + state.links.length + ' links)');
  if (!state.nodes.length) {
    check('empty sample renders without error', !content.error && !graph);
    continue;
  }
  check('layout succeeded', !!graph && !content.error, content.error || '');
  if (!graph) continue;
  check('every node has coordinates', graph.nodes.every(n => isFinite(n.x0) && isFinite(n.y0) && isFinite(n.y1)));
  check('every link has a width', graph.links.every(l => isFinite(l.width) && l.width > 0));
  check('node rects are drawn with a positive width', (svg.match(/<rect x="[^"]+" y="[^"]+" width="([\d.]+)"/g) || []).every(function (m) { return Number(/width="([\d.]+)"/.exec(m)[1]) > 0; }));
  check('no NaN in svg', svg.indexOf('NaN') === -1);
  check('svg contains link paths', (svg.match(/class="link"/g) || []).length === state.links.length);
  check('svg contains node groups', (svg.match(/class="node"/g) || []).length === state.nodes.length);
  check('svg is well formed start', svg.startsWith('<svg') && svg.endsWith('</svg>'));
  check('scale applied to svg size', svg.indexOf('width="3200"') !== -1);
  check('validation passes', validateState(state).level !== 'error', validateState(state).message);
}

console.log('\nCSV parsing');
const parsed = parseTable('来源,去向,数值\n地铁,办公区,320\n公交,研发楼,120\n地铁,办公区,80');
check('header detected', parsed.nodes.length === 4 && parsed.links.length === 3, JSON.stringify(parsed.nodes));
check('values parsed', parsed.links[0].value === 320);
check('duplicate source merged', parsed.nodes[0].name === '地铁');
check('links reference node ids', parsed.links[0].source === parsed.nodes[0].id);

const noHeader = parseTable('A,B,10\nC,D,20');
check('headerless table works', noHeader.links.length === 2 && noHeader.nodes.length === 4);

console.log('\ncycle detection');
const cyclic = normalizeState({
  nodes: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }],
  links: [
    { source: 'a', target: 'b', value: 1 },
    { source: 'b', target: 'c', value: 1 },
    { source: 'c', target: 'a', value: 1 }
  ]
});
check('cycle detected', hasCycle(cyclic));
const cyclicRender = buildChartContent(cyclic, { width: 800, height: 600 });
check('cyclic data reports an error', !!cyclicRender.error, cyclicRender.error || '');

console.log('\n' + (failures ? failures + ' CHECK(S) FAILED' : 'ALL CHECKS PASSED'));
process.exit(failures ? 1 : 0);
