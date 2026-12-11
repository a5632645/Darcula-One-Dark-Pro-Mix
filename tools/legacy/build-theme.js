'use strict';

/**
 * DEPRECATED / ARCHIVED (1.0.5).
 *
 * The theme file is now the single source of truth and is edited by hand,
 * one colour id at a time:
 *
 *     darcula-onedark-mix/themes/Darcula-One-Dark-Pro-Mix-color-theme.json
 *
 * Running this script would overwrite those manual edits, so it refuses to
 * work unless explicitly forced. It is kept only as a record of how the
 * initial 275 extra keys were derived from the Darcula palette (1.0.0-1.0.2).
 *
 *   node tools/legacy/build-theme.js --i-understand-this-overwrites-manual-edits
 */

/**
 * Builds the "Darcula x One Dark Pro" colour theme.
 *
 *   UI colours        -> taken from the JetBrains Darcula theme (Anan.jetbrains-darcula-theme)
 *                        and extended over the whole VS Code colour-key surface using
 *                        only Darcula-palette values / tints of them.
 *   Lexer colours     -> taken verbatim from One Dark Pro (zhuangtongfa.material-theme):
 *                        tokenColors, semanticTokenColors and the bracket/match accents
 *                        that belong to the syntax layer.
 *
 * The generator is deterministic: re-running it reproduces the theme byte for byte.
 */

const fs = require('fs');
const path = require('path');
const { readJSONC } = require('../jsonc.js');
const { BRACKET_COLORS, LEXER_LAYER } = require('../overrides.js');

const HOME = process.env.USERPROFILE || process.env.HOME;
const EXT = path.join(HOME, '.vscode', 'extensions');
const DARUCLA_FILE = path.join(
  EXT,
  'anan.jetbrains-darcula-theme-1.3.6',
  'themes',
  'JetBrains Darcula Theme-color-theme.json'
);
const ONEDARK_FILE = path.join(
  EXT,
  'zhuangtongfa.material-theme-3.20.7',
  'themes',
  'OneDark-Pro.json'
);

const OUT_DIR = path.join(__dirname, '..', 'darcula-onedark-mix');
const OUT_THEME = path.join(OUT_DIR, 'themes', 'Darcula-One-Dark-Pro-Mix-color-theme.json');

/* ------------------------------------------------------------------ *
 * 1. Darcula palette (every value below appears in the Darcula theme) *
 * ------------------------------------------------------------------ */

const D = {
  // surfaces
  bgEditor: '#2B2B2B',
  bgPanel: '#3C3F41',
  bgWidget: '#313335',
  bgDeep: '#27292A',
  bgInput: '#45494A',
  bgSelection: '#264F78',
  bgListSelection: '#4B6EAF',
  // borders
  border: '#323232',
  borderStrong: '#505050',
  borderFaint: '#464646',
  // VS Code computes surface.border as 15% #CCCCCC over surface.background;
  // with Darcula's #3C3F41 panel that lands exactly on #515455, and
  // editor.border / modernPanel.border / modernActivityBar.border inherit it.
  borderSurface: '#515455',
  // VS Code hardcodes peekViewResult.background to #252526 and paints the
  // walkthrough's embedded editor with 40% black; Darcula inherits both,
  // so parity means reproducing them literally.
  peekResult: '#252526',
  shade40: '#00000066',
  // editorHoverWidget.statusBarBackground = lighten(editorWidget.background, .2);
  // with Darcula's #313335 that is #3B3D40 (VS Code lightens proportionally: l + l*f).
  hoverStatusBar: '#3B3D40',
  // text
  fgEditor: '#A9B7C6',
  fgUi: '#BBBBBB',
  fgStrong: '#D3D3D3',
  fgBright: '#F0F0F0',
  fgDim: '#808080',
  fgDimmer: '#606366',
  fgFaint: '#6D6D6D',
  // hues taken from Darcula token colours
  blue: '#4B6EAF',
  blueBright: '#4787C9',
  link: '#287BDE',
  info: '#6897BB',
  orange: '#CC7832',
  yellow: '#BBB529',
  gold: '#FFC66D',
  green: '#6A8759',
  greenBright: '#A5C261',
  teal: '#20999D',
  purple: '#9876AA',
  violet: '#8888C6',
  red: '#FF6B68',
  magenta: '#B200B2',
  white: '#FFFFFF',
};

// tints of the palette above (used for translucent overlays)
const a = (hex, alpha) => hex + alpha;

/* ------------------------------------------------------------------ *
 * 2. One Dark Pro palette (lexer colours)                            *
 * ------------------------------------------------------------------ */

const O = {
  fg: '#abb2bf',
  comment: '#7f848e',
  dim: '#5c6370',
  red: '#e06c75',
  orange: '#d19a66',
  yellow: '#e5c07b',
  green: '#98c379',
  cyan: '#56b6c2',
  blue: '#61afef',
  purple: '#c678dd',
};

/* ------------------------------------------------------------------ *
 * 3. The UI layer is Darcula's, verbatim - on purpose                 *
 *                                                                    *
 *    Darcula only defines 76 colour ids. Every other id is resolved   *
 *    by VS Code from its own registry (hardcoded literals such as     *
 *    #5A1D1D for invalid input, or computed values such as           *
 *    surface.border = 15% foreground over surface.background).       *
 *    Those computed values ARE Darcula's look, so the mix must not    *
 *    invent replacements: leaving the id undefined makes VS Code      *
 *    resolve it exactly as it does for Darcula, today and in future   *
 *    VS Code versions alike.                                         *
 *                                                                    *
 *    tools/audit-vscode-colors.js verifies that promise by resolving  *
 *    every registered id under both themes and diffing the results.   *
 * ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ *
 * 4. The single deliberate deviation                                  *
 *                                                                    *
 *    editor.foreground is the colour of every token the lexer does    *
 *    not classify, i.e. the bottom layer of the syntax highlighting.  *
 *    Darcula uses #A9B7C6 there while One Dark Pro's own rules fall   *
 *    back to #ABB2BF - two greys that show up side by side in the     *
 *    same file. Keeping the whole text layer on One Dark Pro is the   *
 *    only way to make "lexer colours come from One Dark Pro" literal. *
 * ------------------------------------------------------------------ */

// every deviation lives in tools/overrides.js so that the build script and the
// audit script can never disagree about what is intentional
const UI_OVERRIDES = LEXER_LAYER; // ids Darcula defines, values we replace
const UI_ADDITIONS = BRACKET_COLORS; // ids Darcula (and VS Code) leave unusable

/* ------------------------------------------------------------------ *
 * 5. Token rules One Dark Pro does not cover                         *
 *    Darcula defines ~47 extra language rules; VS Code applies the    *
 *    last matching rule, so they are appended *after* the One Dark    *
 *    Pro list, with One Dark Pro hues mapped onto the same roles.     *
 * ------------------------------------------------------------------ */

const TOKEN_PATCHES = [
  {
    name: 'string quotes',
    scope: ['punctuation.definition.string.begin', 'punctuation.definition.string.end'],
    settings: { foreground: O.green },
  },
  {
    name: 'C/C++ preprocessor directive',
    scope: ['keyword.control.directive.pragma.cpp', 'keyword.control.directive.include.cpp'],
    settings: { foreground: O.purple },
  },
  {
    name: 'CPP class name',
    scope: ['entity.name.type.cpp', 'meta.qualified_type.cpp'],
    settings: { foreground: O.yellow },
  },
  {
    name: 'js variable definition',
    scope: 'meta.definition.variable.js',
    settings: { foreground: O.red },
  },
  {
    name: 'js variable property',
    scope: ['support.variable.property.js', 'variable.other.property.js'],
    settings: { foreground: O.red },
  },
  {
    name: 'js arrow function',
    scope: 'storage.type.function.arrow.js',
    settings: { foreground: O.purple },
  },
  {
    name: 'js statement punctuation',
    scope: [
      'punctuation.terminator.statement.js',
      'punctuation.separator.parameter.js',
      'punctuation.separator.comma.js',
    ],
    settings: { foreground: O.fg },
  },
  {
    name: 'js decorator',
    scope: 'meta.decorator.js',
    settings: { foreground: O.blue },
  },
  {
    name: 'js jsdoc',
    scope: [
      'storage.type.class.jsdoc',
      'variable.other.jsdoc',
      'entity.name.type.instance.jsdoc',
    ],
    settings: { foreground: O.comment, fontStyle: 'italic' },
  },
  {
    name: 'css hex colour and constant punctuation',
    scope: ['constant.other.color.rgb-value.hex.css', 'punctuation.definition.constant.css'],
    settings: { foreground: O.orange },
  },
  {
    name: 'css url',
    scope: 'variable.parameter.url.css',
    settings: { foreground: O.red },
  },
  {
    name: 'css unicode range',
    scope: 'constant.other.unicode-range.css',
    settings: { foreground: O.orange },
  },
  {
    name: 'python builtin class',
    scope: 'support.class.builtin',
    settings: { foreground: O.yellow },
  },
  {
    name: 'python function-call parameter',
    scope: 'variable.parameter.function-call.python',
    settings: { foreground: O.orange },
  },
  {
    name: 'python decorator',
    scope: 'entity.name.function.decorator.python',
    settings: { foreground: O.blue },
  },
  {
    name: 'python quoted binary string',
    scope: 'string.quoted.binary.single.python',
    settings: { foreground: O.green },
  },
  {
    name: 'python self',
    scope: 'variable.language.special.self.python',
    settings: { foreground: O.yellow },
  },
  {
    name: 'python docstring',
    scope: 'string.quoted.docstring.multi.python',
    settings: { foreground: O.comment, fontStyle: 'italic' },
  },
  {
    name: 'python caps constant',
    scope: 'constant.other.caps.python',
    settings: { foreground: O.orange },
  },
  {
    name: 'support function magic',
    scope: 'support.function.magic',
    settings: { foreground: O.red },
  },
  {
    name: 'support function builtin',
    scope: 'support.function.builtin',
    settings: { foreground: O.cyan },
  },
  {
    name: 'jsx embedded',
    scope: 'meta.jsx',
    settings: { foreground: O.fg },
  },
  {
    name: 'go type',
    scope: 'entity.name.type.go',
    settings: { foreground: O.yellow },
  },
  {
    name: 'go support function',
    scope: ['support.function.go', 'support.function.builtin.go'],
    settings: { foreground: O.cyan },
  },
  {
    name: 'go rune',
    scope: ['string.quoted.rune.go', 'constant.other.rune.go'],
    settings: { foreground: O.green },
  },
  {
    name: 'go punctuation',
    scope: ['punctuation.other.comma.go', 'punctuation.terminator.go'],
    settings: { foreground: O.fg },
  },
  {
    name: 'markdown fenced and raw block',
    scope: ['markup.fenced_code.block.markdown', 'markup.raw.block.markdown'],
    settings: { foreground: O.fg },
  },
  {
    name: 'markdown link description title',
    scope: 'string.other.link.description.title.markdown',
    settings: { foreground: O.blue },
  },
  {
    name: 'markdown horizontal rule',
    scope: 'meta.separator.markdown',
    settings: { foreground: O.dim },
  },
  {
    name: 'rust macro function',
    scope: [
      'entity.name.function.macro.rust',
      'entity.name.function.macro.rules.rust',
      'meta.macro.rules.rust',
    ],
    settings: { foreground: O.blue },
  },
  {
    name: 'rust attribute',
    scope: ['punctuation.definition.attribute.rust', 'meta.attribute.rust'],
    settings: { foreground: O.orange },
  },
  {
    name: 'rust type',
    scope: ['entity.name.type.rust', 'entity.name.type.result.rust', 'entity.name.type.numeric.rust'],
    settings: { foreground: O.yellow },
  },
  {
    name: 'rust macro metavariable',
    scope: [
      'keyword.operator.macro.dollar.rust',
      'variable.other.metavariable.specifier.rust',
      'variable.other.metavariable.name.rust',
    ],
    settings: { foreground: O.orange },
  },
  {
    name: 'rust lifetime',
    scope: ['entity.name.type.lifetime.rust', 'punctuation.definition.lifetime.rust'],
    settings: { foreground: O.yellow },
  },
  {
    name: 'rust punctuation',
    scope: [
      'punctuation.semi.rust',
      'punctuation.comma.rust',
      'keyword.operator.question.rust',
      'punctuation.definition.interpolation.rust',
    ],
    settings: { foreground: O.fg },
  },
  {
    name: 'rust function call',
    scope: 'meta.function.call.rust',
    settings: { foreground: O.blue },
  },
  {
    name: 'rust const',
    scope: 'constant.other.caps.rust',
    settings: { foreground: O.orange },
  },
  {
    name: 'rust number',
    scope: ['constant.numeric.decimal.rust', 'constant.numeric.float.rust'],
    settings: { foreground: O.orange },
  },
  {
    name: 'rust variable',
    scope: [
      'variable.other.readwrite.rust',
      'variable.other.rust',
    ],
    settings: { foreground: O.red },
  },
  {
    name: 'rust function definition',
    scope: 'entity.name.function.rust',
    settings: { foreground: O.blue },
  },
  {
    name: 'rust assignment',
    scope: 'keyword.operator.assignment.rust',
    settings: { foreground: O.cyan },
  },
];

/* ------------------------------------------------------------------ *
 * 6. Assemble                                                        *
 * ------------------------------------------------------------------ */

function build() {
  const darcula = readJSONC(DARUCLA_FILE);
  const oneDark = readJSONC(ONEDARK_FILE);

  // ---- UI: Darcula's ids, plus the documented override ---------------
  const colors = {};
  for (const key of Object.keys(darcula.colors).sort()) colors[key] = darcula.colors[key];
  for (const [key, value] of Object.entries(UI_OVERRIDES)) colors[key] = value;
  for (const [key, value] of Object.entries(UI_ADDITIONS)) colors[key] = value;

  const sortedColors = {};
  for (const key of Object.keys(colors).sort()) sortedColors[key] = colors[key];

  // ---- lexer: One Dark Pro verbatim, then the Darcula gap patches ----
  const tokenColors = oneDark.tokenColors.map((rule) => JSON.parse(JSON.stringify(rule)));
  for (const patch of TOKEN_PATCHES) {
    tokenColors.push({
      name: patch.name,
      scope: Array.isArray(patch.scope) ? patch.scope.join(',') : patch.scope,
      settings: patch.settings,
    });
  }

  const theme = {
    name: 'Darcula One Dark Pro Mix',
    type: 'dark',
    semanticHighlighting: true,
    semanticTokenColors: oneDark.semanticTokenColors,
    colors: sortedColors,
    tokenColors,
  };

  validate(theme, darcula, oneDark);
  fs.mkdirSync(path.dirname(OUT_THEME), { recursive: true });
  fs.writeFileSync(OUT_THEME, JSON.stringify(theme, null, 2) + '\n', 'utf8');

  console.log(`theme          : ${path.relative(process.cwd(), OUT_THEME)}`);
  console.log(
    `colors         : ${Object.keys(theme.colors).length} = darcula ${Object.keys(darcula.colors).length}` +
      ` + ${Object.keys(UI_ADDITIONS).length} bracket colours, ${Object.keys(UI_OVERRIDES).join(', ')} overridden` +
      ` (every other id resolved by VS Code)`
  );
  console.log(`tokenColors    : ${theme.tokenColors.length} (one dark pro ${oneDark.tokenColors.length} + ${TOKEN_PATCHES.length} patches)`);
  console.log(`semanticTokens : ${Object.keys(theme.semanticTokenColors).length}`);
}

/* ------------------------------------------------------------------ *
 * 7. Validation                                                      *
 * ------------------------------------------------------------------ */

const HEX = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;

function validate(theme, darcula, oneDark) {
  const problems = [];

  // every UI value must be a valid colour literal
  for (const [key, value] of Object.entries(theme.colors)) {
    if (typeof value !== 'string' || !HEX.test(value)) problems.push(`bad colour ${key}=${value}`);
  }
  for (const rule of theme.tokenColors) {
    if (!rule.settings) continue;
    for (const [prop, value] of Object.entries(rule.settings)) {
      if (prop === 'fontStyle') continue;
      if (!HEX.test(value)) problems.push(`bad token colour ${rule.name || rule.scope} ${prop}=${value}`);
    }
  }

  // Darcula UI values must survive untouched, except for the documented ones
  for (const [key, value] of Object.entries(darcula.colors)) {
    if (key in UI_OVERRIDES) continue;
    if (theme.colors[key] !== value) problems.push(`darcula colour changed: ${key}`);
  }
  for (const [key, value] of Object.entries(UI_OVERRIDES)) {
    if (theme.colors[key] !== value) problems.push(`override not applied: ${key}`);
  }
  // ...and nothing else may be defined, otherwise VS Code stops resolving the
  // id the same way it does for Darcula
  for (const key of Object.keys(theme.colors)) {
    if (!(key in darcula.colors) && !(key in UI_OVERRIDES) && !(key in UI_ADDITIONS)) {
      problems.push(`colour id outside the Darcula set (would override a VS Code default): ${key}`);
    }
  }
  for (const [key, value] of Object.entries(UI_ADDITIONS)) {
    if (theme.colors[key] !== value) problems.push(`addition not applied: ${key}`);
  }

  // the lexer layer must not introduce colours outside the One Dark Pro palette
  const odPalette = new Set();
  const collect = (v) => {
    if (typeof v === 'string' && HEX.test(v)) odPalette.add(v.toLowerCase());
  };
  for (const rule of oneDark.tokenColors) {
    if (!rule.settings) continue;
    for (const [prop, value] of Object.entries(rule.settings)) if (prop !== 'fontStyle') collect(value);
  }
  const patched = new Set(TOKEN_PATCHES.length ? Object.values(O).map((v) => v.toLowerCase()) : []);
  for (const rule of theme.tokenColors) {
    for (const [prop, value] of Object.entries(rule.settings || {})) {
      if (prop === 'fontStyle') continue;
      const v = String(value).toLowerCase();
      if (!odPalette.has(v) && !patched.has(v)) problems.push(`token colour outside ODP palette: ${v}`);
    }
  }

  if (problems.length) {
    console.error(`[fail] ${problems.length} problem(s):`);
    for (const p of problems.slice(0, 40)) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log('[ok] validation passed');
}

if (!process.argv.includes('--i-understand-this-overwrites-manual-edits')) {
  console.error('[archived] the theme file is hand-maintained since 1.0.5.');
  console.error('[archived] pass --i-understand-this-overwrites-manual-edits to regenerate it anyway.');
  process.exit(1);
}
build();
