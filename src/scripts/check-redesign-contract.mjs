import fs from 'node:fs';
import assert from 'node:assert/strict';

const cssPath = new URL('../app/complete-redesign.css', import.meta.url);
const layoutPath = new URL('../app/layout.tsx', import.meta.url);
assert.ok(fs.existsSync(cssPath), 'complete-redesign.css must exist');
const css = fs.readFileSync(cssPath, 'utf8');
const layout = fs.readFileSync(layoutPath, 'utf8');

for (const token of ['--br-bg', '--br-surface', '--br-text', '--br-muted', '--br-line', '--br-motion-fast']) {
  assert.ok(css.includes(token), `missing required design token: ${token}`);
}
assert.match(css, /html\[data-theme=["']light["']\]/, 'light theme tokens must be defined');
assert.match(css, /prefers-reduced-motion/, 'reduced motion support must be defined');
assert.match(css, /:focus-visible/, 'keyboard focus styling must be defined');
assert.match(layout, /complete-redesign\.css/, 'layout must load the complete redesign stylesheet');
assert.doesNotMatch(css, /purple|violet|lavender|#a855f7|#8b5cf6|#7c3aed|#9333ea|#c084fc|#d8b4fe/i, 'purple-family brand accents are forbidden');
console.log('Complete redesign contract checks passed.');
