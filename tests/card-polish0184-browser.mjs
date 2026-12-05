/** Renderer/actual policy checks and assigned physical-card input. Not natural play. */
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {mountCombatQA} from './helpers/combat-ui-browser.js';
const out=process.env.SB_CARD_POLISH0184_OUT??'.local-validation/v0184/cards',base=process.env.SB_BASE_URL??'http://127.0.0.1:5194/';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch(),report={scope:'Shared renderer fixture and assigned physical controller states',checks:[],measurements:[],errors:[],notRun:['Physical mobile touch/installation']};
try {
 const page=await browser.newPage({viewport:{width:680,height:700}});page.on('pageerror',e=>report.errors.push(e.message));await page.routeWebSocket(url=>url.origin===new URL(base).origin.replace('http','ws'),ws=>ws.close());
 await page.goto(base);await page.locator('#start-run').waitFor();
 const matrix=await page.evaluate(async()=>{
  const{wordCard}=await import('/src/ui/cards.js'),{cardModel}=await import('/src/ui/models.js'),{WORD_POLISH_POLICY}=await import('/src/data/wordPolishPolicy.js');
  const root=document.querySelector('#app');root.replaceChildren();document.body.removeAttribute('data-stage-theme');
  const grid=document.createElement('div');grid.style='display:grid;grid-template-columns:repeat(3,130px);gap:18px 32px;padding:24px;justify-content:center';
  for(let p=0;p<4;p++)for(const rarity of ['COMMON','UNCOMMON','RARE']){
   const model=cardModel({instanceId:rarity+p,cardDefId:'card.make',polishLevel:p},null,'0.14.0',WORD_POLISH_POLICY);model.rarity=rarity;
   const card=wordCard(model,{zone:'hand',onSelect:()=>{}});card.style='--card-w:130px;height:140px;display:flex;flex-direction:column';card.querySelector('.card-body').style='min-height:0;flex:1';grid.append(card);
  }root.append(grid);
  return [...grid.children].map(n=>{const r=n.getBoundingClientRect(),word=n.querySelector('.card-word'),w=word.getBoundingClientRect(),check=n.querySelector('.card-select').getBoundingClientRect();return{rarity:n.dataset.rarity,level:Number(n.dataset.polish),score:Number(n.querySelector('.card-value').textContent),text:n.innerText,label:n.querySelector('.card-body').getAttribute('aria-label'),stars:[...n.querySelectorAll('.polish-star')].map(s=>({glyph:s.textContent,font:getComputedStyle(s).fontSize,width:s.getBoundingClientRect().width})),size:[r.width,r.height],word:[w.x-r.x,w.y-r.y,w.width,w.height],check:[check.x-r.x,check.y-r.y,check.width,check.height],framePointer:getComputedStyle(n.querySelector('.card-frame-polish')).pointerEvents,metal:getComputedStyle(n).getPropertyValue('--card-metal')};});
 });
 assert.equal(matrix.length,12);for(const row of matrix){assert.equal(row.stars.length,row.level);assert.equal(row.score,[10,20,35,55][row.level]);assert.doesNotMatch(row.text,/일반|고급|희귀|◇|✦|\+[123]/);assert.match(row.label,new RegExp('연마 \\+'+row.level));assert.equal(row.framePointer,'none');assert.deepEqual(row.size,matrix[0].size);assert.deepEqual(row.word,matrix[0].word);assert.deepEqual(row.check,matrix[0].check);for(const star of row.stars)assert.deepEqual(star,{glyph:'★',font:'10px',width:10});}
 assert.equal(new Set(matrix.map(r=>r.metal.trim())).size,3);report.measurements.push({matrix});report.checks.push('12_rarity_polish_same_geometry_actual_scores_aria_inert_frame');await page.screenshot({path:out+'/cards-after.png'});
 const legacy=await page.evaluate(async()=>{const{cardModel,cardDisplayScore}=await import('/src/ui/models.js');return [0,1,2,3].map(polishLevel=>cardDisplayScore(cardModel({instanceId:'old',cardDefId:'card.make',polishLevel},null,'0.14.0')));});assert.deepEqual(legacy,[10,15,20,25]);report.checks.push('legacy_word_policy_not_upgraded');
 const special=await page.evaluate(async()=>{
  const{wordCard}=await import('/src/ui/cards.js'),{cardModel,operationText}=await import('/src/ui/models.js'),{operationCardsForVersion}=await import('/src/data/operationSpec.js');const root=document.querySelector('#app');root.replaceChildren();const rows=[];
  const add=(cardDefId,level=0,temporary,options={})=>{const model=cardModel({instanceId:cardDefId+level,cardDefId,polishLevel:level,temporary},null,'0.14.0'),node=wordCard(model,{zone:'hand',readonly:true,onSelect:()=>{},...options});root.append(node);rows.push({id:cardDefId,level,temporary:!!temporary,kind:model.cardKind,text:node.innerText,stars:node.querySelectorAll('.polish-star').length,label:node.querySelector('.card-body').getAttribute('aria-label'),effect:model.cardKind==='OPERATION'?operationText(model).effect:null,sealed:node.dataset.sealed,hasUse:!!node.querySelector('.operation-use'),hasCheck:!!node.querySelector('.card-select')});};
  for(const def of operationCardsForVersion('0.14.0'))for(const level of [0,1])add(def.id,level);
  add('card.operation.search',0,{source:'MIRROR_SNOWFIELD'});add('card.than',0,{source:'MIRROR_SNOWFIELD'});add('card.obstacle.blackDust',0,{source:'EMBER_CAVE'});add('card.make',3,undefined,{sealed:true});return rows;
 });
 assert.equal(special.length,18);for(const row of special){assert.equal(row.stars,row.level);assert.ok(row.hasCheck);assert.doesNotMatch(row.text,/일반|고급|희귀|◇|✦|\+[123]/);if(row.kind==='OPERATION'){assert.ok(row.hasUse);assert.match(row.text,/운영/);assert.ok(row.label.includes(row.effect));}if(row.temporary&&row.kind!=='OBSTACLE')assert.match(row.text,/빙정/);if(row.kind==='OBSTACLE'){assert.match(row.text,/방해/);assert.equal(row.hasUse,false);}if(row.sealed==='true')assert.match(row.label,/봉인/);}
 report.measurements.push({special});report.checks.push('seven_operations_real_level_limit_frost_dust_sealed_identity');await page.close();
 for(const [width,height] of [[1440,900],[844,390],[390,690],[320,480]].filter(([width])=>!process.env.SB_CARD_POLISH0184_WIDTH||width===Number(process.env.SB_CARD_POLISH0184_WIDTH))){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:width<1000}),page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.routeWebSocket(url=>url.origin===new URL(base).origin.replace('http','ws'),ws=>ws.close());await page.goto(base);await page.locator('#start-run').waitFor();await page.evaluate(mountCombatQA);
  await page.evaluate(()=>{q.f.assignSentence(q.c,'I make you happy.');const s=q.c.getState();for(const slot of s.combat.sentenceSlots)s.cardInstances[slot.cardInstanceId].polishLevel=3;if(!s.combat.handIds.length)s.combat.handIds.push(s.combat.drawIds.shift());q.c._state=s;q.show();});await page.waitForTimeout(80);
  const geometry=await page.evaluate(()=>[...document.querySelectorAll('.combat-sentence .word-card')].map(n=>{const r=s=>n.querySelector(s)?.getBoundingClientRect().toJSON(),nrect=n.getBoundingClientRect(),form=n.querySelector('.form-button'),range=document.createRange();if(form)range.selectNodeContents(form);return{surface:n.querySelector('.card-word').textContent,card:nrect.toJSON(),word:r('.card-word'),badge:r('.polish-badge'),form:r('.form-button'),formText:form?range.getBoundingClientRect().toJSON():null,stars:n.querySelectorAll('.polish-star').length};}));
  for(const g of geometry){assert.equal(g.stars,3);assert.ok(g.badge.width>0&&g.badge.height>0,'board stars visible');assert.ok(g.badge.bottom<=g.word.top+.5||g.badge.top>=g.word.bottom-.5,'stars never cover English '+JSON.stringify(g));assert.ok(!g.formText||g.badge.bottom<=g.formText.top+.5||g.badge.top>=g.formText.bottom-.5,'stars never cover form label '+JSON.stringify(g));}
  report.measurements.push({width,height,geometry});await page.screenshot({path:out+'/board-'+width+'.png'});
  const fit=await page.evaluate(async()=>{
   const{registryForVersion}=await import('/src/data/language/index.js'),{applyMeasuredWordFit}=await import('/src/ui/wordFit.js');const registry=registryForVersion(q.c.getState().version);
   const forms=registry.forms.filter(f=>f.surface),samples=[],failures=[],unreadable=[];
   for(const zone of ['.hand-cards','.combat-sentence']){const card=document.querySelector(zone+' .word-card:not([hidden])'),word=card.querySelector('.card-word'),saved=word.textContent;let min=Infinity;
    for(const f of forms){word.textContent=f.surface;applyMeasuredWordFit(word);const range=document.createRange();range.selectNodeContents(word);const r=range.getBoundingClientRect(),body=word.parentElement.getBoundingClientRect(),style=getComputedStyle(word);min=Math.min(min,parseFloat(style.fontSize));if(r.left<body.left-.5||r.right>body.right+.5)failures.push({zone,form:f.id,text:f.surface,rect:r.toJSON(),body:body.toJSON()});if(word.dataset.wordFitReadable==='false')unreadable.push({zone,form:f.id,text:f.surface,font:style.fontSize});}word.textContent=saved;applyMeasuredWordFit(word);samples.push({zone,count:forms.length,minFont:min,cardWidth:card.getBoundingClientRect().width});
   }return{samples,failures,unreadable,extraordinaryRegistered:forms.some(f=>f.surface==='extraordinary')};
  });assert.deepEqual(fit.failures,[]);report.measurements.push({width,height,registeredForms:fit});report.checks.push('registered_form_bounds_'+width);
  // Existing real commands prove body/form/select remain separate with three stars.
  const make=page.locator('.combat-sentence [data-lexeme-id="lex.make.verb"]'),id=await make.getAttribute('data-card-id');
  await make.locator('.form-button').tap();await page.locator('[data-form-id="form.make.past"]').tap();await expect(make.locator('.card-word')).toHaveText('made');assert.equal((await page.evaluate(()=>q.c.getState())).combat.sentenceSlots.length,4);
  await make.locator('.card-body').tap();assert.ok(await page.evaluate(id=>q.c.getState().combat.handIds.includes(id),id));assert.equal(await page.locator('dialog[open]').count(),0);
  const hand=page.locator(`.hand-cards [data-card-id="${id}"]`);await expect(hand).toBeVisible();
  await hand.locator('.card-select').tap();await expect(hand.locator('.card-select')).toHaveAttribute('aria-pressed','true');assert.equal((await page.evaluate(()=>q.c.getState())).combat.sentenceSlots.length,3);await hand.locator('.card-select').tap();
  if(width===390){await page.locator('#discard-selected').tap();await hand.locator('.card-body').tap();await expect(hand.locator('.card-select')).toHaveAttribute('aria-pressed','true');await page.locator('.portrait-discard-cancel').tap();}
  report.checks.push('actual_form_return_discard_'+width);await context.close();
 }
 assert.deepEqual(report.errors,[]);report.status='PASS';console.log(JSON.stringify({status:'PASS',checks:report.checks.length}));
}catch(error){report.status='FAIL';report.error=error.stack;const page=browser.contexts().at(-1)?.pages().at(-1);if(page)await page.screenshot({path:out+'/failure.png'}).catch(()=>{});throw error;}finally{await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));await browser.close();}
