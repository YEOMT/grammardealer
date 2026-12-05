import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {RUNE_ART} from '../src/ui/runeArtManifest.js';
const base=process.env.SB_PRODUCTION_URL||'http://127.0.0.1:5195/grammardealer/';
const out=process.env.SB_PRODUCTION_OUT||'.local-validation/v0171/production';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--proxy-server=direct://','--proxy-bypass-list=*']});
const context=await browser.newContext({viewport:process.env.SB_PRODUCTION_PORTRAIT?{width:390,height:690}:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
const page=await context.newPage();page.setDefaultTimeout(12000);
const report={scope:'Compiled production /grammardealer/; isolated fresh profile; trusted UI clicks/taps only, no state/debug injection',responses:[],errors:[],failed:[],notRun:['Physical iOS/Android','Actual listening','Natural 50-battle campaign']};
page.on('pageerror',error=>report.errors.push(error.message));
report.rankingRequests=[];page.on('request',request=>{const url=request.url();if(new URL(url).origin!==new URL(base).origin&&/firestore|firebaseio|hall-of-fame|leaderboard/.test(url))report.rankingRequests.push(url);});
page.on('requestfailed',request=>report.failed.push({url:request.url(),error:request.failure()?.errorText}));
page.on('response',response=>{if(response.url().startsWith(new URL(base).origin))report.responses.push({url:response.url(),status:response.status(),contentType:response.headers()['content-type']});});
try{
 await page.goto(base+'#lobby');await page.locator('#start-run').waitFor();
 report.runeAssets=[];
 for(const [id,art] of Object.entries(RUNE_ART)){
  const response=await page.request.get(base+art.file),bytes=await response.body();assert.equal(response.status(),200);
  const hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(bytes),hash(await fs.readFile('public/'+art.file)));
  const size=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();return[img.naturalWidth,img.naturalHeight];},base+art.file);assert.deepEqual(size,[120,120]);report.runeAssets.push({id,status:response.status(),size,sha256:hash(bytes)});
 }
 assert.equal(report.runeAssets.length,22);

 const manifest=await (await page.request.get(base+'manifest.webmanifest')).json();assert.equal(manifest.scope,'/grammardealer/');assert.equal(manifest.start_url,'/grammardealer/#lobby');assert.equal(manifest.display,'standalone');assert.equal(manifest.orientation,'any');for(const icon of manifest.icons){const r=await page.request.get(base+icon.src);assert.equal(r.status(),200);assert.ok(r.headers()['content-type'].includes('image/png'));}report.manifest={scope:manifest.scope,display:manifest.display,icons:manifest.icons.length};await page.locator('.lobby-install .app-install').tap();await expect(page.getByRole('region',{name:'앱으로 실행'})).toBeVisible();await page.getByRole('button',{name:'현재 화면에서 계속',exact:true}).tap();
 await page.locator('#player-name').fill('Production UI QA');await page.locator('#start-run').tap();
 await page.locator('#start-battle').waitFor();await page.locator('#start-battle').tap();
 await page.locator('#guided-confirm').waitFor();await expect(page.locator('[data-tutorial-step="1"]')).toBeVisible();await page.locator('#guided-confirm').tap();
 const be=page.locator('.hand-cards .word-card').filter({has:page.locator('.card-word').filter({hasText:/^be$/})});await expect(be).toHaveCount(1);await be.locator('.card-body').tap();
 await expect(page.locator('.combat-sentence .card-word')).toHaveText('be');
 await page.screenshot({path:out+'/tutorial-be.png'});report.tutorial='entry → acknowledgement → actual be tap/board placement';
 await page.getByRole('button',{name:'튜토리얼 메뉴',exact:true}).tap();await page.getByRole('button',{name:'튜토리얼 건너뛰기',exact:true}).tap();
 await page.getByRole('dialog').getByRole('button',{name:'건너뛰기',exact:true}).tap();
 await expect(page.locator('.guided-coach')).toHaveCount(0);await expect(page.locator('#attack-submit')).toBeVisible();
 await expect(page.locator('.mobile-resources>div').first()).toContainText('6/6');
 const beforeHand=await page.locator('.hand-cards .word-card').count();await page.locator('.prepare-button').tap();
 await expect(page.locator('.mobile-resources>div').first()).toContainText('5/6');await expect(page.locator('.prepare-button')).toBeEnabled();
 report.regular={beforeHand,afterHand:await page.locator('.hand-cards .word-card').count(),resources:await page.locator('.mobile-resources').innerText()};
 await page.waitForFunction(()=>[...document.querySelectorAll('.monster-image')].some(n=>n.complete&&n.naturalWidth>0));
 await page.waitForFunction(()=>document.querySelector('.combat-backdrop[data-ready=true]'));await page.screenshot({path:out+'/regular-prepare.png'});

 if(process.env.SB_PRODUCTION_PORTRAIT){
  await page.locator('.hand-cards>.word-card:not([hidden]) .card-body').first().tap();
  await page.locator('.combat-sentence .card-body').first().tap();await expect(page.locator('.card-editor-dialog')).toBeVisible();
  await page.getByRole('button',{name:'손패로 회수',exact:true}).scrollIntoViewIfNeeded();await page.screenshot({path:out+'/portrait-card-editor.png'});
  await page.getByRole('button',{name:'손패로 회수',exact:true}).tap();await expect(page.locator('.combat-sentence .word-card')).toHaveCount(0);
  await page.locator('.mobile-battle-menu').tap();await expect(page.getByRole('dialog').getByRole('button',{name:'로비',exact:true})).toBeVisible();await page.locator('dialog[open] .dialog-header button').tap();
  report.portraitEditor='real hand placement → editor → return; menu lobby accessible';
 }
 const pc=await browser.newPage({viewport:{width:1280,height:720}});await pc.goto(base+'#lobby');await pc.locator('#player-name').fill('Production PC QA');await pc.locator('#start-run').click();await pc.locator('#start-battle').click();await pc.locator('#guided-confirm').waitFor();await pc.getByRole('button',{name:'튜토리얼 메뉴',exact:true}).click();await pc.getByRole('button',{name:'튜토리얼 건너뛰기',exact:true}).click();await pc.getByRole('dialog').getByRole('button',{name:'건너뛰기',exact:true}).click();await expect(pc.locator('.guided-coach')).toHaveCount(0);const hb=await pc.locator('.hand-cards>.word-card:not([hidden])').first().boundingBox();assert.equal(hb.height,102);assert.equal(await pc.locator('.combat-sentence').getAttribute('data-columns'),'12');report.compiledPC={hand:hb,boardBody:await pc.locator('.responsive-battle').evaluate(n=>getComputedStyle(n).getPropertyValue('--board-body'))};assert.equal(report.compiledPC.boardBody.trim(),'64px');await pc.close();
 const resources=report.responses.filter(r=>/\.(js|css)(\?|$)|assets\/(lobby|stages)\/.+\.(png|mp3)(\?|$)/.test(r.url));
 assert.ok(resources.some(r=>r.url.endsWith('.js')));assert.ok(resources.some(r=>r.url.endsWith('.css')));
 for(const path of ['assets/lobby/background.png','assets/stages/stage-01/entry.png','assets/stages/stage-01/combat.png'])assert.ok(resources.some(r=>r.url.endsWith(path)&&r.status===200),path);
 assert.ok(resources.every(r=>r.status>=200&&r.status<300));assert.ok(resources.filter(r=>/\.(js|css)$/.test(r.url)).every(r=>!r.contentType?.includes('text/html')));assert.deepEqual(report.errors,[]);
 assert.deepEqual(report.failed.filter(r=>!r.error?.includes('ERR_ABORTED')),[]);assert.deepEqual(report.rankingRequests,[]);report.status='PASS';
}catch(error){report.status='FAIL';report.error=error.stack;throw error;}finally{await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));await context.close();await browser.close();}
