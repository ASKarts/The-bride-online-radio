import fs from 'node:fs';
import assert from 'node:assert/strict';

const app = new URL('../app/', import.meta.url);
const css = fs.readFileSync(new URL('editorial-system.css', app), 'utf8');
const artworkCss = fs.readFileSync(new URL('artwork-experience.css', app), 'utf8');
const layout = fs.readFileSync(new URL('layout.tsx', app), 'utf8');
const shell = fs.readFileSync(new URL('../components/AppShell.tsx', import.meta.url), 'utf8');
const home = fs.readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
const listen = fs.readFileSync(new URL('../app/listen/page.tsx', import.meta.url), 'utf8');
const adminCss = fs.readFileSync(new URL('admin/admin.css', app), 'utf8');

for (const token of ['--br-bg', '--br-surface', '--br-text', '--br-muted', '--br-line', '--br-motion-fast']) {
  assert.ok(css.includes(token), 'missing design token: ' + token);
}
assert.match(css, /grid-template-columns:\s*repeat\(12/, '12-column grid must be defined');
assert.match(css, /prefers-reduced-motion/, 'reduced motion must be supported');
assert.match(css, /:focus-visible/, 'keyboard focus must be visible');
assert.match(css, /\.br-app-shell button\{min-width:44px;min-height:44px\}/, 'shared buttons must meet 44px target size');
assert.match(layout, /editorial-system\.css/, 'base design tokens must remain loaded');
assert.match(layout, /artwork-experience\.css/, 'the new artwork design system must be loaded');
assert.doesNotMatch(layout, /complete-redesign|craft-refinements|taste-refinements|desktop-redesign|modern-system|brand-overrides|redesign\.css/, 'legacy layered stylesheets must not be loaded');
assert.match(shell, /radio-mini-player/, 'persistent player must remain in the app shell');
assert.match(shell, /Search the app/, 'accessible site search must remain available');
assert.match(shell, /Switch to light theme/, 'theme control must remain available');
assert.match(home, /data-experience=\"listening-room\"/, 'home must declare the new Listening Room experience');
assert.match(home, /cathedral-hero/, 'home must use the new cathedral editorial hero');
assert.match(home, /cathedral-listen/, 'home must include the listening room');
assert.match(home, /cathedral-archive/, 'home must include the teaching archive');
assert.doesNotMatch(home, /editorial-hero|editorial-shortcuts/, 'legacy homepage structure must be removed');
assert.doesNotMatch(home, /art-sound-sculpture|AmbientWebGL|DecodeHeadline/, 'home must not depend on the rejected orb artwork or decorative WebGL');
assert.match(listen, /radio\.displayName/, 'the player must use the configured station name');
assert.match(listen, /listening-room-page/, 'the player must use the new Listening Room layout');
assert.match(listen, /OFF AIR/, 'the player must clearly communicate the off-air state');
for (const selector of ['.br-eyebrow-dark', '.br-form-page', '.br-gold-btn', '.br-form-status', '.br-more-page']) {
  assert.ok(css.includes(selector), 'missing public route styling: ' + selector);
}
for (const selector of ['.admin-dashboard', '.admin-workspace-v2', '.admin-v2-hero', '.admin-v2-role', '.admin-v2-quick', '.admin-v2-community', '.admin-v2-broadcast', '.admin-v2-account', '.admin-tool-grid', '.admin-tool-card', '.admin-tool-icon', '.admin-tool-copy', '.admin-v2-section-head', '.admin-v2-section-note', '.admin-v2-live-chip', '.admin-v2-account-icon', '.admin-shell', '.admin-container', '.magnetic-label', '.admin-undo-toast', '.admin-toast-stack', '.admin-toast', '.admin-toast-check', '.admin-list-tools', '.admin-odometer', '.admin-search-toggle', '.admin-skeleton-list', '.admin-reorder-controls']) {
  assert.ok(adminCss.includes(selector), 'missing admin interaction styling: ' + selector);
}
assert.doesNotMatch(css + artworkCss, /#a855f7|#8b5cf6|#7c3aed|#9333ea|#c084fc|#d8b4fe|#d7b77a|#e6cf9e|#bd965c/i, 'purple and gold brand accents are forbidden');
console.log('Artwork-led radio redesign contract checks passed.');
