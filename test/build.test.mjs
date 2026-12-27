import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sortedProjects, fetchStars, renderCard, renderEnglishPage, escapeHTML, root } from '../scripts/build.mjs';
const projects = JSON.parse(await readFile(root + 'data/projects.json','utf8'));
test('all 25 unique projects, requested removals, no IASR pin',()=>{
  assert.equal(projects.length,25);
  assert.equal(new Set(projects.map(p=>p.repo)).size,25);
  for (const name of ['screenanswer','mentor-match','jinke','University-faculty-information-system-demo-','IASR','TongjiTap','StrideTune','LiveCue','hanhua','learn.hachile.org','tjwild.hachile.org','agi.hachile.org','DayChime','events.hachile.org','BirthdayPost','mail.hachile.org','bbs-sysop','last-bus-jiasong','Shijian-Toolkit']) assert.ok(projects.some(p=>p.repo===name));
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
test('cards have bilingual text, safe markup, sources and unique art',()=>{
  assert.equal(escapeHTML('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
  for(const p of projects) {
    const html=renderCard(p,0,{[p.repo]:0});
    assert.match(html,/data-en=/);
    assert.ok(html.includes('https://github.com/GPDdev/'+p.repo));
    assert.ok(!html.includes('featured'));
    if(p.image) assert.ok(html.includes(p.imageCreditUrl || '/blob/main/'+p.imageSource));
  }
});

test('English route has translated HTML, local assets and a working return link without JavaScript',async()=>{
  const chinese = await readFile(root + 'index.html','utf8');
  const english = renderEnglishPage(chinese);
  assert.match(chinese, /<html lang="zh-CN">/);
  assert.match(chinese, /id="lang-toggle" href="\/en\/"/);
  assert.match(english, /<html lang="en">/);
  assert.match(english, /id="lang-toggle" href="\/"[^>]*>中文<\/a>/);
  assert.match(english, /rel="canonical" href="https:\/\/dev\.hachile\.org\/en\/"/);
  assert.match(english, /property="og:url" content="https:\/\/dev\.hachile\.org\/en\/"/);
  assert.match(english, /name="description" content="Software, tools, and experiments/);
  for (const html of [chinese, english]) {
    assert.match(html, /hreflang="zh-CN" href="https:\/\/dev\.hachile\.org\/"/);
    assert.match(html, /hreflang="en" href="https:\/\/dev\.hachile\.org\/en\/"/);
    const scripts = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) ?? [];
    assert.equal(scripts.length, 1);
    assert.match(scripts[0], /^<script defer src="https:\/\/site\.hachile\.org\/guide\/embed-v1\.js" integrity="sha384-[A-Za-z0-9+/]{64}" crossorigin="anonymous" referrerpolicy="origin"><\/script>$/);
  }
  assert.doesNotMatch(english, /(?:src|href)="(?:assets\/|icon\.png)/);
  assert.match(english, /href="\.\.\/assets\/style\.css"/);
  assert.match(english, /src="\.\.\/icon\.png"/);
  assert.match(english, />Back to hachile\.org<\/a>/);
  assert.match(english, />Software for everyday life\. Tools for exploration\. Experiments made real\.<\/p>/);
  const cards = html => [...html.matchAll(/<article[^>]*data-repo="([^"]*)" data-stars="(\d+)"/g)].map(match=>match.slice(1));
  assert.equal(cards(english).length,25);
  assert.deepEqual(cards(english), cards(chinese));
  for (const project of projects) {
    assert.ok(english.includes('>' + escapeHTML(project.title[1]) + '</h3>'));
    assert.ok(english.includes('>' + escapeHTML(project.desc[1]) + '</p>'));
    if(project.image) assert.ok(english.includes('alt="' + escapeHTML(project.alt[1]) + '"'));
  }
});

test('English text and image alternatives retain safe escaping',()=>{
  const source = '<p data-en="A &amp; B &lt;script&gt;">中文<br>内容</p><img src="assets/projects/demo.png" alt="中文" data-en-alt="A &quot;quoted&quot; image">';
  const english = renderEnglishPage(source);
  assert.match(english, />A &amp; B &lt;script&gt;<\/p>/);
  assert.match(english, /src="\.\.\/assets\/projects\/demo\.png" alt="A &quot;quoted&quot; image"/);
  assert.doesNotMatch(english, /&amp;amp;|<script>|中文|<br>/);
});

test('the last bus card links to a playable local game on both routes',async()=>{
  const game = projects.find(p=>p.repo==='last-bus-jiasong');
  const html = renderCard(game,0,{[game.repo]:0});
  assert.ok(html.includes('id="lastbus"'));
  assert.ok(html.includes('href="https://dev.hachile.org/games/last-bus/"'));
  assert.ok(html.includes('>在线游玩</span>'));
  assert.ok(renderEnglishPage(html).includes('>Play now</span>'));
  const page = await readFile(root + 'games/last-bus/index.html','utf8');
  assert.ok(page.includes('<title>最后一班嘉松线</title>'));
  assert.ok(page.includes('three.js authors'));
  assert.doesNotMatch(page, /<script[^>]+\bsrc=/i);
});

test('Shijian has a stable anchor, screenshot and Windows download on both routes',()=>{
  const p = projects.find(project=>project.repo==='Shijian-Toolkit');
  const card = renderCard(p,0,{[p.repo]:0});
  const en = renderEnglishPage(card);
  for (const html of [card,en]) {
    assert.ok(html.includes('id="shijian"'));
    assert.ok(html.includes('href="https://github.com/GPDdev/Shijian-Toolkit/releases/latest/download/Shijian-Toolkit-Windows-x64.zip"'));
    assert.ok(html.includes('assets/projects/shijian.png'));
  }
  assert.ok(card.includes('>下载 Windows 版<'));
  assert.ok(en.includes('>Windows download<'));
});
test('the BBS game has a bilingual play link and standalone game file', async () => {
  const p = projects.find(p => p.repo === 'bbs-sysop');
  const card = renderCard(p, 0, {[p.repo]: 0});
  assert.ok(card.includes('href="https://dev.hachile.org/games/bbs-sysop/"'));
  assert.ok(card.includes('>在线游玩</span>'));
  assert.ok(renderEnglishPage(card).includes('>Play now</span>'));
  const game = await readFile(root + 'games/bbs-sysop/index.html', 'utf8');
  assert.ok(game.includes('<title>站长：1998—2026</title>'));
  assert.doesNotMatch(game, /<script[^>]+src=/i);
});

test('Zhenxu Studio links to the public repository in both languages',()=>{
  const p = projects.find(item=>item.repo==='ZhenxuStudio');
  const card = renderCard(p,0,{ZhenxuStudio:0});
  for(const html of [card,renderEnglishPage(card)]){
    assert.ok(html.includes('id="zhenxu"'));
    assert.ok(html.includes('href="https://github.com/GPDdev/ZhenxuStudio"'));
    assert.ok(html.includes('assets/projects/zhenxu.png'));
  }
});
