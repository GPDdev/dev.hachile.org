import { readFileSync } from 'node:fs';
import { drawings } from './art.mjs';
import { icon } from './icons.mjs';

const readData = path => JSON.parse(readFileSync(new URL('../data/' + path + '.json', import.meta.url), 'utf8'));
export const locales = readData('ui');
const copy = {};
const base = 'https://dev.hachile.org';
const pathFor = code => code === 'zh' ? '/' : '/' + code + '/';
const prefixFor = code => code === 'zh' ? '' : '../';

export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
const e = escapeHTML;

for (const [code, ui] of Object.entries(locales)) {
  for (const key of Object.keys(locales.zh)) {
    if (!ui[key]) throw new Error('Missing label: ' + code + '/' + key);
  }
  if (code !== 'zh' && code !== 'en') copy[code] = readData('locales/' + code);
}

export function projectText(project, code) {
  const index = code === 'zh' ? 0 : 1;
  const fields = ['title', 'kind', 'desc'];
  if (project.image) fields.push('alt');
  const text = copy[code] ? copy[code][project.id]
    : Object.fromEntries(fields.map(key => [key, project[key]?.[index]]));
  for (const key of fields) {
    if (typeof text?.[key] !== 'string' || !text[key].trim()) {
      throw new Error(`Missing ${code} ${key} for ${project.id}`);
    }
  }
  return text;
}

function artwork(project, alt, code, repoURL) {
  const {id, image, imageCredit, imageCreditUrl, imageSource} = project;
  if (!image) {
    if (!drawings[id]) throw new Error('Missing artwork: ' + id);
    return `<div class="drawing" aria-hidden="true">${drawings[id]}</div>`;
  }
  const source = imageCreditUrl || repoURL + '/blob/main/' + imageSource;
  const attribution = imageCredit && imageCredit[0] === imageCredit[1];
  const credit = attribution ? imageCredit[0].replace(' ↗','') : locales[code].credit;
  const mapCredit = project.openFreeMap
    ? '<div class="map-credit"><a href="https://openfreemap.org/">OpenFreeMap</a> <a href="https://openmaptiles.org/">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></div>'
    : '';
  return `<img src="${prefixFor(code)}assets/projects/${e(image)}" alt="${e(alt)}" loading="lazy" decoding="async">${mapCredit}
      <a class="image-credit${attribution ? ' attribution' : ''}" href="${e(source)}" aria-label="${e(credit)}">${e(credit)}${icon('out')}</a>`;
}

export function renderCard(p, stars, code = 'zh') {
  const ui = locales[code];
  const {title, kind, desc, alt} = projectText(p, code);
  const {id, repo, tags, category, website, download, qqGroup} = p;
  const repoURL = 'https://github.com/GPDdev/' + encodeURIComponent(repo);
  if (!ui.categories[category] || category === 'all') throw new Error('Invalid category: ' + id);
  const keywords = [...p.title, ...p.kind, ...tags].join(' ');
  return `    <article id="${id}" class="project-card theme-${id}" data-repo="${e(repo)}" data-stars="${stars[repo]}" data-category="${category}" data-keywords="${e(keywords)}">
    <div class="project-art${p.image ? ' has-image' : ''}">
      ${artwork(p, alt, code, repoURL)}
    </div>
    <div class="project-body">
      <div class="card-meta"><span>${icon(category)}${e(kind)}</span><span class="stars" aria-label="${e(ui.starLabel)} ${stars[repo]}">${icon('star')}${stars[repo]}</span></div>
      <h3><a href="${e(repoURL)}">${e(title)}</a></h3>
      <p class="description">${e(desc)}</p>
      ${qqGroup ? `<p class="community-link">${e(ui.qq)} <strong>${e(qqGroup)}</strong></p>` : ''}
      <ul class="tags" aria-label="${e(ui.tech)}">${tags.map(t => `<li>${e(t)}</li>`).join('')}</ul>
      <div class="project-links">
        <a href="${e(repoURL)}">${icon('github')}GitHub</a>
        ${download ? `<a href="${e(download)}">${e(ui.download)}${icon('arrow')}</a>` : ''}
        ${website ? `<a href="${e(website)}">${e(p.websiteLabel ? ui.play : ui.visit)}${icon('out')}</a>` : ''}
      </div>
    </div>
    </article>`.replace(/^ +\n/gm, '');
}

function languages(active) {
  const ui = locales[active];
  const links = Object.entries(locales).map(([code, label]) =>
    `<a href="${pathFor(code)}" hreflang="${label.lang}" lang="${label.lang}"${code === active ? ' aria-current="page"' : ''}>${e(label.name)}${code === active ? icon('tick') : ''}</a>`);
  return `<details class="languages">
        <summary aria-label="${e(ui.language)} / ${e(ui.name)}">${icon('globe')}${e(ui.name)}${icon('down')}</summary>
        <div class="language-list">${links.join('\n          ')}</div>
      </details>`;
}

function controls(ui) {
  return `<div class="tools enhanced">
        <div class="search">
          ${icon('search')}<input type="search" aria-label="${e(ui.search)}" placeholder="${e(ui.search)}" autocomplete="off" maxlength="120" aria-controls="grid">
          <kbd aria-hidden="true">/</kbd><button type="button" class="clear" aria-label="${e(ui.clear)}" hidden>${icon('clear')}</button>
        </div>
        <div class="order">${icon('sort')}<select aria-label="${e(ui.sort)}" aria-controls="grid">
          <option value="stars">${e(ui.stars)}</option><option value="alpha">${e(ui.alpha)}</option>
        </select>${icon('down')}</div>
      </div>`;
}

export function renderPage(code, projects, {stars, checkedAt}) {
  const ui = locales[code];
  const url = base + pathFor(code);
  const prefix = prefixFor(code);
  const title = 'GPDdev / ' + ui.projects;
  const terms = ['zh','fz'].includes(code) ? 'terms/' : 'terms/en/';
  const date = new Date(checkedAt).toLocaleDateString(ui.lang, {timeZone:'Asia/Shanghai', dateStyle:'medium'});
  const alternate = Object.entries(locales).map(([k,t]) =>
    `<link rel="alternate" hreflang="${t.lang}" href="${base}${pathFor(k)}">`).join('\n  ');
  const filters = Object.entries(ui.categories).map(([key,label]) =>
    `<button type="button" data-filter="${key}" aria-pressed="${key === 'all'}" aria-controls="grid">${icon(key)}${e(label)}</button>`).join('\n      ');
  return `<!doctype html>
<html lang="${ui.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)}</title>
  <meta name="theme-color" content="#0d0e1c">
  <meta name="description" content="${e(ui.intro)}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(ui.intro)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${base}/assets/night.webp">
  <link rel="canonical" href="${url}">
  ${alternate}
  <link rel="alternate" hreflang="x-default" href="${base}/">
  <link rel="icon" type="image/png" href="${prefix}icon.png">
  <link rel="stylesheet" href="${prefix}assets/style.css">
  <link rel="stylesheet" href="${prefix}assets/covers.css">
  <script defer src="${prefix}assets/gallery.js"></script>
</head>
<body id="top">
  <a class="skip" href="#projects">${e(ui.browse)}</a>
  <header class="masthead">
    <div class="shell bar">
      <a class="brand" href="${pathFor(code)}"><img src="${prefix}icon.png" alt="" width="34" height="34">GPDdev</a>
      <nav>
        <a class="navlink" href="https://hachile.org/" aria-label="${e(ui.back)}">${icon('home')}<span>hachile.org</span></a>
        <a class="navlink" href="https://github.com/GPDdev" aria-label="GitHub">${icon('github')}<span>GitHub</span></a>
        ${languages(code)}
      </nav>
    </div>
  </header>
  <main>
    <section class="hero" aria-labelledby="headline">
      <img class="sky" src="${prefix}assets/night.webp" alt="" fetchpriority="high" width="2172" height="724">
      <div class="shell">
        <p class="eyebrow" lang="en"><span aria-hidden="true">&gt;_</span> Build / Simulate / Open source</p>
        <h1 id="headline" lang="en">Ideas into<br><em>working systems.</em></h1>
        <p class="intro">${e(ui.intro)}</p>
        <a class="browse" href="#projects">${e(ui.browse)}${icon('arrow')}</a>
      </div>
    </section>
    <section class="shell catalogue" id="projects" aria-labelledby="section-title">
      <header class="catalogue-bar">
        <h2 id="section-title">${e(ui.projects)} <span id="count" aria-live="polite" aria-atomic="true">${projects.length}</span></h2>
        ${controls(ui)}
      </header>
      <div class="filters enhanced" role="group" aria-label="${e(ui.filter)}">
      ${filters}
      </div>
      <div class="project-grid" id="grid">
${projects.map(p => renderCard(p, stars, code)).join('\n')}
      </div>
      <div class="no-results" hidden>
        <p>${e(ui.empty)}</p><button type="button">${e(ui.reset)}</button>
      </div>
    </section>
  </main>
  <footer class="shell">
    <a href="https://site.hachile.org/${terms}#tools">${e(ui.terms)}</a>
    <span>${e(ui.checked)} <time datetime="${e(checkedAt)}">${e(date)}</time></span>
    <a href="#top">${e(ui.top)}${icon('arrow')}</a>
  </footer>
  <script defer src="https://site.hachile.org/guide/embed-v1.js" integrity="sha384-Jwi9i9OC1APZ2h+zSwaFtfD6y4o9ZO8B/gTj1KJpLCWQmmEM4Kt9HVjHb44LIB/c" crossorigin="anonymous" referrerpolicy="origin"></script>
</body>
</html>
`;
}
