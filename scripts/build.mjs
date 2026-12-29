import { readFile, writeFile, mkdir, cp, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { locales, renderPage } from './render.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const sortedProjects = (projects, stars) => [...projects].sort((a, b) => stars[b.repo] - stars[a.repo] || a.repo.toLowerCase().localeCompare(b.repo.toLowerCase(), 'en'));
export async function fetchStars(projects, request = fetch) {
  const headers = {Accept: 'application/vnd.github+json', 'User-Agent': 'GPDdev-project-showcase'};
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers.Authorization = 'Bearer ' + token;
  const entries = [];
  for (const {repo} of projects) {
    const response = await request('https://api.github.com/repos/GPDdev/' + encodeURIComponent(repo), {headers, signal: AbortSignal.timeout(20000)});
    if (!response.ok) throw new Error(repo + ': GitHub returned ' + response.status + '. Existing snapshot and deployed site are unchanged.');
    const data = await response.json();
    if (data.full_name?.toLowerCase() !== ('GPDdev/' + repo).toLowerCase() || !Number.isSafeInteger(data.stargazers_count) || data.stargazers_count < 0) throw new Error('Invalid GitHub response for ' + repo);
    entries.push([repo, data.stargazers_count]);
  }
  return {checkedAt: new Date().toISOString(), stars: Object.fromEntries(entries)};
}

export async function build(refresh = false) {
  const projects = JSON.parse(await readFile(resolve(root,'data/projects.json'),'utf8'));
  if (new Set(projects.map(p=>p.repo)).size !== projects.length) throw new Error('Duplicate repositories');
  if (new Set(projects.map(p=>p.id)).size !== projects.length) throw new Error('Duplicate project IDs');
  for (const p of projects) {
    if (!/^[A-Za-z0-9_.-]+$/.test(p.repo) || !/^[a-z]+$/.test(p.id)) throw new Error('Invalid project identifier');
    for (const field of ['title','kind','desc']) if (!Array.isArray(p[field]) || p[field].length !== 2 || p[field].some(x=>typeof x !== 'string' || !x)) throw new Error('Missing bilingual ' + field + ': ' + p.repo);
    for (const link of [p.website, p.download, p.imageCreditUrl].filter(Boolean)) if (new URL(link).protocol !== 'https:') throw new Error('Expected HTTPS project link');
    if (p.image) await access(resolve(root,'assets/projects',p.image));
  }
  const snapshot = refresh ? await fetchStars(projects) : JSON.parse(await readFile(resolve(root,'data/stars.json'),'utf8'));
  for (const p of projects) if (!Number.isSafeInteger(snapshot.stars[p.repo]) || snapshot.stars[p.repo] < 0) throw new Error('Missing valid star count: ' + p.repo);
  if (!Number.isFinite(Date.parse(snapshot.checkedAt))) throw new Error('Invalid snapshot date');
  // Render every translation successfully before changing the snapshot or publishing any page.
  const sorted = sortedProjects(projects, snapshot.stars);
  const pages = Object.keys(locales).map(code => ({
    dir: code === 'zh' ? '' : code,
    html: renderPage(code, sorted, snapshot)
  }));
  if (refresh) await writeFile(resolve(root,'data/stars.json'),JSON.stringify(snapshot,null,2)+'\n');
  for (const {dir, html} of pages) {
    for (const destination of [root, resolve(root, 'dist')]) {
      await mkdir(resolve(destination, dir), {recursive:true});
      await writeFile(resolve(destination,dir,'index.html'),html);
    }
  }
  for (const file of ['assets','games','icon.png','CNAME']) await cp(resolve(root,file),resolve(root,'dist',file),{recursive:true});
  await mkdir(resolve(root,'dist/data'),{recursive:true});
  await cp(resolve(root,'data/stars.json'),resolve(root,'dist/data/stars.json'));
  await writeFile(resolve(root,'dist/.nojekyll'),'');
  console.log('Built ' + projects.length + ' projects, sorted by stars. Snapshot: ' + snapshot.checkedAt);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  build(process.argv.includes('--refresh')).catch(error=>{console.error(error.message);process.exitCode=1;});
}
