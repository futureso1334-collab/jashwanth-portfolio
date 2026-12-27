import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const page = await readFile(resolve(root, 'app/page.tsx'), 'utf8');
const config = await readFile(resolve(root, 'data/site-config.ts'), 'utf8');

test('portfolio contact email is present and uses a mailto action', () => {
  assert.match(config, /jashukandhuri@gmail\.com/);
  assert.match(page, /mailto:\$\{siteConfig\.contactEmail\}/);
});

test('portfolio only presents the verified project set and honest statuses', () => {
  for (const project of ['Swayam', 'Demandly', 'Demandly', 'Dental Clinic', 'Business Analytics']) {
    assert.match(page, new RegExp(project.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
  }
  assert.match(page, /IN DEVELOPMENT/);
  assert.match(page, /WORKFLOW INACTIVE/);
  assert.match(page, /simulation only|do not trigger real external actions/i);
  assert.doesNotMatch(page, /Nexora AI|AI Code Generator|lorem ipsum|your name here/i);
});

test('all local screenshot assets referenced by the page exist', async () => {
  const assets = [...page.matchAll(/src="(\/images\/[^\"]+)"/g)].map(match => match[1]);
  assert.ok(assets.length >= 4, 'expected project screenshots to be present');
  for (const asset of assets) await access(resolve(root, 'public', asset.slice(1)));
});

test('page includes a keyboard skip link and labelled main navigation', () => {
  assert.match(page, /className="skip-link" href="#main-content"/);
  assert.match(page, /nav aria-label="Main navigation"/);
});

test('all in-page navigation targets resolve to an element ID', () => {
  const targets = [...page.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  const ids = new Set([...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const target of targets) assert.ok(ids.has(target), `missing in-page target #${target}`);
});
