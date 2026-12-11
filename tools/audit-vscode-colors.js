'use strict';

/**
 * Audits the mix theme against "what Darcula actually renders".
 *
 * Both themes are extensions, so any colour id Darcula does not define is
 * resolved by VS Code from its own registry (hardcoded literals, references to
 * other ids, or transforms such as lighten()/makeOpaque()). Those computed
 * values are what the user's colour picker sees, and they are what the mix must
 * reproduce for "same UI, different lexer" to hold.
 *
 * The script therefore:
 *   1. scrapes every registered colour id + its `dark` default out of the
 *      installed VS Code bundle,
 *   2. resolves every id twice - once with Darcula's colours as the theme, once
 *      with the mix theme's colours - applying VS Code's own colour transforms,
 *   3. reports the ids whose final colour differs.
 *
 * Usage:
 *   node tools/audit-vscode-colors.js                 # report every difference
 *   node tools/audit-vscode-colors.js --id=<colour.id>  # inspect a single id
 *   node tools/audit-vscode-colors.js --strict        # exit 1 on undeclared diffs
 *
 * Since 1.0.5 the theme file is hand-maintained, so "the mix overrides a key"
 * is a normal state: those rows are labelled `overridden`. Only ids missing
 * from tools/overrides.js AND agreeing with neither the intentional list nor the
 * text layer are worth a look - `--strict` turns that into a failure.
 */

const fs = require('fs');
const path = require('path');
const { readJSONC } = require('./jsonc.js');
const { BRACKET_COLORS, LEXER_LAYER } = require('./overrides.js');

/* ------------------------------------------------------------------ *
 * colour helpers (mirroring vs/platform/theme/common/colorUtils.ts)   *
 * ------------------------------------------------------------------ */

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2, d = max - min;
  let h = 0, s = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

function hslToRgb({ h, s, l }) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb;
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return {
    r: Math.round((rgb[0] + m) * 255),
    g: Math.round((rgb[1] + m) * 255),
    b: Math.round((rgb[2] + m) * 255),
  };
}

const parse = (hex) => {
  let h = String(hex).trim().replace(/^#/, '');
  // VS Code's literals are sometimes 3/4 digit shorthand (#888, #0000)
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
    a: h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
  };
};

const toHex = (c) => {
  const h = (v) => Math.round(v).toString(16).padStart(2, '0');
  return '#' + h(c.r) + h(c.g) + h(c.b) + (c.a < 1 ? h(c.a * 255) : '');
};

const darken = (c, f) => { const hsl = rgbToHsl(c); hsl.l -= hsl.l * f; return { ...hslToRgb(hsl), a: c.a }; };
const lighten = (c, f) => { const hsl = rgbToHsl(c); hsl.l += hsl.l * f; return { ...hslToRgb(hsl), a: c.a }; };
const withAlpha = (c, a) => ({ ...c, a: clamp01(a) });
const mixColors = (a, b, ratio) => ({
  r: Math.round(a.r * ratio + b.r * (1 - ratio)),
  g: Math.round(a.g * ratio + b.g * (1 - ratio)),
  b: Math.round(a.b * ratio + b.b * (1 - ratio)),
  a: 1,
});
const over = (fg, bg) => ({
  r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)),
  g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)),
  b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)),
  a: 1,
});

const dist = (a, b) => Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);

/* ------------------------------------------------------------------ *
 * 1. scrape the registry out of the VS Code bundle                     *
 * ------------------------------------------------------------------ */

function findBundle() {
  const roots = [
    path.join(process.env.LOCALAPPDATA || '', 'Programs/Microsoft VS Code'),
    'C:/Program Files/Microsoft VS Code',
  ];
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory() || !/^[0-9a-f]{8,}$/.test(entry.name)) continue;
      const file = path.join(root, entry.name, 'resources/app/out/vs/workbench/workbench.desktop.main.js');
      if (fs.existsSync(file)) return file;
    }
  }
  throw new Error('VS Code bundle not found');
}

function scanExpr(text, from) {
  // returns the end index of the expression starting at `from`
  let depth = 0;
  let i = from;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      i++;
      while (i < text.length && text[i] !== quote) i += text[i] === '\\' ? 2 : 1;
      i++;
      continue;
    }
    if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) {
      if (depth === 0) return i;
      depth--;
    } else if (ch === ',' && depth === 0) return i;
    i++;
  }
  return i;
}

function scrapeRegistry(bundle) {
  const text = fs.readFileSync(bundle, 'utf8');
  const registrations = new Map(); // id -> dark default expression
  const idOf = new Map(); // variable name -> id

  const re = /([A-Za-z_$][\w$]*)=Ie\("([A-Za-z0-9_.]+)"/g;
  let m;
  while ((m = re.exec(text))) if (!idOf.has(m[1])) idOf.set(m[1], m[2]);

  let idx = 0;
  while ((idx = text.indexOf('Ie("', idx + 1)) >= 0) {
    const idStart = idx + 4;
    const idEnd = text.indexOf('"', idStart);
    const id = text.slice(idStart, idEnd);
    if (!/^[A-Za-z][\w.]*$/.test(id)) continue;
    if (text[idEnd + 1] !== ',') continue;

    const specStart = idEnd + 2;
    const specEnd = scanExpr(text, specStart);
    const spec = text.slice(specStart, specEnd).trim();
    if (!spec || spec === 'null') continue;

    // object spec -> take the `dark` branch, otherwise the whole spec is the dark value
    let dark = spec;
    if (spec.startsWith('{')) {
      const dm = /(?:^|[{,])\s*dark\s*:/.exec(spec);
      if (!dm) continue;
      const valueStart = dm.index + dm[0].length;
      const valueEnd = spec.indexOf(',', scanExpr(spec, valueStart));
      dark = spec.slice(valueStart, valueEnd === -1 ? spec.length : valueEnd).trim();
      dark = dark.replace(/\}$/, '').trim();
    }
    registrations.set(id, dark);
  }
  return { registrations, idOf };
}

/* ------------------------------------------------------------------ *
 * 2. evaluate a spec expression into a small transform tree            *
 * ------------------------------------------------------------------ */

const RGBA = (r, g, b, a = 1) => ({ __rgba: { r, g, b, a } });
const COLOR_CONST = (c) => ({ __rgba: c });

function makeSandbox(idOf) {
  const helpers = {
    gI: (value, factor) => ({ op: 1, value, factor }),
    Ym: (value, factor) => ({ op: 0, value, factor }),
    fo: (value, factor) => ({ op: 2, value, factor }),
    LBo: (value, opacity) => ({ op: 8, value, opacity }),
    r0: (value, background) => ({ op: 3, value, background }),
    vz: (...values) => ({ op: 4, values }),
    _et: (color) => ({ op: 9, color }),
    Eue: (cond, then, els) => ({ op: 6, if: cond, then, else: els }),
    NBo: (value, background, factor, transparency) => ({ op: 5, value, background, factor, transparency }),
    // must be a plain function: the bundle uses `new ro(...)` for RGBA literals
    ro: Object.assign(function RgbaValue(r, g, b, a = 1) { return { r, g, b, a }; }, {}),
    pt: Object.assign(
      function Color(rgba) { return { __rgba: rgba }; },
      {
        black: COLOR_CONST({ r: 0, g: 0, b: 0, a: 1 }),
        white: COLOR_CONST({ r: 255, g: 255, b: 255, a: 1 }),
        transparent: COLOR_CONST({ r: 0, g: 0, b: 0, a: 0 }),
        red: COLOR_CONST({ r: 255, g: 0, b: 0, a: 1 }),
        blue: COLOR_CONST({ r: 0, g: 0, b: 255, a: 1 }),
      }
    ),
    ce: Object.assign(function ColorId(id) { return { __id: id }; }, {}),
  };

  const scope = new Proxy(
    {},
    {
      has: () => true,
      get(_t, key) {
        if (key === Symbol.unscopables) return undefined;
        if (key in helpers) return helpers[key];
        if (idOf.has(key)) return { __id: idOf.get(key) };
        return { __unknown: String(key) };
      },
    }
  );

  return (expr) => new Function('__scope', `with (__scope) { return (${expr}); }`)(scope);
}

/* ------------------------------------------------------------------ *
 * 3. resolve ids the way VS Code does                                  *
 * ------------------------------------------------------------------ */

function makeResolver(registrations, themeColors) {
  const cache = new Map();

  const resolveId = (id, seen = new Set()) => {
    if (themeColors[id]) return parse(themeColors[id]);
    if (cache.has(id)) return cache.get(id);
    if (seen.has(id)) return null;
    seen.add(id);
    const value = evaluate(registrations.get(id), seen);
    cache.set(id, value);
    return value;
  };

  const evaluate = (node, seen) => {
    if (node === null || node === undefined) return null;
    if (typeof node === 'string') {
      if (node.startsWith('#')) return parse(node);
      return registrations.has(node) ? resolveId(node, seen) : null;
    }
    if (node.__rgba) return { ...node.__rgba };
    if (node.__id) return resolveId(node.__id, seen);
    if (node.__unknown) return null;

    switch (node.op) {
      case 0: {
        const c = evaluate(node.value, seen);
        return c ? darken(c, node.factor) : null;
      }
      case 1: {
        const c = evaluate(node.value, seen);
        return c ? lighten(c, node.factor) : null;
      }
      case 2: {
        const c = evaluate(node.value, seen);
        return c ? withAlpha(c, c.a * node.factor) : null;
      }
      case 3: {
        const c = evaluate(node.value, seen);
        if (!c) return null;
        const bg = evaluate(node.background, seen);
        return bg && c.a < 1 ? over(c, bg) : c;
      }
      case 4: {
        for (const v of node.values) {
          const c = evaluate(v, seen);
          if (c) return c;
        }
        return null;
      }
      case 6: {
        const cond = evaluate(node.if, seen);
        return evaluate(cond ? node.then : node.else, seen);
      }
      case 7: {
        const a = evaluate(node.value, seen);
        const b = evaluate(node.with, seen);
        return a && b ? mixColors(a, b, node.ratio) : null;
      }
      case 8: {
        const c = evaluate(node.value, seen);
        return c ? withAlpha(c, node.opacity) : null;
      }
      case 9:
        return resolveId(node.color, seen);
      default:
        return null; // unsupported transform (rare) -> skip, never guess
    }
  };

  return resolveId;
}

/* ------------------------------------------------------------------ *
 * 4. run the audit                                                    *
 * ------------------------------------------------------------------ */

const HOME = process.env.USERPROFILE || process.env.HOME;
const DARUCLA = path.join(
  HOME, '.vscode/extensions/anan.jetbrains-darcula-theme-1.3.6/themes/JetBrains Darcula Theme-color-theme.json'
);
const MIX = path.join(__dirname, '..', 'darcula-onedark-mix/themes/Darcula-One-Dark-Pro-Mix-color-theme.json');

const bundle = findBundle();
const { registrations, idOf } = scrapeRegistry(bundle);
const evalSpec = makeSandbox(idOf);

// pre-evaluate the scraped expressions into transform trees
const trees = new Map();
for (const [id, expr] of registrations) {
  try {
    trees.set(id, evalSpec(expr));
  } catch {
    trees.set(id, null);
  }
}
const evaluateTree = makeResolver(trees, {}); // placeholder, replaced below

const darcula = readJSONC(DARUCLA).colors;
const mix = JSON.parse(fs.readFileSync(MIX, 'utf8')).colors;

const resolveDarcula = makeResolver(trees, darcula);
const resolveMix = makeResolver(trees, mix);

const INTENTIONAL = new Set([...Object.keys(BRACKET_COLORS), ...Object.keys(LEXER_LAYER)]);
const LEXER_FG = parse(LEXER_LAYER['editor.foreground']);
const showAll = process.argv.includes('--all');
const focusArg = process.argv.find((a) => a.startsWith('--id='));
const rows = [];
for (const id of trees.keys()) {
  const a = resolveDarcula(id);
  const b = resolveMix(id);
  if (!a || !b) continue;
  const da = toHex(a).toUpperCase();
  const db = toHex(b).toUpperCase();
  if (da === db) continue;
  let why = 'overridden';
  if (INTENTIONAL.has(id)) why = 'intentional';
  else if (dist(LEXER_FG, b) <= 12) why = 'text-layer';
  rows.push({ id, darcula: da, mix: db, d: dist(a, b), why, definedInMix: id in mix });
}
rows.sort((x, y) => y.d - x.d || x.id.localeCompare(y.id));

const overridden = rows.filter((r) => r.why === 'overridden');
const strict = process.argv.includes('--strict');
console.log(
  `registry ids: ${trees.size} | differences: ${rows.length} | intentional: ${rows.filter((r) => r.why === 'intentional').length}` +
    ` | text-layer: ${rows.filter((r) => r.why === 'text-layer').length} | overridden: ${overridden.length}\n`
);
console.log('Δ   darcula    mix        key                                            why');
const shown = showAll ? rows : rows;
for (const r of shown) {
  console.log(`${String(r.d.toFixed(0)).padStart(3)}  ${r.darcula.padEnd(10)} ${r.mix.padEnd(10)} ${r.id.padEnd(46)} ${r.why}`);
}
if (focusArg) {
  const id = focusArg.slice('--id='.length);
  const a = resolveDarcula(id);
  const b = resolveMix(id);
  console.log(`\n[id] ${id}`);
  console.log(`  registration : ${registrations.get(id)}`);
  console.log(`  tree         : ${JSON.stringify(trees.get(id))}`);
  console.log(`  darcula      : ${a ? toHex(a) : 'undefined'}`);
  console.log(`  mix          : ${b ? toHex(b) : 'undefined'}`);
  console.log(`  in mix file  : ${id in mix ? mix[id] : 'no'}`);
}
if (strict && overridden.length) {
  console.error(`\n[fail] ${overridden.length} declared-by-theme colour id(s) differ from what Darcula renders`);
  process.exit(1);
}
console.log(`\n[ok] ${rows.length} difference(s): ${rows.filter((r) => r.why === 'intentional').length} intentional, ` +
  `${rows.filter((r) => r.why === 'text-layer').length} text-layer, ${overridden.length} overridden by the theme`);
void evaluateTree;
