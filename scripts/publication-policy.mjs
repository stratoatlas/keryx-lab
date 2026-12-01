import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { validateArticle } from './contract.mjs';

export const origin = 'https://keryx-lab.royuki144.workers.dev';
export const slug = 'keryx-lab-example';
export const articlePath = 'src/content/journal/' + slug + '.md';
const manifestPattern = /^src\/content\/keryx-journal-manifests\/[a-f0-9]{64}\.json$/;
const shaPattern = /^[a-f0-9]{40}$/;
const limit = 65536;
const same = (a,b) => a && b && a.mode === b.mode && a.type === b.type && a.sha === b.sha;

// Independent policy: compare complete trees, not a possibly truncated PR files list.
export function inspect(base, head, readBase, readHead) {
  const changed = [...new Set([...base.keys(), ...head.keys()])].filter(p => !same(base.get(p),head.get(p)));
  assert.equal(changed.length,2,'Expected exactly two changed files');
  assert.ok(changed.includes(articlePath),'Only the dedicated pilot slug may change');
  const manifestPath = changed.find(p => p !== articlePath);
  assert.match(manifestPath,manifestPattern,'Only one matching manifest may change');
  for (const path of changed) {
    const next = head.get(path);
    assert.ok(next,'Deletion forbidden');
    assert.equal(next.mode,'100644','Only ordinary non-executable files allowed');
    assert.equal(next.type,'blob','Only blobs allowed');
    if (base.has(path)) {
      assert.equal(base.get(path).mode,'100644');
      assert.equal(base.get(path).type,'blob');
    }
  }
  const article = readHead(articlePath);
  const manifest = JSON.parse(readHead(manifestPath));
  const result = validateArticle(slug,article,manifest,origin);
  assert.equal(manifestPath,'src/content/keryx-journal-manifests/'+result.id+'.json');
  assert.equal(base.has(articlePath),base.has(manifestPath),'Article/manifest creation must be atomic');
  if (base.has(articlePath)) {
    const previous = validateArticle(slug,readBase(articlePath),JSON.parse(readBase(manifestPath)),origin);
    assert.equal(previous.id,result.id,'Cannot change publication identity');
    assert.notEqual(previous.version,result.version,'Expected a new publication version');
  }
  // Reject an existing manifest for this slug or publication ID outside the pair.
  for (const path of head.keys()) {
    if (path === manifestPath || !manifestPattern.test(path)) continue;
    const other = JSON.parse(readHead(path));
    assert.notEqual(other.path,articlePath,'Duplicate article manifest');
    assert.notEqual(other.publicationId,result.id,'Duplicate publication identity');
  }
  return result;
}

function git(args, opts = {}) {
  return execFileSync('git',args,{maxBuffer:4*1024*1024,...opts});
}
function tree(sha) {
  assert.match(sha,shaPattern);
  const output = git(['ls-tree','-r','-z','--full-tree',sha]);
  const raw = new TextDecoder('utf-8',{fatal:true}).decode(output);
  const entries = new Map();
  for (const item of raw.split('\0').filter(Boolean)) {
    const match = /^([0-7]{6}) (\w+) ([a-f0-9]{40})\t([\s\S]+)$/.exec(item);
    assert.ok(match,'Invalid Git tree entry');
    assert.ok(!entries.has(match[4]),'Duplicate path');
    entries.set(match[4],{mode:match[1],type:match[2],sha:match[3]});
  }
  return entries;
}
function read(sha,path) {
  const bytes = git(['cat-file','blob',sha+':'+path],{maxBuffer:limit+1});
  assert.ok(bytes.length<=limit,'Pilot file too large');
  return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
}
export function validateGit(baseSha,headSha) {
  assert.match(baseSha,shaPattern); assert.match(headSha,shaPattern);
  git(['merge-base','--is-ancestor',baseSha,headSha]);
  return inspect(tree(baseSha),tree(headSha),p=>read(baseSha,p),p=>read(headSha,p));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = validateGit(process.argv[2],process.argv[3]);
    console.log(JSON.stringify({policy:'keryx.lab.path.v1',...result}));
  } catch {
    // Do not emit proposed content, credentials, or untrusted assertion strings.
    console.error('Publication policy rejected the proposed trees.');
    process.exitCode = 1;
  }
}
