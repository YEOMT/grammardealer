/** Designated shop/deck state, real purchases; never natural-run or listening evidence. */
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=process.env.SB_BASE_URL??'http://127.0.0.1:5194/',out=process.env.SB_POLISH0181_OUT??'.local-validation/v0181/polish';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--proxy-server=direct://','--proxy-bypass-list=*']}),page=await browser.newPage({viewport:{width:1280,height:720}});
const report={scope:'Designated shop and physical copy, real SHOP_SERVICE, presentation only',checks:[],errors:[],notRun:['Physical devices','Human listening']};
page.on('pageerror',e=>report.errors.push(e.message));
try{
 for(const modern of [false,true])for(const level of [0,1,2]){
  await page.goto(base+`?debug=1&polishCase=${modern}-${level}#lobby`);await page.locator('#start-run').waitFor();
  await page.evaluate(async({modern,level})=>{
   const {assignedCorridor,checked}=await import('/tests/helpers/corridor-state.js'),{PLAY_FEEDBACK_POLICY}=await import('/src/data/playFeedbackPolicy.js'),{WORD_POLISH_POLICY}=await import('/src/data/wordPolishPolicy.js'),{renderShop}=await import('/src/ui/shop.js'),{showTransactionFeedback}=await import('/src/ui/transactionFeedback.js');
   const {c}=assignedCorridor({version:'0.14.0',entry:true}),s=c.getState();s.playFeedbackPolicy=PLAY_FEEDBACK_POLICY;s.contentManifest.playFeedbackPolicy=PLAY_FEEDBACK_POLICY;
   if(modern){s.wordPolishPolicy=WORD_POLISH_POLICY;s.contentManifest.wordPolishPolicy=WORD_POLISH_POLICY;}
   const id=s.activeCardIds.find(id=>s.cardInstances[id].cardDefId==='card.be');s.cardInstances[id].polishLevel=level;s.economy.gold=100;c._state=s;checked(c,{type:'ENTER_STAGE'});
   window.polishQA={c,id,root:document.querySelector('#app'),sounds:[],show(){this.clean?.();this.clean=renderShop(this.root,c.getState(),{command:async command=>{const before=c.getState(),result=c.dispatch(command);this.last={before,after:c.getState(),result,command};if(result.ok){document.querySelectorAll('dialog[open]').forEach(d=>d.close());this.show();this.feedback=showTransactionFeedback(this.root,before,c.getState(),result,command,{speed:1,audio:{playPolish:s=>this.sounds.push(s)}});}return result;}});},replay(){const {before,after,result,command}=this.last;showTransactionFeedback(this.root,before,after,result,command,{audio:{playPolish:s=>this.sounds.push(s)}});}};polishQA.show();
  },{modern,level});
  const before=await page.evaluate(()=>polishQA.c.getState()),id=await page.evaluate(()=>polishQA.id),scores=modern?[10,20,35,55]:[10,15,20,25];
  await page.getByRole('button',{name:'연마 대상 선택'}).click();
  const actualTarget=page.locator('.reward-target').filter({has:page.locator(`[data-card-id="${id}"]`)});
  // v0.18.2 shows the committed policy's AFTER card, never duplicate arithmetic.
  await expect(actualTarget).toContainText('연마 후 미리보기');
  await expect(actualTarget.locator('.card-value')).toHaveText(String(scores[level+1]));
  await expect(actualTarget.getByRole('button')).toHaveText('연마 · 8 골드');
  assert.equal((await actualTarget.textContent()).includes('→'),false);
  assert.deepEqual(await page.evaluate(()=>polishQA.c.getState()),before);
  if(modern&&level===0){await page.locator('#cancel-shop-target').click();assert.deepEqual(await page.evaluate(()=>polishQA.c.getState()),before);await expect(page.locator('.polish-feedback')).toHaveCount(0);await page.getByRole('button',{name:'연마 대상 선택'}).click();}
  await actualTarget.getByRole('button').click();await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.polish-success-score')).toHaveText(`${scores[level+1]}점`);
  await expect(page.locator('[data-shop-gold]')).toHaveText('92 골드');
  await expect(page.locator('.gold-change')).toHaveCount(0);
  await expect(page.locator('.polish-success .card-value')).toHaveText(String(scores[level+1]));
  const sample=await page.evaluate(()=>{const n=document.querySelector('.polish-success'),r=n.getBoundingClientRect(),s=polishQA.c.getState();return {rect:r.toJSON(),pointer:getComputedStyle(n).pointerEvents,sounds:polishQA.sounds.length,after:s,effect:polishQA.last.result.rewardEffect,viewport:[innerWidth,innerHeight]};});
  assert.equal(sample.pointer,'none');assert.equal(sample.sounds,1);assert.equal(sample.after.economy.gold,92);assert.equal(sample.after.cardInstances[id].polishLevel,level+1);assert.deepEqual(sample.after.rng,before.rng);assert.equal(sample.rect.bottom<=sample.viewport[1],true);
  const frozen=sample.after;await page.evaluate(()=>polishQA.replay());await expect(page.locator('.polish-success')).toHaveCount(1);assert.equal(await page.evaluate(()=>polishQA.sounds.length),1);assert.deepEqual(await page.evaluate(()=>polishQA.c.getState()),frozen);
  if(modern&&level===2)await page.screenshot({path:out+'/polish-level3.png'});
  await page.evaluate(()=>document.dispatchEvent(new Event('atlas:viewport')));await expect(page.locator('.polish-success,.polish-success-spark')).toHaveCount(0);
  const failed=await page.evaluate(async()=>{const {showTransactionFeedback}=await import('/src/ui/transactionFeedback.js'),before=polishQA.c.getState(),command={...polishQA.last.command,expectedRevision:before.revision,commandId:'already.used'},result=polishQA.c.dispatch(command);showTransactionFeedback(polishQA.root,before,polishQA.c.getState(),result,command,{audio:{playPolish:s=>polishQA.sounds.push(s)}});return {ok:result.ok,unchanged:JSON.stringify(before)===JSON.stringify(polishQA.c.getState()),sounds:polishQA.sounds.length};});assert.deepEqual(failed,{ok:false,unchanged:true,sounds:1});
  report.checks.push({modern,level,from:scores[level],to:scores[level+1],gold:92,duplicateCue:0,failedCue:0,viewportCleanup:true});
 }
 assert.deepEqual(report.errors,[]);report.status='PASS';console.log('PASS 6 real shop polish transitions, actual score previews, cancel/duplicate/failure/RNG/cleanup');
}catch(e){report.status='FAIL';report.failure=e.stack;await page.screenshot({path:out+'/failure.png'});throw e;}finally{await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));await browser.close();}
