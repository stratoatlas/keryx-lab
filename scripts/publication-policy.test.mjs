import test from 'node:test';
import assert from 'node:assert/strict';
import { digest } from './contract.mjs';
import { inspect,origin,slug,articlePath } from './publication-policy.mjs';
const id='a'.repeat(64);
const manifestPath='src/content/keryx-journal-manifests/'+id+'.json';
function fixture(body='Synthetic pilot text.\n', identity=id) {
  const path='src/content/keryx-journal-manifests/'+identity+'.json';
  const fields={slug,title:'Synthetic pilot',summary:'Control fixture',published_at:'2026-12-01',language:'en',canonical_url:origin+'/journal/'+slug+'/',keryx_material_id:identity};
  const versionHash=digest({path:articlePath,manifestPath:path,fields,body,assets:[]});
  const article='---\n'+Object.entries({...fields,keryx_version_hash:versionHash}).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n---\n\n'+body;
  const manifest={schema:'keryx.site.assets.v1',publicationId:identity,versionHash,path:articlePath,canonicalUrl:fields.canonical_url,articleHash:digest({content:article}),assets:[]};
  return new Map([[articlePath,article],[path,JSON.stringify({...manifest,integrity:digest(manifest)})]]);
}
const tree = files => new Map([...files].map(([p,c])=>[p,{mode:'100644',type:'blob',sha:digest(c)}]));
const run=(a,b)=>inspect(tree(a),tree(b),p=>a.get(p),p=>b.get(p));
const baseline=new Map([['README.md','unchanged'],['src/content/journal/lab-baseline.md','unchanged']]);
const withFixture=(body,identity)=>new Map([...baseline,...fixture(body,identity)]);
test('new pilot pair passes',()=>assert.equal(run(baseline,withFixture()).id,id));
test('same identity update passes',()=>assert.equal(run(withFixture(),withFixture('Version two.\n')).id,id));
test('unchanged and partial pair rejected',()=>{assert.throws(()=>run(withFixture(),withFixture()));assert.throws(()=>run(baseline,new Map([...baseline,[articlePath,'only article']])));});
test('extra workflow, script or dependency change rejected',()=>{for(const p of ['.github/workflows/astro-build.yml','scripts/contract.mjs','package-lock.json'])assert.throws(()=>run(baseline,new Map([...withFixture(),[p,'tampered']])));});
test('baseline deletion and deletion of pilot rejected',()=>{const h=withFixture();h.delete('README.md');assert.throws(()=>run(baseline,h));assert.throws(()=>run(withFixture(),baseline));});
test('renamed identity rejected',()=>{ assert.throws(()=>run(withFixture(),withFixture('Changed.\n','b'.repeat(64)))); });
test('bad manifest and tampered article rejected',()=>{for(const p of [articlePath,manifestPath]){const h=withFixture();h.set(p,h.get(p)+'tampered');assert.throws(()=>run(baseline,h));}});
test('symlink, executable and gitlink rejected',()=>{for(const mode of ['120000','100755','160000']){const h=withFixture(),t=tree(h);t.get(articlePath).mode=mode;assert.throws(()=>inspect(tree(baseline),t,p=>baseline.get(p),p=>h.get(p)));}});
test('duplicate manifest rejected',()=>{const other='src/content/keryx-journal-manifests/'+'c'.repeat(64)+'.json';const a=new Map([...baseline,[other,JSON.stringify({path:articlePath,publicationId:'c'.repeat(64)})]]);assert.throws(()=>run(a,new Map([...a,...fixture()])));});
