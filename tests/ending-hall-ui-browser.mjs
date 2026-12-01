/** Display fixtures and real DOM interaction. No public Firebase or natural campaign claim. */
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {visibleArea} from './helpers/link-viewport-browser.js';
const base=process.env.SB_BASE_URL||'http://127.0.0.1:5174/';
const out=process.env.SB_ENDING_UI_OUT||'.local-validation/monster-ending/ending-ui';
const only=process.argv.find(arg=>arg.startsWith('--section='))?.slice(10);
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch();let context,page;
const report={scope:'Chromium display fixtures and DOM interaction; public Firebase / physical devices NOT RUN',checks:[],captures:[],errors:[]};
async function boot(width=1440,height=900,touch=false){
  await context?.close();context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});page=await context.newPage();
  page.setDefaultTimeout(8000);page.on('pageerror',error=>report.errors.push(error.message));
  await page.goto(base+'#lobby');await page.locator('#start-run').waitFor();
}
async function capture(name){await page.screenshot({path:`${out}/${name}.png`});report.captures.push(name+'.png');}
async function check(name,fn){if(only&&!name.startsWith(only))return;try{report.checks.push({name,status:'PASS',evidence:await fn()});console.log('PASS',name);}catch(error){report.checks.push({name,status:'FAIL',error:error.stack});console.error('FAIL',name,error.message);}}
try{
  await check('A-ending-display-skip-replay-cleanup',async()=>{
    await boot();await page.evaluate(async()=>{
      const {renderEnding}=await import('/src/ui/ending.js');window.endingUI={done:0,show:options=>{endingUI.cleanup=renderEnding(document.querySelector('#app'),{...options,onDone:()=>endingUI.done++});}};endingUI.show();
    });
    await expect(page.locator('.ending-overlay')).toHaveAttribute('data-stage','fade');
    await page.waitForFunction(()=>document.querySelector('.ending-overlay')?.dataset.stage==='credits');
    await expect(page.locator('.ending-content h1')).toHaveText('SYNTAX ATLAS');
    const confirmed=await page.evaluate(async()=>(await import('/src/ui/endingConfig.js')).ENDING_PRESENTATION.creatorName);
    if(confirmed.trim())await expect(page.locator('.ending-credit')).toHaveText(`기획 · 제작 ${confirmed.trim()}`);
    else await expect(page.locator('.ending-credit')).toHaveCount(0);
    assert.ok(!(await page.locator('.ending-content').innerText()).includes('〈제작자명〉'));
    await page.locator('.ending-content').evaluate(n=>Promise.all(n.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))));
    await capture('ending-credits-pc');await page.locator('#skip-ending').click();assert.equal(await page.evaluate(()=>endingUI.done),1);
    await page.evaluate(()=>{endingUI.show({durations:{fade:20,message:20,credits:20}});endingUI.cleanup();});
    await page.waitForTimeout(90);assert.equal(await page.evaluate(()=>endingUI.done),1);await expect(page.locator('.ending-overlay')).toHaveCount(0);
    await page.evaluate(()=>endingUI.show({durations:{fade:20,message:20,credits:20}}));await page.waitForFunction(()=>endingUI.done===2);await expect(page.locator('.ending-overlay')).toHaveCount(0);
    await page.evaluate(()=>endingUI.show());await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>endingUI.done),3);
    return {configuredCredit:Boolean(confirmed.trim()),skipOnce:true,cleanupCancels:true,replayDisplayOnly:true};
  });
  await check('B-hall-states-text-query-and-close',async()=>{
    await boot(844,390,true);await page.evaluate(async()=>{
      const {openHallOfFame}=await import('/src/ui/hallOfFame.js');window.hallUI={calls:0,state:'UNCONFIGURED',entries:[],own:{displayName:'QA',clearedBattles:49,bestDamage:9000,bestSentence:'I go.'}};
      hallUI.service={getStatus:async()=>({state:hallUI.state,persistent:true}),getOwnBest:async()=>hallUI.own,listTop:async()=>{hallUI.calls++;if(hallUI.fail)throw Error('test network');if(hallUI.slow)return new Promise(resolve=>hallUI.resolve=resolve);return {uid:'mine',entries:hallUI.entries};}};
      hallUI.retries=0;hallUI.open=()=>hallUI.view=openHallOfFame(hallUI.service,{profile:{playerId:'local'},onRetrySubmission:async()=>{hallUI.retries++;hallUI.state='REGISTERED';}});hallUI.open();
    });
    await expect(page.locator('.hall-connection')).toHaveText('공용 명예의 전당 미연결');assert.equal(await page.evaluate(()=>hallUI.calls),0);
    await page.getByRole('button',{name:'명예의 전당 닫기',exact:true}).click();
    await page.evaluate(()=>{hallUI.state='REGISTERED';hallUI.entries=[{uid:'mine',displayName:'<img src=x onerror=alert(1)>',clearedBattles:50,bestDamage:900,bestSentence:'I <think> & go.'},{uid:'other',displayName:'QA',clearedBattles:49,bestDamage:9000,bestSentence:'I go.'}];hallUI.open();});
    await expect(page.locator('.hall-entry')).toHaveCount(2);assert.equal(await page.evaluate(()=>hallUI.calls),1);
    await expect(page.locator('.hall-own')).toHaveCount(1);await expect(page.locator('.hall-entry img')).toHaveCount(0);
    // Firestore publishes no sentence, and a lobby opening performs only one public read.
    await expect(page.locator('.hall-entry .hall-sentence')).toHaveCount(0);
    await expect(page.locator('#hall-refresh')).toHaveCount(0);
    await page.locator('.hall-row').first().tap();assert.equal(await page.evaluate(()=>hallUI.calls),1);
    await expect(page.locator('.hall-name').first()).toHaveText('<img src=x onerror=alert(1)>');
    const closeHall=async()=>{await page.evaluate(()=>hallUI.view.close());await expect(page.locator('.hall-dialog')).toHaveCount(0);};
    await closeHall();await page.evaluate(()=>{hallUI.state='OUTSIDE_TOP50';hallUI.entries=[];hallUI.open();});
    await expect(page.locator('.hall-own-position')).toContainText('50위 밖');await expect(page.locator('.hall-local-best')).toContainText('49/50');
    await expect(page.locator('.hall-local-best .hall-sentence')).toHaveText('I go.');
    await closeHall();await page.evaluate(()=>{hallUI.state='PENDING';hallUI.open();});
    await expect(page.getByRole('button',{name:'전송 다시 시도',exact:true})).toBeVisible();const readsBeforeRetry=await page.evaluate(()=>hallUI.calls);
    await page.getByRole('button',{name:'전송 다시 시도',exact:true}).tap();await expect(page.locator('.hall-connection')).toHaveText('등록 완료');assert.equal(await page.evaluate(()=>hallUI.calls),readsBeforeRetry);assert.equal(await page.evaluate(()=>hallUI.retries),1);
    await closeHall();await context.setOffline(true);await page.evaluate(()=>hallUI.open());await expect(page.locator('.hall-connection')).toContainText('오프라인');await context.setOffline(false);
    await closeHall();await page.evaluate(()=>{hallUI.fail=true;hallUI.open();});await expect(page.locator('.hall-connection')).toHaveText('랭킹을 불러오지 못했습니다');
    await closeHall();await page.evaluate(()=>{hallUI.fail=false;hallUI.slow=true;hallUI.open();});await page.waitForFunction(()=>typeof hallUI.resolve==='function');
    await page.evaluate(()=>{hallUI.view.close();hallUI.resolve({entries:[],uid:'mine'});});await page.waitForTimeout(30);await expect(page.locator('.hall-dialog')).toHaveCount(0);
    await page.evaluate(()=>{hallUI.slow=false;hallUI.state='REGISTERED';hallUI.entries=[{uid:'mine',displayName:'여행자',clearedBattles:50,bestDamage:900,bestSentence:'I give you a book.'},{uid:'other',displayName:'아틀라스',clearedBattles:49,bestDamage:9000,bestSentence:'I go.'}];hallUI.open();});
    await expect(page.locator('.hall-entry')).toHaveCount(2);await capture('hall-phone');
    return {unconfiguredNoQuery:true,oneQueryPerOpen:true,retryDoesNotQueryBoard:true,publicSentenceAbsent:true,localSentenceRetained:true,textSafe:true,ownRow:true,outsideNoInventedRank:true,offlineErrorDistinct:true,lateCloseSafe:true};
  });
  await check('C-lobby-button-order-and-access',async()=>{
    const boxes=[];
    for(const [w,h,touch,visible]of [[1440,900,false,900],[1024,768,true,678],[844,390,true,310]]){
      await boot(w,h,touch);await visibleArea(page,visible);
      await page.evaluate(async()=>{const {renderLobby}=await import('/src/ui/lobby.js');window.lobbyUI={loaded:0,opened:0,started:0};renderLobby(document.querySelector('#app'),{onStart:()=>lobbyUI.started++,onLoad:()=>lobbyUI.loaded++,onHallOfFame:()=>lobbyUI.opened++});});
      const order=await page.locator('.setup-card').evaluate(n=>[...n.querySelectorAll('button')].map(b=>b.textContent));assert.ok(order.indexOf('명예의 전당')===order.indexOf('수동 저장 불러오기')+1);
      const hall=page.locator('#open-hall-of-fame');await hall.scrollIntoViewIfNeeded();await hall.click();assert.equal(await page.evaluate(()=>lobbyUI.opened),1);
      const load=page.getByRole('button',{name:'수동 저장 불러오기',exact:true});await load.scrollIntoViewIfNeeded();await load.click();assert.equal(await page.evaluate(()=>lobbyUI.loaded),1);
      const a=await load.boundingBox(),b=await hall.boundingBox();assert.ok(a.y+a.height<=b.y+1);assert.equal(a.width,b.width);assert.equal(a.height,b.height);
      if(w===1440)await capture('lobby-pc');boxes.push({w,h,visible,load:a,hall:b});
    }
    return boxes;
  });
}finally{
  await context?.close();await browser.close();report.status=report.errors.length||report.checks.some(row=>row.status==='FAIL')?'FAIL':'PASS';
  await fs.writeFile(`${out}/report.json`,JSON.stringify(report,null,2));console.log(report.status);if(report.status==='FAIL')process.exitCode=1;
}
