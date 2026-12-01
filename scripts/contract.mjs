import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
export const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const articleDir = 'src/content/journal';
export const manifestDir = 'src/content/keryx-journal-manifests';
const hex = /^[a-f0-9]{64}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function validateArticle(slug, article, manifest, origin) {
  assert.match(slug, slugPattern);
  const match = /^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/.exec(article);
  assert.ok(match, 'Expected Keryx JSON-valued Markdown frontmatter');
  const fields = {};
  const keys = new Set();
  for (const line of match[1].split('\n')) {
    const pair = /^([a-z][a-z0-9_]*): (.+)$/.exec(line);
    assert.ok(pair, 'Invalid frontmatter field');
    assert.ok(!keys.has(pair[1]), 'Duplicate field'); keys.add(pair[1]);
    Object.defineProperty(fields,pair[1],{value:JSON.parse(pair[2]),enumerable:true,configurable:true,writable:true});
  }
  const { keryx_version_hash: versionHash, ...data } = fields;
  assert.match(data.keryx_material_id, hex); assert.match(versionHash, hex);
  assert.equal(data.slug, slug); assert.equal(data.canonical_url, `${origin}/journal/${slug}/`);
  assert.ok(typeof data.title === 'string' && data.title.trim());
  assert.ok(typeof data.summary === 'string' && data.summary.trim());
  assert.match(data.published_at, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(!/[<>]/.test(match[2]), 'Lab pilot accepts only synthetic Markdown without raw HTML');
  const { integrity, ...m } = manifest;
  assert.equal(integrity, digest(m)); assert.equal(m.schema, 'keryx.site.assets.v1');
  assert.equal(m.publicationId, data.keryx_material_id); assert.equal(m.versionHash, versionHash);
  assert.equal(m.path, `${articleDir}/${slug}.md`); assert.equal(m.canonicalUrl, data.canonical_url);
  assert.equal(m.articleHash, digest({content:article}));
  assert.deepEqual(m.assets, [], 'G2c.0 baseline is text-only; assets require separate validation');
  const expected = digest({path:m.path,manifestPath:`${manifestDir}/${m.publicationId}.json`,fields:data,body:match[2],assets:m.assets});
  assert.equal(versionHash, expected);
  return { slug, id: m.publicationId, version: versionHash, canonical: m.canonicalUrl };
}
