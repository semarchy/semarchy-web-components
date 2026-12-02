// Checks run on every pull request and before every publish.
// No dependencies: run locally with `node scripts/check.mjs`.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'site';
const COMPONENTS = join(SITE, 'components');
const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);

// Text that must never reach the live site.
const BLOCKED_TEXT = [
  /needs clearance/i,
  /lorem ipsum/i,
  /\bTODO\b/,
  /\[placeholder/i,
  /href="#"/,
];

const gallery = readFileSync(join(SITE, 'index.html'), 'utf8');
const components = readdirSync(COMPONENTS).filter((name) => statSync(join(COMPONENTS, name)).isDirectory());

if (components.length === 0) fail(COMPONENTS, 'no components found');

for (const name of components) {
  const dir = join(COMPONENTS, name);
  const pagePath = join(dir, 'index.html');
  if (!existsSync(pagePath)) { fail(dir, 'missing index.html'); continue; }
  const page = readFileSync(pagePath, 'utf8');
  const where = pagePath;

  if (!/^[a-z0-9-]+$/.test(name)) fail(dir, 'folder name must be lowercase letters, numbers and hyphens');
  if (!/<html lang="en">/.test(page)) fail(where, 'needs <html lang="en">');
  if (!/<title>[^<]+<\/title>/.test(page)) fail(where, 'needs a <title>');
  if (!/<meta name="robots" content="noindex, indexifembedded">/.test(page)) fail(where, 'needs <meta name="robots" content="noindex, indexifembedded">');
  if (!/<meta name="viewport"/.test(page)) fail(where, 'needs a viewport meta tag');
  if (!page.includes('../../shared/brand.css')) fail(where, 'must load ../../shared/brand.css');
  if (!page.includes('../../shared/embed.js')) fail(where, 'must load ../../shared/embed.js');
  if (/(src|href)="http:\/\//.test(page)) fail(where, 'loads something over http://, use https://');
  if (!gallery.includes(`components/${name}/`)) fail(join(SITE, 'index.html'), `add "${name}" to the gallery`);

  for (const file of readdirSync(dir)) {
    if (!/\.(html|css|js)$/.test(file)) continue;
    const text = readFileSync(join(dir, file), 'utf8');
    for (const rule of BLOCKED_TEXT) {
      if (rule.test(text)) fail(join(dir, file), `contains blocked text matching ${rule}`);
    }
    if (/\u2014/.test(text)) fail(join(dir, file), 'contains an em dash; rewrite the sentence');
  }

  // External links inside a component must open in the main window.
  for (const match of page.matchAll(/<a\s[^>]*href="https?:\/\/[^"]+"[^>]*>/g)) {
    if (!/target="_top"/.test(match[0])) fail(where, `link should have target="_top": ${match[0].slice(0, 80)}`);
  }
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s) found:\n`);
  for (const p of problems) console.error(`  - ${p}`);
  console.error('');
  process.exit(1);
}
console.log(`All checks passed for ${components.length} component(s): ${components.join(', ')}`);
