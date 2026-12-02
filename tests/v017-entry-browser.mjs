/** Focused entry UI: actual app controls plus explicitly simulated install/API
 * restrictions and visual viewport. No physical-device/installed-app claim. */
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {visibleArea} from './helpers/link-viewport-browser.js';
import {checkPreparationReadability} from './helpers/preparation-readability-browser.js';
const base=process.env.SB_BASE_URL??'http://127.0.0.1:5187/';
const out=process.env.SB_V017_ENTRY_OUT??'.local-validation/v017/immersive';
const keyboardOnly=process.argv.includes('--keyboard-only');
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--proxy-server=direct://','--proxy-bypass-list=*']});
const report={scope:'Chromium real controls/native desktop fullscreen; touch/toolbar/installation contracts are emulated, not physical Safari/Chrome or a native app installation',lobby:[],errors:[]};
const inside=async(page,selector,height)=>{const b=await page.locator(selector).boundingBox();assert.ok(b&&b.width>0&&b.height>0&&b.x>=-1&&b.y>=-1&&b.x+b.width<=page.viewportSize().width+1&&b.y+b.height<=height+1,JSON.stringify({selector,b,height}));return b;};
async function boot(context){const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>report.errors.push(e.message));await page.goto(base+'?debug=1#lobby');await page.locator('#start-run').waitFor();return page;}
try{
 if(!keyboardOnly){
 for(const [width,height,visibleHeight]of [[844,390,390],[844,390,310],[667,375,375],[932,430,430],[1024,768,600]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});
  // Native fullscreen is checked separately; this flow models unsupported iOS/in-app entry.
  await ctx.addInitScript(()=>Object.defineProperty(document,'fullscreenEnabled',{configurable:true,get:()=>false}));
  const page=await boot(ctx);if(visibleHeight!==height)await visibleArea(page,visibleHeight);
  // The production load handler requires a selected local profile. A new isolated
  // test profile is stored normally; no user profile or save is removed.
  await page.evaluate(async()=>{const{LocalStore,newProfile}=await import('/src/services/localStore.js');const store=new LocalStore();await store.init();await store.saveProfile(newProfile('Entry UI QA'));});
  await page.reload();await page.locator('#start-run').waitFor();if(visibleHeight!==height)await visibleArea(page,visibleHeight);
  const boxes={};for(const selector of ['#start-run','.setup-actions .secondary:not(.hall-open-button)','#open-hall-of-fame'])boxes[selector]=await inside(page,selector,visibleHeight);
  const fit=await page.locator('.setup-fields').evaluate(n=>{const r=n.getBoundingClientRect(),a=document.querySelector('.setup-actions').getBoundingClientRect();return{bottom:r.bottom,actionsTop:a.top,scroll:n.scrollHeight,height:n.clientHeight};});
  assert.ok(fit.bottom<=fit.actionsTop+1,'fields and fixed actions do not overlap');
  await page.locator('.setup-actions .secondary:not(.hall-open-button)').tap();await expect(page.locator('dialog[open]')).toBeVisible();await page.locator('dialog[open] .dialog-header button').click();
  await page.locator('#open-hall-of-fame').tap();await expect(page.locator('dialog[open] .hall-of-fame')).toBeVisible();await page.locator('dialog[open] .dialog-header button').click();
  if(width===844)await page.screenshot({path:`${out}/after-lobby-${width}-${visibleHeight}.png`,clip:{x:0,y:0,width,height:visibleHeight}});
  assert.equal(await page.locator('#player-name').inputValue(),'Entry UI QA');await page.locator('#start-run').tap();await expect(page.locator('#start-battle')).toBeVisible();
  report.lobby.push({width,height:visibleHeight,boxes,fit,startLoadHall:true});await ctx.close();
 }
 report.preparation=await checkPreparationReadability(browser,out,true,{base});
 // Trusted desktop button and an independent native orientation rejection.
 {
  const ctx=await browser.newContext({viewport:{width:1280,height:720}}),page=await boot(ctx);
  await page.evaluate(()=>{window.orientationAttempts=0;Object.defineProperty(screen.orientation,'lock',{configurable:true,value:async()=>{orientationAttempts++;throw new DOMException('denied','NotSupportedError');}});});
  await page.locator('.fullscreen-toggle').click();await page.waitForFunction(()=>!!document.fullscreenElement);assert.equal(await page.evaluate(()=>orientationAttempts),1);
  await expect(page.locator('.fullscreen-toggle')).toHaveText('전체화면 종료');await page.locator('.fullscreen-toggle').click();await page.waitForFunction(()=>!document.fullscreenElement);report.desktopFullscreen='native enter/exit PASS; orientation rejection does not cancel fullscreen';await ctx.close();
 }
 // Explicitly simulated browser restriction and native install-event contract.
 {
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),page=await boot(ctx);
  await page.evaluate(()=>{window.fullRequests=0;document.documentElement.requestFullscreen=async()=>{fullRequests++;throw new DOMException('denied','NotAllowedError');};});
  await page.locator('.fullscreen-toggle').tap();await expect(page.locator('.fullscreen-help')).toBeVisible();await expect(page.locator('.fullscreen-toggle')).toHaveText('화면 안내');
  await page.getByRole('button',{name:'현재 화면에서 계속',exact:true}).click();await page.locator('.fullscreen-toggle').tap();assert.equal(await page.evaluate(()=>fullRequests),1,'restricted API is not repeatedly requested');await page.getByRole('button',{name:'현재 화면에서 계속',exact:true}).click();
  await page.getByRole('button',{name:'설정',exact:true}).tap();await page.locator('.link-settings summary').click();await page.locator('.app-install').click();await expect(page.getByRole('region',{name:'앱으로 실행'})).toBeVisible();await expect(page.locator('.fullscreen-help')).toContainText('저장이 공유되지 않을 수');await page.getByRole('button',{name:'현재 화면에서 계속',exact:true}).click();
  await page.evaluate(()=>{window.installCalls=0;window.installTrusted=false;const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{installCalls++;installTrusted=navigator.userActivation.isActive;return Promise.resolve();};e.userChoice=Promise.resolve({outcome:'accepted'});window.installEvent=e;window.dispatchEvent(e);});
  await page.locator('.app-install').click();assert.equal(await page.evaluate(()=>installCalls),1);assert.equal(await page.evaluate(()=>installTrusted),true);assert.equal(await page.evaluate(()=>installEvent.defaultPrevented),true);
  await page.locator('.app-install').click();assert.equal(await page.evaluate(()=>installCalls),1,'consumed install event not replayed');await page.getByRole('button',{name:'현재 화면에서 계속',exact:true}).click();
  await page.evaluate(()=>{Object.defineProperty(navigator,'standalone',{configurable:true,value:true});document.dispatchEvent(new Event('fullscreenchange'));});await expect(page.locator('.app-install')).toHaveText('앱 실행 중');assert.ok((await page.locator('.fullscreen-toggle').allTextContents()).every(text=>text==='앱 실행 중'));
  report.fallbackAndInstall='denied API once, normal-play guidance, one trusted install prompt, consumed-event fallback, simulated standalone labels PASS';await ctx.close();
 }
 }
 report.keyboard=[];
 for(const[width,height,visibleHeight]of[[844,390,240],[1024,768,280]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true}),page=await boot(ctx);
  await page.locator('#player-name').fill('Keyboard QA');await visibleArea(page,visibleHeight);
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.keyboard),'true');
  await page.locator('#player-name').scrollIntoViewIfNeeded();await inside(page,'#player-name',visibleHeight);
  const fields=await page.locator('.setup-card').evaluate(n=>({overflow:getComputedStyle(n).overflowY,height:n.clientHeight,scroll:n.scrollHeight}));assert.equal(fields.overflow,'auto');
  await page.locator('#start-run').scrollIntoViewIfNeeded();await inside(page,'#start-run',visibleHeight);
  await page.locator('#open-hall-of-fame').scrollIntoViewIfNeeded();await inside(page,'#open-hall-of-fame',visibleHeight);
  await page.locator('#player-name').evaluate(n=>n.blur());await visibleArea(page,height);
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.keyboard),'false');await inside(page,'#start-run',height);await inside(page,'#open-hall-of-fame',height);
  assert.equal(await page.locator('#player-name').inputValue(),'Keyboard QA');report.keyboard.push({width,height,visibleHeight,fields,restored:true});await ctx.close();
 }
 assert.deepEqual(report.errors,[]);report.status='PASS';
}catch(e){report.status='FAIL';report.error=e.stack;throw e;}finally{report.notRun=['physical iOS/Android touch/fullscreen/audio','native Safari Add to Home Screen and browser-to-app storage sharing','actual PWA installation/standalone OS launch'];await fs.writeFile(out+'/result.json',JSON.stringify(report,null,2));await browser.close();}
