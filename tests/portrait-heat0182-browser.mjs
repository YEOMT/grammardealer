/** Display fixtures are not scores achieved in natural play. Actual attack is separate. */
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {mountCombatQA} from './helpers/combat-ui-browser.js';
const base=process.env.SB_BASE_URL??'http://127.0.0.1:5194/',out=process.env.SB_PORTRAIT_HEAT_OUT??'.local-validation/v0182/portrait-heat';
await fs.mkdir(out,{recursive:true});const browser=await chromium.launch({args:['--proxy-server=direct://','--proxy-bypass-list=*']});
const context=await browser.newContext({viewport:{width:390,height:690},hasTouch:true,isMobile:true}),page=await context.newPage();
const report={scope:'Displayed heat fixtures and one assigned physical-card controller attack; not natural expedition results',checks:[],errors:[],notRun:['Physical devices, audio listening']};page.on('pageerror',e=>report.errors.push(e.message));
try{
 await page.goto(base+'?debug=1#lobby');await page.locator('#start-run').waitFor();await page.evaluate(mountCombatQA);
 await page.evaluate(async()=>{const{createScoreOverlay}=await import('/src/ui/scoreOverlay.js');q.f.assignSentence(q.c,'I have read books and you have read books.');q.show(true);q.view.beginPresentation();q.heat=createScoreOverlay(q.view.element);q.heat.begin('display.fixture',{speed:2});q.before=JSON.stringify(q.c.getState());});
 const values=[];let prior=0;
 for(const value of [100,800,12000,300]){
  await page.evaluate(({value,prior})=>{q.heat.score({eventId:String(value),before:prior,after:value,sourceType:'GRAMMAR',phase:value===300?'ACCURACY':'FRAME'});q.heat.text('label',value===300?'12000 → 300 · 형태 오류 · −11700':'표시 검증 · 문장 위력');},{value,prior});await page.waitForTimeout(220);
  const m=await page.evaluate(()=>{const rect=s=>document.querySelector(s)?.getBoundingClientRect().toJSON(),n=document.querySelector('.score-overlay-number');return{number:n.textContent,font:parseFloat(getComputedStyle(n).fontSize),anchor:n.parentElement.dataset.anchor,score:rect('.score-overlay-number'),label:rect('.score-overlay-label'),guide:rect('.battle-target-guide'),runes:rect('.rune-panel'),hp:rect('.enemy-info'),pointer:getComputedStyle(n.parentElement).pointerEvents,unchanged:q.before===JSON.stringify(q.c.getState())};});
  assert.equal(m.number,String(value));assert.equal(m.anchor,'portrait-guide');assert.equal(m.pointer,'none');assert.equal(m.unchanged,true);assert.ok(m.score.top>=m.guide.top-1&&m.label.bottom<=m.runes.top+1,JSON.stringify(m));assert.ok(m.score.top>=m.hp.bottom-1);values.push(m);if(value===12000)await page.screenshot({path:out+'/portrait-display-heat.png'});prior=value;
 }
 assert.ok(values[2].font>values[0].font,'persistent high tier grows within the usable slot');assert.ok(values[3].font<values[2].font);report.checks.push({name:'portrait heat independent anchor, tier increase/decrease and protected rune/HP',status:'PASS',values});
 await page.evaluate(()=>{q.heat.clear();q.reset();const ids=q.f.assignSentence(q.c,'I have read books and you have read books.'),s=q.c.getState();for(const id of ids)s.cardInstances[id].polishLevel=1;s.runes.orderedInstanceIds=['portrait.svo','portrait.polished'];s.runes.instances={'portrait.svo':{instanceId:'portrait.svo',runeId:'rune.svo',level:2},'portrait.polished':{instanceId:'portrait.polished',runeId:'rune.polished',level:1}};q.c._state=s;q.show();q.initial=q.c.getState();q.command({type:'SUBMIT'});});
 await page.waitForFunction(()=>q.events.length>2);const submitted=await page.evaluate(()=>JSON.stringify(q.c.getState()));
 await page.setViewportSize({width:844,height:390});await page.waitForFunction(()=>document.documentElement.dataset.portrait==='false');assert.equal(await page.evaluate(()=>JSON.stringify(q.c.getState())),submitted);
 await page.setViewportSize({width:390,height:690});await page.waitForFunction(()=>document.documentElement.dataset.portrait==='true');
 await page.waitForFunction(()=>!q.presenting,{},{timeout:30000});
 const attack=await page.evaluate(()=>({poses:q.poses,events:q.events,runeEvents:q.resolution.scoreTimeline.filter(e=>e.sourceType==='RUNE').length,turnBefore:q.initial.combat.turnsRemaining,turnAfter:q.c.getState().combat.turnsRemaining,status:q.c.getState().status,attacks:q.c.getState().stats.attacks,leaks:document.querySelectorAll('.score-overlay,.drag-ghost,.core-attack-layer').length}));
 assert.equal(attack.poses.length,1);assert.ok(attack.runeEvents>=2);assert.ok(attack.events.length>2);assert.equal(attack.leaks,0);assert.equal(attack.attacks,1);report.checks.push({name:'actual physical-card attack survives portrait/landscape rotation with one settlement',status:'PASS',attack});
 assert.deepEqual(report.errors,[]);report.status='PASS';
}catch(error){report.status='FAIL';report.failure=error.stack;await page.screenshot({path:out+'/failure.png'});throw error;}finally{await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));await context.close();await browser.close();}
