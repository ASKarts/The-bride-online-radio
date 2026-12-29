import fs from 'node:fs';
import assert from 'node:assert/strict';

const cssPath = new URL('../app/complete-redesign.css', import.meta.url);
const layoutPath = new URL('../app/layout.tsx', import.meta.url);
const appShellPath = new URL('../components/AppShell.tsx', import.meta.url);
const listenPath = new URL('../app/listen/page.tsx', import.meta.url);
const webglPath = new URL('../components/AmbientWebGL.tsx', import.meta.url);
const legacyCssPaths = ['globals.css', 'redesign.css', 'taste-refinements.css', 'craft-refinements.css'].map(name => new URL(`../app/${name}`, import.meta.url));
assert.ok(fs.existsSync(cssPath), 'complete-redesign.css must exist');
const css = fs.readFileSync(cssPath, 'utf8');
const layout = fs.readFileSync(layoutPath, 'utf8');
const appShell = fs.readFileSync(appShellPath, 'utf8');
const listenPage = fs.readFileSync(listenPath, 'utf8');
const webgl = fs.readFileSync(webglPath, 'utf8');

for (const token of ['--br-bg', '--br-surface', '--br-text', '--br-muted', '--br-line', '--br-motion-fast']) {
  assert.ok(css.includes(token), `missing required design token: ${token}`);
}
assert.match(css, /html\[data-theme=["']light["']\]/, 'light theme tokens must be defined');
assert.match(css, /prefers-reduced-motion/, 'reduced motion support must be defined');
assert.match(css, /:focus-visible/, 'keyboard focus styling must be defined');
assert.match(layout, /complete-redesign\.css/, 'layout must load the complete redesign stylesheet');
assert.doesNotMatch(css, /#a855f7|#8b5cf6|#7c3aed|#9333ea|#c084fc|#d8b4fe/i, 'purple-family brand accents are forbidden');
assert.doesNotMatch(css, /(?:color|background(?:-color)?|border-color)\s*:\s*purple\b/i, 'literal purple CSS colors are forbidden');
assert.match(appShell, /radio-mini-visualizer/, 'the floating player must include its playback visualiser');
assert.match(listenPage, /player-wave active/, 'the In His Presence player must expose its active visualiser state');
assert.match(css, /grid-template-columns:\s*repeat\(12/, 'the design system must define a 12-column grid');
assert.match(css, /animation-timeline:view\(\)/, 'scroll-linked motion must be progressively enhanced');
assert.match(webgl, /getContext\('webgl'/, 'the hero must include the lightweight WebGL ambience');
assert.match(webgl, /prefers-reduced-motion/, 'WebGL ambience must respect reduced motion');
for (const path of legacyCssPaths) {
  const legacyCss = fs.readFileSync(path, 'utf8');
  assert.doesNotMatch(legacyCss, /#(?:8f7bea|c7b7df|f7f4ff|b7aecf|0b0814|17112a)\b/i, `legacy purple/night-blue palette remains in ${path.pathname}`);
}
console.log('Complete redesign contract checks passed.');
