import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sortedProjects, fetchStars, root } from '../scripts/build.mjs';
import { locales, renderCard, renderPage, projectText, escapeHTML } from '../scripts/render.mjs';
const projects = JSON.parse(await readFile(root + 'data/projects.json','utf8'));
test('all 26 unique projects, requested removals, no IASR pin',()=>{
  assert.equal(projects.length,26);
  assert.equal(new Set(projects.map(p=>p.repo)).size,26);
  for (const name of ['screenanswer','mentor-match','jinke','University-faculty-information-system-demo-','IASR','TongjiTap','StrideTune','LiveCue','hanhua','learn.hachile.org','tjwild.hachile.org','agi.hachile.org','DayChime','events.hachile.org','BirthdayPost','mail.hachile.org','bbs-sysop','last-bus-jiasong','Shijian-Toolkit','GuiHui']) assert.ok(projects.some(p=>p.repo===name));
  assert.ok(!projects.some(p=>/Lithium|Mars-Base|GHCollege/.test(p.repo)));
  const sample = [{repo:'IASR'},{repo:'Alpha'},{repo:'Zebra'}];
  assert.deepEqual(sortedProjects(sample,{IASR:1,Alpha:1,Zebra:5}).map(p=>p.repo),['Zebra','Alpha','IASR']);
  assert.deepEqual(sample.map(p=>p.repo),['IASR','Alpha','Zebra']);
});
test('star refresh fails closed on errors or invalid counts',async()=>{
  const p = [{repo:'one'}];
  const response = data => async()=>({ok:true,json:async()=>data});
  assert.equal((await fetchStars(p,response({full_name:'GPDdev/one',stargazers_count:0}))).stars.one,0);
  await assert.rejects(fetchStars(p,async()=>({ok:false,status:403})),/403/);
  for(const count of [undefined,-1,'5',NaN]) await assert.rejects(fetchStars(p,response({full_name:'GPDdev/one',stargazers_count:count})),/Invalid/);
  await assert.rejects(fetchStars(p,response({full_name:'other/one',stargazers_count:1})),/Invalid/);
});

const snapshot = JSON.parse(await readFile(root + 'data/stars.json', 'utf8'));
const sorted = sortedProjects(projects, snapshot.stars);
const codes = ['zh','fz','en','ja','ko','de','fr','it'];
const route = code => code === 'zh' ? '/' : '/' + code + '/';

test('all eight language routes are self-contained and share the same 26 ordered projects', async () => {
  assert.deepEqual(Object.keys(locales), codes);
  assert.equal(new Set(projects.map(p=>p.id)).size,26);
  assert.equal(new Set(projects.map(p=>p.category)).size,6);
  for (const code of codes) {
    const ui = locales[code];
    const html = renderPage(code, sorted, snapshot);
    const page = await readFile(root + route(code).slice(1) + 'index.html', 'utf8');
    const url = 'https://dev.hachile.org' + route(code);
    for (const source of [html, page]) {
      assert.ok(source.includes(`<html lang="${ui.lang}">`));
      assert.ok(source.includes(`rel="canonical" href="${url}"`));
      assert.ok(source.includes(`property="og:url" content="${url}"`));
      assert.ok(source.includes(`<meta name="description" content="${escapeHTML(ui.intro)}"`));
      assert.equal(source.match(/aria-current="page"/g)?.length,1);
      assert.equal(source.match(/data-filter=/g)?.length,7);
      assert.equal(source.match(/<script /g)?.length,2);
      assert.match(source, /<script defer src="https:\/\/site\.hachile\.org\/guide\/embed-v1\.js" integrity="sha384-[A-Za-z0-9+/]{64}" crossorigin="anonymous" referrerpolicy="origin"><\/script>/);
      assert.ok(source.includes('href="https://hachile.org/"'));
      assert.ok(source.includes('href="https://site.hachile.org/terms/'));
      for (const other of codes) {
        const lang = locales[other].lang;
        assert.ok(source.includes(`hreflang="${lang}" href="https://dev.hachile.org${route(other)}"`));
        assert.ok(source.includes(`<a href="${route(other)}" hreflang="${lang}" lang="${lang}"${other === code ? ' aria-current="page"' : ''}>${locales[other].name}`));
      }
      const prefix = code === 'zh' ? '' : '../';
      for(const file of ['icon.png','assets/night.webp','assets/style.css','assets/covers.css','assets/gallery.js']) {
        assert.ok(source.includes('="' + prefix + file + '"'));
      }
      const order = [...source.matchAll(/data-repo="([^"]+)" data-stars="(\d+)"/g)].map(m=>[m[1],Number(m[2])]);
      assert.deepEqual(order,sorted.map(p=>[p.repo,snapshot.stars[p.repo]]));
    }
  }
});

test('every language has project copy, image alternatives, sources and working actions', () => {
  for (const p of projects) {
    const descriptions = new Set();
    for(const code of codes) {
      const text = projectText(p, code);
      const ui = locales[code];
      const html = renderCard(p, snapshot.stars, code);
      descriptions.add(text.desc);
      assert.ok(html.includes('id="' + p.id + '"'));
      assert.ok(html.includes('href="https://github.com/GPDdev/' + p.repo + '"'));
      assert.ok(html.includes('>' + escapeHTML(text.title) + '</a></h3>'));
      assert.ok(html.includes(escapeHTML(text.desc)));
      assert.ok(html.includes(escapeHTML(text.kind)));
      assert.ok(html.includes('data-category="' + p.category + '"'));
      assert.ok(!html.includes('undefined'));
      if (p.image) {
        assert.ok(html.includes('alt="' + escapeHTML(text.alt) + '"'));
        assert.ok(html.includes(p.imageCreditUrl || '/blob/main/' + p.imageSource));
      } else assert.ok(html.includes('class="drawing"'));
      if (p.id === 'guihui') {
        for (const url of ['https://openfreemap.org/', 'https://openmaptiles.org/', 'https://www.openstreetmap.org/copyright']) {
          assert.ok(html.includes('href="' + url + '"'));
        }
      }
      if (p.website) {
        assert.ok(html.includes('href="' + p.website + '"'));
        assert.ok(html.includes(escapeHTML(p.websiteLabel ? ui.play : ui.visit)));
      }
      if (p.download) {
        assert.ok(html.includes('href="' + p.download + '"'));
        assert.ok(html.includes(escapeHTML(ui.download)));
      }
    }
    assert.equal(descriptions.size,codes.length,p.id);
  }
});

test('project text and alternatives are escaped, missing translations block the build', () => {
  const text = 'A & B <script> "quote"';
  const p = {...projects.find(item=>item.image),desc:[text,text],alt:[text,text]};
  assert.equal(escapeHTML(text), 'A &amp; B &lt;script&gt; &quot;quote&quot;');
  for(const code of ['zh','en']) {
    const html = renderCard(p, snapshot.stars, code);
    assert.ok(html.includes('alt="' + escapeHTML(text) + '"'));
    assert.ok(html.includes('>' + escapeHTML(text) + '</p>'));
    assert.doesNotMatch(html, /&amp;amp;|<script>/);
  }
  assert.throws(()=>projectText({...p, id:'missing'}, 'it'), /Missing it title/);
  assert.throws(()=>projectText({...p, alt:['','']}, 'en'), /Missing en alt/);
});

test('standalone Chinese games keep play links, titles and notices', async () => {
  for (const [id,path,name] of [['lastbus','last-bus','最后一班嘉松线'],['sysop','bbs-sysop','站长：1998—2026']]) {
    const p = projects.find(p=>p.id===id);
    assert.equal(p.website, 'https://dev.hachile.org/games/' + path + '/');
    assert.ok(p.websiteLabel);
    const game = await readFile(root + 'games/' + path + '/index.html','utf8');
    assert.ok(game.includes('<title>' + name + '</title>'));
    assert.doesNotMatch(game, /<script[^>]+\bsrc=/i);
    if (id === 'lastbus') assert.ok(game.includes('three.js authors'));
    else assert.match(await readFile(root + 'games/bbs-sysop/LICENSE','utf8'), /MIT License/);
  }
});

test('TongjiTap, Shijian, Zhenxu, GuiHui, Hachmail and video lessons retain direct access', () => {
  const byId = Object.fromEntries(projects.map(p=>[p.id,p]));
  assert.equal(byId.taploop.website,'https://tap.hachile.org/');
  assert.equal(byId.taploop.qqGroup,'934139029');
  assert.equal(byId.shijian.download,'https://github.com/GPDdev/Shijian-Toolkit/releases/latest/download/Shijian-Toolkit-Windows-x64.zip');
  assert.equal(byId.shijian.image,'shijian.png');
  assert.equal(byId.zhenxu.repo,'ZhenxuStudio');
  assert.equal(byId.zhenxu.image,'zhenxu.png');
  assert.equal(byId.guihui.repo,'GuiHui');
  assert.equal(byId.guihui.download,'https://github.com/GPDdev/GuiHui/releases/latest/download/GuiHui-Windows-x64.exe');
  assert.equal(byId.guihui.image,'guihui.png');
  assert.equal(byId.hachmail.website,'https://mail.hachile.org/');
  assert.equal(byId.learn.website,'https://learn.hachile.org/');
});
