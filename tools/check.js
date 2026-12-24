// Checks every page in content/: required parts, length limits, diagram names, plots and code.
// Errors stop the build; warnings (shown with --warn) mark text that may not fit on a small screen.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

// load the chapters the same way the page does
const ctx = { console, matchMedia: () => ({ matches: false }) };
const chapters = fs.readdirSync(path.join(ROOT, 'content')).sort();
const code = ['src/base.js', 'src/outline.js', 'src/terms.js', 'src/math.js', 'src/formula.js', 'src/scenes.js', 'src/figures.js', ...chapters.map(f => 'content/' + f)].map(read).join('\n');
vm.runInNewContext(`(() => {\n${code}\nthis.G = { LES, MODS, TERMS_X, KIND, Formula };\n})()`, ctx);
const { LES, MODS, TERMS_X, KIND, Formula } = ctx.G;

const errors = [], warnings = [];
const text = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const badges = s => [...String(s || '').matchAll(/data-k="(\d)"/g)].map(m => +m[1]);
const EDGE = ['', 'go', 'both', 'back', 'slow', 'cut', 'off'];
const ITEM = ['area', 'line', 'bar', 'vx', 'hy', 'dot', 'cell', 'band', 'out', 'sc', 'txt'];

function checkPage(page, where) {
  const error = m => errors.push(`${where}: ${m}`), warn = m => warnings.push(`${where}: ${m}`);
  const limit = (name, s, max) => s && text(s).length > max && warn(`${name} is ${text(s).length} characters (limit ${max})`);
  for (const part of ['t', 'one', 'num', 'fx']) if (!page[part]) return error(`missing ${part}`);
  if (!page.fig && !page.an && !page.plot) return error('missing a figure: an, fig or plot');
  limit('title', page.t, 40);
  limit('one', page.one, 340);
  limit('fx', page.fx, page.k ? 560 : 440);
  limit('say', page.say, 260);
  limit('num.h', page.num.h, 90);

  // a number is illustrative, cited, or plain arithmetic
  const { il, src, calc } = page.num;
  if (!il && !src && !calc) error('num needs il:1 (illustrative), src:[label, url] (cited) or calc:1 (arithmetic)');
  if (src && !/^https:\/\//.test(src[1])) error('num.src must be an https link');

  // numbered parts on the left (diagram, text, plot); each needs a block in the code
  const left = new Set([...badges(page.num.h), ...badges(page.one), ...badges(page.fx)]);
  if (page.num.f) try { badges(Formula(page.num)).forEach(k => left.add(k)) } catch (e) { error(e.message) }
  if (page.fig) checkFigure(page.fig, left, error, warn);
  if (page.an) try { checkScene(page.an, left) } catch (e) { error('animation: ' + e.message) }
  if (page.plot) try { checkPlot(page.plot, left) } catch (e) { error('plot: ' + e.message) }
  if (page.code) checkCode(page.code.src, left, error, warn);
}

function checkFigure(fig, left, error, warn) {
  const ids = new Set();
  for (const [id, col, row, title, sub, state, kind, k] of fig.n) {
    if (ids.has(id)) error(`two nodes are called ${id}`);
    ids.add(id);
    if (!(col >= 0 && col < fig.c && row >= 0 && row < fig.r)) error(`node ${id} is outside the ${fig.c}×${fig.r} grid`);
    if (!['', 'on', 'hot', 'dim'].includes(state || '')) error(`node ${id} has state "${state}"`);
    if (kind && !KIND[kind]) error(`node ${id} has kind "${kind}"`);
    if (title.length > 16) warn(`node title "${title}" is over 16 characters`);
    if (sub && sub.length > 22) warn(`node text "${sub}" is over 22 characters`);
    if (k) left.add(k);
  }
  for (const [from, to, mode, , label] of fig.e) {
    if (!ids.has(from) || !ids.has(to)) error(`edge ${from}→${to} names a missing node`);
    if (!EDGE.includes(mode || '')) error(`edge ${from}→${to} has mode "${mode}"`);
    if (label && label.length > 18) warn(`edge label "${label}" is over 18 characters`);
  }
}

// draw the plot at its start values, at both ends of every slider and at every option
function checkPlot(plot, left) {
  if (!plot.alt) throw Error('alt text missing');
  const inputs = plot.in || [], start = { ...plot.fix, ...Object.fromEntries(inputs.map(x => [x.k, x.opts ? x.opts[x.v][0] : x.v])) };
  // a page shows at most two controls at a time
  const always = inputs.filter(x => !x.on).length, some = inputs.filter(x => x.on).map(x => String(x.on));
  if (always + Math.max(0, ...some.map(k => some.filter(s => s === k).length)) > 2) throw Error('more than two controls at once');
  const runs = [start, ...inputs.flatMap(x => (x.opts ? x.opts.map(o => o[0]) : [x.min, x.max]).map(v => ({ ...start, [x.k]: v })))];
  for (const values of runs) {
    for (const item of plot.d(values)) {
      if (!ITEM.includes(item.k)) throw Error(`unknown item "${item.k}"`);
      const nums = [item.x, item.y, item.w, item.h, item.v, item.y0, ...(item.p || []).flat()].filter(v => v !== undefined && typeof v !== 'string');
      if (!nums.every(Number.isFinite)) throw Error(`${item.k} has a value that is not a number at ${JSON.stringify(values)}`);
      if (typeof item.c === 'number') left.add(item.c);
    }
    if (plot.out && /undefined|Infinity|<b>NaN|NaN<\/b>/.test(plot.out(values))) throw Error(`result line is broken at ${JSON.stringify(values)}`);
  }
}

// draw the animation at several moments, on a wide and a narrow screen, for every option
function checkScene(scene, left) {
  if (!scene.alt) throw Error('alt text missing');
  if (scene.still) scene = { ...scene, end: () => 1, draw: (t, W, H) => scene.still(W, H) };
  const inputs = scene.in || [], start = Object.fromEntries(inputs.map(x => [x.k, x.opts[x.v][0]]));
  for (const values of [start, ...inputs.flatMap(x => x.opts.map(o => ({ ...start, [x.k]: o[0] })))])
    for (const width of [480, 330]) for (let i = 0; i <= 20; i++) {
      const t = scene.end(values) * i / 20, height = scene.h(width, values);
      const svg = (scene.bg ? scene.bg(width, height, values, scene.phase(t)) : '') + scene.draw(t, width, height, values);
      if (/="[^"]*(NaN|undefined|Infinity)|>undefined</.test(svg)) throw Error(`broken drawing at ${t} ${JSON.stringify(values)}`);
      badges(svg).forEach(k => left.add(k));
    }
}

function checkCode(src, left, error, warn) {
  const blocks = new Set();
  src.split('\n').forEach((line, i) => {
    const m = line.match(/^(\d)\|/);
    if (m) blocks.add(+m[1]);
    if (line.length - (m ? 2 : 0) > 61) error(`code line ${i + 1} is over 61 characters`);
  });
  for (const k of blocks) if (!left.has(k)) warn(`code block ${k} has no matching ${k} on the left`);
  for (const k of left) if (!blocks.has(k)) warn(`${k} on the left has no code block`);
}

for (const { n } of MODS) {
  if (!LES[n]) errors.push(`chapter ${n} has no file in content/`);
  else LES[n].cs.forEach((page, i) => checkPage(page, `${n}.${i + 1} ${page.t}`));
}
// worked examples: every step filled in, four follow-ups, and every full design question has its own answer
const { EX, QS } = vm.runInNewContext(`(() => {\n${code}\n${read('src/reference.js')}\n${read('src/examples.js')}\nreturn { EX, QS } })()`, { console, matchMedia: ctx.matchMedia });
EX.forEach((x, i) => {
  const where = `example ${x.t}`, q = QS.find(r => r[0] === x.q);
  if (x.s.length !== 7 || x.sub.length !== 7) errors.push(`${where}: needs 7 steps and 7 keywords`);
  if (x.flow.length > 8) errors.push(`${where}: the strip has room for 8 stages`);
  if (x.fu.length !== 4) errors.push(`${where}: needs 4 follow-ups`);
  if (!q || q[3] !== `#/x/${i}`) errors.push(`${where}: practice question ${x.q} does not link to it`);
  for (const [ask, answer, page] of x.fu) {
    const [, n, j] = page.split('/');
    if (!LES[n] || !LES[n].cs[j - 1]) errors.push(`${where}: "${ask}" links to missing page ${page}`);
    if (answer.length > 450) warnings.push(`${where}: the answer to "${ask}" is ${answer.length} characters (limit 450)`);
  }
});
QS.forEach((q, i) => {
  if (q[0] !== i + 1) errors.push(`practice question ${i + 1} has number ${q[0]}`);
  if (q[1] === 'Full design' && !q[3].startsWith('#/x/')) errors.push(`practice question ${q[0]} has no worked example`);
});
// links between pages
for (const [, n, j] of (code + read('src/reference.js')).matchAll(/#\/c\/(\d+)\/(\d+)/g))
  if (!LES[n] || !LES[n].cs[j - 1]) errors.push(`link to missing page ${n}.${j}`);
for (const [re, meaning] of TERMS_X) { new RegExp(re); if (meaning.length > 170) warnings.push(`meaning of "${re}" is over 170 characters`) }

errors.forEach(m => console.log('error  ' + m));
if (process.argv.includes('--warn')) warnings.forEach(m => console.log('warn   ' + m));
process.exit(errors.length ? 1 : 0);
