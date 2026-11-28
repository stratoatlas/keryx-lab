import { mkdir, writeFile } from 'node:fs/promises';
import { digest, articleDir, manifestDir } from './contract.mjs';
const origin = process.env.LAB_ORIGIN ?? 'https://keryx-lab.royuki144.workers.dev';
if (new URL(origin).origin !== origin || !origin.startsWith('https://')) throw Error('Expected exact HTTPS origin');
const slug = 'lab-baseline';
const publicationId = digest({workspaceId:'lab-seed',accountId:'lab-seed',materialId:'baseline'});
const fields = {slug,title:'Synthetic baseline',summary:'A control article generated only for the test stand.',published_at:'2026-11-28',tags:['fixture'],language:'en',canonical_url:`${origin}/journal/${slug}/`,keryx_material_id:publicationId};
const body = 'This is a synthetic baseline. It is not a real publication.\n';
const path = `${articleDir}/${slug}.md`, manifestPath = `${manifestDir}/${publicationId}.json`;
const assets = [];
const versionHash = digest({path,manifestPath,fields,body,assets});
const article = '---\n'+Object.entries({...fields,keryx_version_hash:versionHash}).map(([k,v])=>`${k}: ${JSON.stringify(v)}`).join('\n')+'\n---\n\n'+body;
const manifest = {schema:'keryx.site.assets.v1',publicationId,versionHash,path,canonicalUrl:fields.canonical_url,articleHash:digest({content:article}),assets};
await mkdir(articleDir,{recursive:true}); await mkdir(manifestDir,{recursive:true});
// Refuse overwrites. To change the origin, generate the seed in a fresh directory.
await writeFile(path,article,{flag:'wx'});
await writeFile(manifestPath,JSON.stringify({...manifest,integrity:digest(manifest)},null,2)+'\n',{flag:'wx'});
