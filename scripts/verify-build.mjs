import { readdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { articleDir, manifestDir, validateArticle } from './contract.mjs';
const origin = process.env.LAB_ORIGIN ?? 'https://keryx-lab.royuki144.workers.dev';
assert.equal(new URL(origin).origin,origin); assert.ok(origin.startsWith('https://'));
const manifests = new Map();
for (const f of await readdir(manifestDir)) {
  if (!f.endsWith('.json')) continue;
  const m = JSON.parse(await readFile(`${manifestDir}/${f}`,'utf8'));
  assert.equal(f,`${m.publicationId}.json`); assert.ok(!manifests.has(m.path)); manifests.set(m.path,m);
}
const headers = ['/*','  X-Robots-Tag: noindex, nofollow','  Cache-Control: no-store'];
const used = new Set();
for (const f of await readdir(articleDir)) {
  if (!f.endsWith('.md')) continue;
  const path = `${articleDir}/${f}`;
  const entry = validateArticle(f.slice(0,-3),await readFile(path,'utf8'),manifests.get(path),origin);
  assert.ok(!used.has(entry.id)); used.add(entry.id);
  const html = await readFile(`dist/journal/${entry.slug}/index.html`,'utf8');
  for (const [name,value] of [['keryx-publication-id',entry.id],['keryx-version-hash',entry.version]]) {
    const matches = [...html.matchAll(new RegExp(`<meta\\b[^>]*\\bname=["']${name}["'][^>]*>`, 'g'))];
    assert.equal(matches.length,1); assert.ok(matches[0][0].includes(`content="${value}"`));
  }
  const canon = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/g)];
  assert.equal(canon.length,1); assert.ok(canon[0][0].includes(`href="${entry.canonical}"`));
  headers.push('',`/journal/${entry.slug}/`,`  X-Keryx-Material: ${entry.id}`,`  X-Keryx-Version: ${entry.version}`,`  Link: <${entry.canonical}>; rel="canonical"`);
}
assert.equal(used.size,manifests.size,'Orphan manifests');
assert.ok(used.size>0,'Expected baseline');
await writeFile('dist/_headers',headers.join('\n')+'\n');
console.log(`Validated ${used.size} article(s), HTML markers and generated headers.`);
