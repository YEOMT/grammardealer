import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {mountCombatQA} from './helpers/combat-ui-browser.js';

const base=process.env.SB_BASE_URL||'http://127.0.0.1:5187/';
const out=process.env.SB_MODAL_OUT||'.local-validation/v017/modals';
const baseline=process.argv.includes('--baseline');
await fs.mkdir(out,{recursive:true});
const report={scope:'Isolated Chromium, real form IDs and read-only modal APIs; physical touch/keyboard NOT RUN',checks:[],captures:[],errors:[]};
const browser=await chromium.launch({args:['--proxy-server=direct://','--proxy-bypass-list=*']});
let context,page;
async function boot(width,height,mobile){
 await context?.close();context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile});page=await context.newPage();page.setDefaultTimeout(10000);
 page.on('pageerror',e=>report.errors.push(e.message));await page.goto(base+'?debug=1#lobby');await page.locator('#start-run').waitFor();await page.evaluate(mountCombatQA);
 await page.evaluate(()=>{q.before=JSON.stringify(q.c.getState());q.selected=new Set(q.c.getState().combat.handIds.slice(0,1));q.selectionBefore=[...q.selected];});
}
async function measure(){return page.locator('dialog[open]').evaluate(n=>{
 const rect=x=>{const r=x.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};},body=n.querySelector('.dialog-body');
 return{dialog:rect(n),header:rect(n.querySelector('.dialog-header')),body:rect(body),close:rect(n.querySelector('.dialog-header button')),bodyScroll:body.scrollHeight-body.clientHeight,dialogScroll:n.scrollHeight-n.clientHeight,bodyOverflow:body.scrollWidth-body.clientWidth,viewport:{x:visualViewport.offsetLeft,y:visualViewport.offsetTop,w:visualViewport.width,h:visualViewport.height}};
 });}
function bounded(m){for(const key of ['dialog','header','close']){const r=m[key],v=m.viewport;assert.ok(r.x>=v.x-1&&r.y>=v.y-1&&r.right<=v.x+v.w+1&&r.bottom<=v.y+v.h+1,`${key} outside visible viewport: ${JSON.stringify(m)}`);}assert.ok(m.bodyOverflow<=1,'horizontal modal body overflow');assert.ok(m.dialogScroll<=1,'dialog scrolls separately from body');}
async function close(){await page.locator('dialog[open] .dialog-header button').click();await expect(page.locator('dialog[open]')).toHaveCount(0);}
async function check(name,run){try{report.checks.push({name,status:'PASS',evidence:await run()});console.log('PASS',name);}catch(e){report.checks.push({name,status:'FAIL',error:e.stack});console.error('FAIL',name,e.message);}}
async function shot(name){await page.screenshot({path:`${out}/${name}.png`});report.captures.push(name+'.png');}
async function form(word='make'){
 return page.evaluate(async word=>{const {cardModel}=await import('/src/ui/models.js'),{formMenu}=await import('/src/ui/cards.js');const m=cardModel({instanceId:'modal.qa.'+word,cardDefId:'card.'+word,polishLevel:0},null,q.c.getState().version);q.formCalls=[];formMenu(m,m.forms,id=>q.formCalls.push(id),{onMoveLeft:()=>q.formCalls.push('left'),onMoveRight:()=>q.formCalls.push('right'),onRemove:()=>q.formCalls.push('return'),onSwap:()=>q.formCalls.push('swap')});return m.forms.map(f=>({id:f.id,surface:f.surface,tense:f.grammaticalFeatures.tense}));},word);
}
try{
 for(const [w,h,mobile]of [[1440,900,false],[1024,768,true],[844,310,true],[667,375,true]]){
  await check(`form-${w}x${h}`,async()=>{
   await boot(w,h,mobile);const forms=await form();const geometry=await measure();if(!baseline)bounded(geometry);
   await shot(`${baseline?'before':'after'}-form-${w}x${h}`);
   const ids=await page.locator('dialog[open] .form-choice').evaluateAll(ns=>ns.map(n=>n.dataset.formId));assert.equal(new Set(ids).size,ids.length);const past=forms.find(f=>f.tense==='PAST'),pp=forms.find(f=>f.tense==='PAST_PARTICIPLE');assert.ok(past&&pp&&past.id!==pp.id);assert.ok(ids.includes(past.id)&&ids.includes(pp.id));
   if(baseline){await close();return{geometry,forms:ids};}
   for(const id of ids){await page.locator(`dialog[open] .form-choice[data-form-id="${id}"]`).click();assert.deepEqual(await page.evaluate(()=>q.formCalls),[id]);await form();}
   await page.getByRole('button',{name:'카드 회수',exact:true}).click();assert.deepEqual(await page.evaluate(()=>q.formCalls),['return']);
   await form('be');const all=await page.locator('dialog[open] .form-choice').evaluateAll(ns=>ns.map(n=>n.dataset.formId));for(const id of all){await page.locator(`dialog[open] .form-choice[data-form-id="${id}"]`).click();assert.deepEqual(await page.evaluate(()=>q.formCalls),[id]);await form('be');}await close();
   const longForms=[];
   if(mobile&&h<430)for(const word of ['remember','discover']){
    await form(word);const box=await measure();bounded(box);
    const choices=await page.locator('dialog[open] .form-choice').evaluateAll(ns=>ns.map(n=>({id:n.dataset.formId,overflow:n.scrollWidth-n.clientWidth})));assert.ok(choices.every(c=>c.overflow<=1),'long form text overflows its choice');
    for(const {id}of choices){await page.locator(`dialog[open] .form-choice[data-form-id="${id}"]`).click();assert.deepEqual(await page.evaluate(()=>q.formCalls),[id]);await form(word);}
    if(word==='remember'&&w===667)await shot('after-long-form-667x375');await close();longForms.push({word,geometry:box,choices});
   }
   assert.equal(await page.evaluate(()=>JSON.stringify(q.c.getState())===q.before&&JSON.stringify([...q.selected])===JSON.stringify(q.selectionBefore)),true);
   return{geometry,selectedMake:ids,selectedBe:all,longForms};
  });
 }
 if(!baseline)await check('common-modals-body-scroll-and-settings-input',async()=>{
  await boot(844,310,true);const rows=[];
  for(const kind of ['dictionary','settings','records','saves','draw','discard','hall','grammar']){
   await page.evaluate(async kind=>{const o=await import('/src/ui/overlays.js'),s=q.c.getState();
    if(kind==='dictionary')o.openDictionary(s);
    else if(kind==='settings')o.openSettings({bgmVolume:80,sfxVolume:45},value=>q.setting=value,()=>{});
    else if(kind==='records')o.openRecords(q.c.getProfile(),s);
    else if(kind==='saves'){const {LocalStore}=await import('/src/services/localStore.js'),{registry}=await import('/src/data/language/index.js');q.store=new LocalStore({registry});await q.store.init();await q.store.saveProfile(q.c.getProfile());o.openSaves({store:q.store,profile:q.c.getProfile(),state:s,onLoad:()=>{}});}
    else if(kind==='hall'){const {openHallOfFame}=await import('/src/ui/hallOfFame.js');openHallOfFame({getStatus:async()=>({state:'UNCONFIGURED'}),getOwnBest:async()=>null},{profile:q.c.getProfile()});}
    else if(kind==='grammar'){const {openTargetGrammar}=await import('/src/ui/targetGrammar.js');openTargetGrammar(s);}
    else o.openDeck(s,kind);
   },kind);
   await page.locator('dialog[open]').waitFor();let geometry=await measure();bounded(geometry);
   if(kind==='dictionary'){await page.getByLabel('원정 사전 검색').fill('be');await expect(page.locator('.dictionary-word')).toHaveCount(1);await page.getByLabel('원정 사전 검색').fill('');}
   if(kind==='settings'){const input=page.getByLabel('배경음악 음량');await input.focus();await page.keyboard.press('Home');await expect(input).toHaveValue('0');assert.equal(await page.evaluate(()=>q.setting.bgmVolume),0);await page.locator('summary',{hasText:'홈 화면·접속 안내'}).click();await page.locator('.link-settings').scrollIntoViewIfNeeded();}
   await page.locator('.dialog-body').evaluate(n=>n.scrollTop=n.scrollHeight);bounded(await measure());rows.push({kind,geometry});await close();
  }
  assert.equal(await page.evaluate(()=>JSON.stringify(q.c.getState())===q.before&&JSON.stringify([...q.selected])===JSON.stringify(q.selectionBefore)),true);return rows;
 });
}finally{await context?.close();await browser.close();await fs.writeFile(`${out}/report.json`,JSON.stringify(report,null,2));}
assert.equal(report.errors.length,0,report.errors.join('\n'));assert.equal(report.checks.filter(c=>c.status==='FAIL').length,0,'focused modal failures');
