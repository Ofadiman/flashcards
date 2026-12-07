import { createHighlighter } from "@tanstack/highlight/core";
import { css } from "@tanstack/highlight/languages/css";
import { html } from "@tanstack/highlight/languages/html";
import { js } from "@tanstack/highlight/languages/js";
import { jsx } from "@tanstack/highlight/languages/jsx";
import { plaintext } from "@tanstack/highlight/languages/plaintext";
import { tsx } from "@tanstack/highlight/languages/tsx";
import { createTanStackMarkdownHighlighter } from "@tanstack/highlight/markdown";
import { createThemeCss, createThemeRule } from "@tanstack/highlight/theme";
import { githubDarkTheme } from "@tanstack/highlight/themes/github-dark";
import { githubLightTheme } from "@tanstack/highlight/themes/github-light";

const CODE_SELECTOR = ".flashcard-markdown pre.tm-code" as const;
const CODE_THEME = createThemeCss({
  light: githubLightTheme,
  lightSelector: CODE_SELECTOR,
  codeBlockSelector: CODE_SELECTOR,
});

export const MARKDOWN_HIGHLIGHTER = createTanStackMarkdownHighlighter(
  createHighlighter({ languages: [plaintext, html, css, js, jsx, tsx] }),
);
export const CODE_THEME_HREF = "flashcards-code-theme" as const;
export const CODE_THEME_CSS = `${CODE_THEME}
@media (prefers-color-scheme: dark) {
  ${createThemeRule(CODE_SELECTOR, githubDarkTheme)}
}` as const;
