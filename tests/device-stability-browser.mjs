import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {mountCombatQA} from './helpers/combat-ui-browser.js';
const out=process.env.SB_DEVICE_OUT||'.local-validation/device-stability/browser';await fs.mkdir(out,{recursive:true});
const report={scope:'Chromium desktop/touch emulation and explicit lifecycle events; no physical touch, listening or Kakao claim',checks:[],errors:[]};
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:1366,height:768},hasTouch:true}),page=await context.newPage();
page.on('pageerror',e=>report.errors.push(e.message));const pass=(group,data={})=>{report.checks.push({group,status:'PASS',...data});console.log('PASS',group);};
const close=()=>page.locator('dialog[open] .dialog-header button').click();
const state=()=>page.evaluate(()=>__SB_DEV__.getState());
const body=()=>page.locator('.hand-cards>.word-card:not([hidden]) .card-body').first();
const point=async locator=>{const r=await locator.boundingBox();assert.ok(r);return{x:r.x+r.width/2,y:r.y+r.height/2};};
const dragStart=async()=>{const p=await point(body());await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x,p.y-30,{steps:3});await expect(page.locator('.drag-ghost')).toHaveCount(1);return p;};
let server;
try{
 if(process.argv.includes('--audio')){
  await page.goto('http://127.0.0.1:5173/');await page.locator('#start-run').waitFor();
  const before=await page.evaluate(async()=>{const{audio}=await import('/src/services/audio.js');return audio.context?.state??'NONE';});assert.notEqual(before,'running');
  await page.locator('.sound-toggle').tap();await page.waitForFunction(async()=>{const{audio}=await import('/src/services/audio.js');return audio.context?.state==='running';});
  await page.getByRole('slider',{name:'배경음'}).fill('0');await page.getByRole('checkbox',{name:'전체 음소거'}).check();
  await page.evaluate(async()=>{const{audio}=await import('/src/services/audio.js');await audio.context.suspend();});await page.getByRole('button',{name:'소리 확인',exact:true}).tap();await expect(page.locator('.sound-notice')).toContainText('음소거');
  const after=await page.evaluate(async()=>{const{audio}=await import('/src/services/audio.js');return {state:audio.context.state,muted:audio.muted,gain:audio.bgmBus.gain.value};});assert.deepEqual(after,{state:'running',muted:true,gain:0});pass('E first trusted emulated touch, suspended context retry, mute/zero preserved',{before,after,listening:'NOT RUN'});
 }else if(process.argv.includes('--production')){
  const root=path.resolve('dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.mp3':'audio/mpeg'};
  server=http.createServer(async(req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://local').pathname);if(!name.startsWith('/grammardealer/'))throw Error('base');const file=path.resolve(root,name.slice(15)||'index.html');if(!file.startsWith(root+path.sep))throw Error('path');const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]??'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base=`http://127.0.0.1:${server.address().port}/grammardealer/`,resources=[];
  page.on('response',r=>{if(new URL(r.url()).origin===new URL(base).origin)resources.push({path:new URL(r.url()).pathname,status:r.status()});});
  await page.goto(base+'#game');await page.locator('#start-run').waitFor();await expect(page.locator('.version-badge')).toHaveText('0.13.1');await page.reload();await page.locator('#start-run').waitFor();
  await page.locator('#player-name').fill('Device production QA');await page.locator('#start-run').click();await page.locator('#start-battle').click();await page.locator('#attack-submit').waitFor();
  await page.getByRole('button',{name:'튜토리얼 메뉴',exact:true}).click();await page.getByRole('button',{name:'튜토리얼 건너뛰기',exact:true}).click();await page.getByRole('button',{name:'건너뛰기',exact:true}).click();
  await expect(page.locator('#attack-submit')).toBeVisible();await page.getByRole('button',{name:'저장',exact:true}).click();await page.getByRole('button',{name:'슬롯 1 저장',exact:true}).click();await expect(page.getByRole('button',{name:'슬롯 1 불러오기',exact:true})).toBeEnabled();await close();
  const hand=await page.locator('.hand-cards>.word-card').evaluateAll(ns=>ns.map(n=>({id:n.dataset.cardId,text:n.textContent})));await page.reload();await page.locator('#start-run').waitFor();await page.getByRole('button',{name:'수동 저장 불러오기',exact:true}).click();await page.getByRole('button',{name:'슬롯 1 불러오기',exact:true}).click();await page.locator('#attack-submit').waitFor();
  assert.deepEqual(await page.locator('.hand-cards>.word-card').evaluateAll(ns=>ns.map(n=>({id:n.dataset.cardId,text:n.textContent}))),hand);await body().tap();await expect(page.locator('.combat-sentence .word-card')).toHaveCount(1);
  await page.waitForFunction(()=>document.querySelectorAll('.monster-image[data-ready=true]').length===2);
  assert.ok(resources.some(r=>r.path.endsWith('.js'))&&resources.some(r=>r.path.endsWith('.css')));assert.ok(resources.every(r=>r.path.startsWith('/grammardealer/')&&r.status===200),JSON.stringify(resources));pass('A production subpath, direct hash/reload, actual skip/save/load and input',{resources});
  const manifestUrl = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifestResponse = await context.request.get(new URL(manifestUrl,base).href);
  assert.equal(manifestResponse.status(),200);
  const manifest = await manifestResponse.json();
  assert.equal(manifest.display,'standalone');
  assert.equal(manifest.orientation,'any'); // v0.18.2: both orientations are first-class play.
  assert.equal(manifest.id,'/grammardealer/');
  assert.equal(manifest.scope,'/grammardealer/');
  const start = new URL(manifest.start_url,base);
  assert.equal(start.href,base+'#lobby');
  assert.equal((await context.request.get(start.href)).status(),200);
  const icons = [...manifest.icons,{src:await page.locator('link[rel=apple-touch-icon]').getAttribute('href'),sizes:'180x180'}];
  for(const icon of icons){
    const url = new URL(icon.src,base);
    assert.ok(url.pathname.startsWith(manifest.scope));
    const response = await context.request.get(url.href);
    assert.equal(response.status(),200);
    const file = await response.body();
    assert.equal(file.toString('ascii',1,4),'PNG');
    assert.equal(file.readUInt32BE(16)+'x'+file.readUInt32BE(20),icon.sizes);
  }
  assert.equal(await page.evaluate(async()=> (await navigator.serviceWorker.getRegistrations()).length),0);
  pass('Production manifest, start URL, three PNG icons and uninstalled tab on Pages subpath',{start:start.pathname+start.hash,icons:icons.length});
  // Deliberate optional-asset failure in a fresh isolated browser profile.
  const bad=await context.newPage();bad.on('pageerror',e=>report.errors.push(e.message));await bad.route(/\.(png|mp3)(\?|$)/,r=>r.abort());await bad.goto(base);await bad.locator('#player-name').fill('Asset fallback QA');await bad.locator('#start-run').click();await bad.locator('#start-battle').click();await expect(bad.locator('#attack-submit')).toBeVisible();await bad.locator('.sound-toggle').click();await expect(bad.locator('.sound-dialog')).toBeVisible();await bad.close();pass('A deliberately missing optional image/audio does not block entry or controls');
 }else{
  const cdp=await context.newCDPSession(page);await page.goto('http://127.0.0.1:5173/?debug=1#lobby');await page.locator('#start-run').waitFor();
  await page.evaluate(async()=>{const{LocalStore,newProfile}=await import('/src/services/localStore.js');const s=new LocalStore();await s.init();const p=newProfile('Device QA');p.guidedTutorialCompletedVersion='0.2.1';await s.saveProfile(p);});await page.reload();await page.locator('details summary').click();await page.locator('#run-seed').fill('device.0122');await page.locator('#start-run').click();await page.locator('#start-battle').click();await page.locator('#attack-submit').waitFor();
  if(await page.evaluate(()=>!!document.fullscreenElement))await page.locator('.fullscreen-toggle').tap();
  const initial=await state();assert.equal(initial.version,'0.12.1');assert.equal(initial.activeCardIds.length,28);
  await page.waitForFunction(()=>document.querySelectorAll('.monster-image[data-ready=true]').length===2);
  const rects=await page.evaluate(()=>Object.fromEntries(['.game-header','.enemy-area','.combat-middle','.combat-sentence','.hand-section','.hand-cards .word-card'].map(s=>[s,document.querySelector(s).getBoundingClientRect().toJSON()])));await page.screenshot({path:out+'/pc.png'});
  await page.getByRole('button',{name:'저장',exact:true}).click();await page.getByRole('button',{name:'슬롯 1 저장',exact:true}).click();await expect(page.getByRole('button',{name:'슬롯 1 불러오기',exact:true})).toBeEnabled();await close();
  const ids=initial.combat.handIds.slice(0,3);for(const id of ids)await page.locator(`.hand-cards [data-card-id="${id}"] .card-body`).tap();assert.deepEqual((await state()).combat.sentenceSlots.map(s=>s.cardInstanceId),ids);assert.equal((await state()).revision,initial.revision+3);
  const board=await page.locator('.combat-sentence').boundingBox();await dragStart();await page.mouse.move(board.x+board.width-6,board.y+board.height/2,{steps:3});await page.mouse.up();await expect(page.locator('.combat-sentence .word-card')).toHaveCount(4);
  const first=await point(page.locator('.combat-sentence .card-body').first()),last=await page.locator('.combat-sentence .word-card').last().boundingBox();await page.mouse.move(first.x,first.y);await page.mouse.down();await page.mouse.move(last.x+last.width-3,last.y+last.height/2,{steps:3});await page.mouse.up();assert.equal((await state()).combat.sentenceSlots.at(-1).cardInstanceId,ids[0]);
  await page.locator('#clear-sentence').click();const beforeCancel=await state();await dragStart();await page.mouse.move(board.x+100,board.y+100,{steps:3});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:3,y:3,button:'left',clickCount:1});assert.deepEqual(await state(),beforeCancel);
  const p=await point(body()),finger={id:1,x:Math.round(p.x),y:Math.round(p.y)},second={id:2,x:Math.round(p.x+45),y:Math.round(p.y)};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});finger.y-=30;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger]});await expect(page.locator('.drag-ghost')).toHaveCount(1);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,second]});await expect(page.locator('.drag-ghost')).toHaveCount(0);
  finger.x-=30;second.x+=30;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger,second]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.deepEqual(await state(),beforeCancel);assert.equal(await page.evaluate(()=>visualViewport.scale),1);await body().tap();await expect(page.locator('.combat-sentence .word-card')).toHaveCount(1);await page.locator('#clear-sentence').click();
  for(const event of ['pointercancel','lostpointercapture','blur','hidden','pageshow']){
   const before=await state();await dragStart();await page.evaluate(event=>{if(event==='pointercancel'||event==='lostpointercapture')document.querySelector('.drag-source .card-body').dispatchEvent(new PointerEvent(event,{pointerId:1,bubbles:true}));else if(event==='hidden'){Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));}else window.dispatchEvent(new Event(event));},event);await expect(page.locator('.drag-ghost')).toHaveCount(0);await page.mouse.up();assert.deepEqual(await state(),before);await body().click();await expect(page.locator('.combat-sentence .word-card')).toHaveCount(1);await page.locator('#clear-sentence').click();
  }pass('B rapid taps, insert/reorder, final up outside, two fingers, cancellation and next input',{scale:1,syntheticLifecycle:['pointercancel','lostpointercapture','blur','hidden','pageshow']});
  const preDialog=await state();await page.getByRole('button',{name:'사전',exact:true}).click();await page.getByRole('searchbox',{name:'원정 사전 검색'}).fill('be');await expect(page.locator('.dictionary-entry')).not.toHaveCount(0);await page.getByRole('searchbox',{name:'원정 사전 검색'}).fill('');const scroller=await page.locator('.dialog-body').boundingBox();await page.mouse.move(scroller.x+scroller.width/2,scroller.y+scroller.height/2);await page.mouse.wheel(0,700);await page.waitForFunction(()=>document.querySelector('.dialog-body').scrollTop>0);await close();assert.deepEqual(await state(),preDialog);
  const candidate=await page.evaluate(async()=>{const {formsForCard,registryForVersion}=await import('/src/data/language/index.js');const s=__SB_DEV__.getState();return s.combat.handIds.find(id=>formsForCard(s.cardInstances[id],{registry:registryForVersion(s.version)}).length>1);});assert.ok(candidate);await page.locator(`.hand-cards [data-card-id="${candidate}"] .card-body`).tap();await page.locator('.combat-sentence .form-button').tap();await page.locator('.form-choice:not(.current)').first().tap();await page.locator('#clear-sentence').click();
  const beforeDiscard=await state();await page.locator('.hand-cards .card-select').first().tap();assert.deepEqual(await state(),beforeDiscard);await page.locator('#discard-selected').tap();assert.equal((await state()).combat.exchangesRemaining,beforeDiscard.combat.exchangesRemaining-1);assert.equal((await state()).combat.turnsRemaining,beforeDiscard.combat.turnsRemaining);
  await page.locator('.sound-toggle').tap();const slider=page.getByRole('slider',{name:'배경음'});await slider.focus();await page.keyboard.press('Home');assert.equal(await slider.inputValue(),'0');await slider.fill('37');await page.getByRole('button',{name:'소리 확인',exact:true}).tap();await close();
  await page.evaluate(()=>{window.savedFullscreen=document.documentElement.requestFullscreen;document.documentElement.requestFullscreen=undefined;});await page.locator('.fullscreen-toggle').tap();await page.getByRole('textbox',{name:'게임 주소'}).selectText();assert.equal(await page.evaluate(()=>getSelection().toString()||document.activeElement.value),'https://yeomt.github.io/grammardealer/#lobby');await page.getByRole('button',{name:'현재 화면에서 계속'}).tap();await page.evaluate(()=>document.documentElement.requestFullscreen=savedFullscreen);pass('C dictionary scroll/search, form, discard, native slider and fallback address');
  await dragStart();await page.evaluate(()=>window.dispatchEvent(new Event('resize')));await expect(page.locator('.drag-ghost')).toHaveCount(1);await page.mouse.up();
  await page.locator('.fullscreen-toggle').click();await page.waitForFunction(()=>!!document.fullscreenElement);await dragStart();assert.equal(await page.evaluate(()=>document.querySelector('.drag-ghost').parentElement===document.fullscreenElement),true);const fsBoard=await point(page.locator('.combat-sentence'));await page.mouse.move(fsBoard.x,fsBoard.y,{steps:3});await page.mouse.up();await expect(page.locator('.combat-sentence .word-card')).toHaveCount(1);await page.locator('#clear-sentence').click();await page.locator('.fullscreen-toggle').click();
  await dragStart();await page.setViewportSize({width:1180,height:820});await expect(page.locator('.drag-ghost')).toHaveCount(0);await page.mouse.up();await body().tap();await page.locator('#clear-sentence').click();await page.screenshot({path:out+'/tablet.png'});
  await page.setViewportSize({width:844,height:390});await page.evaluate(()=>scrollTo(1000,0));assert.equal(await page.evaluate(()=>document.documentElement.dataset.handheld==='true'&&document.documentElement.scrollWidth<=innerWidth+1),true,'0.13 handheld fits viewport; desktop retains its own layout');await page.evaluate(()=>scrollTo(0,0));await page.setViewportSize({width:1366,height:768});pass('D fullscreen host/drop, unchanged and changed viewport, tablet recovery and narrow horizontal access');
  await page.reload();await page.locator('#start-run').waitFor();await page.getByRole('button',{name:'수동 저장 불러오기',exact:true}).click();await page.getByRole('button',{name:'슬롯 1 불러오기',exact:true}).click();await page.locator('#attack-submit').waitFor();assert.deepEqual(await state(),initial);
  await page.evaluate(()=>location.hash='lobby');await page.locator('#start-run').waitFor();await page.goBack();await page.locator('#attack-submit').waitFor();assert.deepEqual(await state(),initial);await page.goForward();await page.locator('#start-run').waitFor();
  pass('A/F saved 0.12.1 run, IDs/RNG/resources restored exactly; history and unchanged geometry',{version:initial.version,cardCount:initial.activeCardIds.length,rects,gap:768-rects['.hand-cards .word-card'].bottom});
  // Existing assigned-state helper: legal owned runes + 14 existing WORD copies,
  // solely to exercise paging and rune ordering, not an acquisition/run claim.
  await page.evaluate(mountCombatQA);await page.evaluate(()=>{const s=q.c.getState(),ids=['rune.short','rune.perfectSentence'];s.runes.orderedInstanceIds=ids;s.runes.instances=Object.fromEntries(ids.map(id=>[id,{instanceId:id,runeId:id,level:1}]));s.combat.handIds=s.activeCardIds.slice(0,14);s.combat.drawIds=s.activeCardIds.slice(14);s.combat.rulesSnapshot.handLimit=14;q.c._state=s;q.show();});
  const order=()=>page.evaluate(()=>q.c.getState().runes.orderedInstanceIds),original=await order();const handle=()=>page.locator('.rune-drag-handle').first();
  const h=await point(handle()),r=await page.locator('.rune-slot[data-rune-index]').nth(1).boundingBox();await page.mouse.move(h.x,h.y);await page.mouse.down();await page.mouse.move(r.x+25,r.y+r.height-4,{steps:3});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:3,y:3,button:'left',clickCount:1});assert.deepEqual(await order(),original);
  await page.mouse.move(h.x,h.y);await page.mouse.down();await page.mouse.move(r.x+25,r.y+r.height-4,{steps:3});await page.mouse.up();assert.deepEqual(await order(),[...original].reverse());
  const rh=await point(handle()),f={id:1,x:Math.round(rh.x),y:Math.round(rh.y)};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[f]});f.y+=25;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[f]});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[f,{id:2,x:f.x-25,y:f.y}]});await expect(page.locator('.rune-drag-source')).toHaveCount(0);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.deepEqual(await order(),[...original].reverse());await handle().focus();await page.keyboard.press('ArrowDown');assert.deepEqual(await order(),original);
  const beforePage=await page.evaluate(()=>q.c.getState());await page.getByRole('button',{name:'다음 손패 페이지',exact:true}).tap();assert.deepEqual(await page.evaluate(()=>q.c.getState()),beforePage);await page.getByRole('button',{name:'이전 손패 페이지',exact:true}).tap();assert.deepEqual(await page.evaluate(()=>q.c.getState()),beforePage);pass('B/C assigned rune final coordinates/multitouch/keyboard and 14-card paging');
 }
 assert.deepEqual(report.errors,[]);report.status='PASS';
}catch(e){report.status='FAIL';report.failure=e.stack;throw e;}finally{await fs.writeFile(out+'/result.json',JSON.stringify(report,null,2));await browser.close();if(server)await new Promise(r=>server.close(r));}
