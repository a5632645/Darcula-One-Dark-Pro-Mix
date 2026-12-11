'use strict';

/**
 * Deliberate, reviewed deviations from "render exactly like Darcula".
 *
 * Everything NOT listed in this file must either come from Darcula's own theme
 * file (76 ids) or from VS Code's colour registry, so that the mix paints the
 * same pixels as Darcula. tools/build-theme.js refuses to emit any other id and
 * tools/audit-vscode-colors.js reports the ids below as "intentional" while
 * failing on anything else.
 *
 * Add to this file only after a human asked for the deviation.
 */

/**
 * Rainbow brackets.
 *
 * VS Code colours bracket depth 1-3 only (#FFD700 gold, #DA70D6 orchid,
 * #179FFF blue) and leaves depth 4-6 fully transparent (#00000000), so deeper
 * nesting loses its colour and neighbouring levels become hard to tell apart.
 * Six hues from the Darcula palette keep every depth distinguishable, which is
 * what the author of the mix asked for.
 */
const BRACKET_COLORS = {
  'editorBracketHighlight.foreground1': '#FFC66D', // Darcula gold
  'editorBracketHighlight.foreground2': '#9876AA', // Darcula purple
  'editorBracketHighlight.foreground3': '#6A8759', // Darcula green
  'editorBracketHighlight.foreground4': '#6897BB', // Darcula info blue
  'editorBracketHighlight.foreground5': '#CC7832', // Darcula orange
  'editorBracketHighlight.foreground6': '#8888C6', // Darcula violet
  'editorBracketHighlight.unexpectedBracket.foreground': '#FF6B68', // Darcula red
};

/**
 * The text layer belongs to the lexer.
 *
 * editor.foreground is the colour of every token the lexer does not classify,
 * i.e. the bottom layer of the syntax highlighting, so it follows One Dark Pro
 * (#ABB2BF) instead of Darcula (#A9B7C6). Its text-coloured derivatives
 * (editorSuggestWidget.foreground, editorGutter.*GlyphForeground, ...) follow
 * automatically because VS Code references the id.
 */
const LEXER_LAYER = {
  'editor.foreground': '#abb2bf',
};

module.exports = { BRACKET_COLORS, LEXER_LAYER };
