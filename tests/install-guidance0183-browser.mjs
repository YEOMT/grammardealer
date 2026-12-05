/** Real local UI interactions; install events/display modes are explicitly simulated. */
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=process.env.SB_BASE_URL||'http://127.0.0.1:5194/';
const out=process.env.SB_INSTALL_OUT||'.local-validation/v0183/install';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch();
const report={scope:'Local Chromium trusted UI; synthetic install events and display modes, not OS installation',checks:[],errors:[],notRun:['Physical iPhone/iPad Safari and Chrome installation','Physical Android Chrome/Samsung Internet installation','Actual in-app/QR entry','Real installed standalone launch','Public syntaxatlas URL and repository rename/deployment']};
async function check(name,fn){const evidence=await fn();report.checks.push({name,status:'PASS',evidence});console.log('PASS',name);}
let context,page;
async function boot(width=390,height=690){await context?.close();context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});page=await context.newPage();page.setDefaultTimeout(12000);page.on('pageerror',e=>report.errors.push(e.message));await page.goto(base+'#lobby');await page.locator('#start-run').waitFor();}
try{
 await boot();
 await check('all seven manual browser guides, official copy and bounded portrait dialog',async()=>{
  await page.evaluate(()=>{window.copied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.copied=value;}}});});
  await page.locator('.lobby-install .app-install').tap();
  const dialog=page.locator('.install-guide-dialog'),picker=dialog.getByLabel('설치할 브라우저');
  const ids=await picker.locator('option').evaluateAll(ns=>ns.map(n=>n.value));assert.equal(ids.length,7);
  for(const id of ids){await picker.selectOption(id);await expect(dialog.locator('.install-guide-method')).toHaveAttribute('data-browser',id);const count=await dialog.locator('.install-guide-steps li').count();assert.ok(count>=3&&count<=4);}
  await picker.selectOption('ios-safari');await dialog.getByRole('button',{name:'게임 주소 복사',exact:true}).tap();assert.equal(await page.evaluate(()=>copied),'https://yeomt.github.io/SyntaxAtlas/');
  const rect=await dialog.boundingBox();assert.ok(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=390&&rect.y+rect.height<=690);await page.screenshot({path:out+'/install-safari-guide-390x690.png'});
  await dialog.getByRole('button',{name:'계속 플레이',exact:true}).tap();return{browserMethods:ids,copied:'https://yeomt.github.io/SyntaxAtlas/',rect};
 });
 await check('install request consumes one event; cancellation/replayed event leaves play available',async()=>{
  await page.evaluate(()=>{window.installCalls=0;window.trustedInstall=false;const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{installCalls++;trustedInstall=navigator.userActivation.isActive;return Promise.resolve();};e.userChoice=Promise.resolve({outcome:'dismissed'});window.savedInstall=e;window.dispatchEvent(e);});
  await page.locator('.lobby-install .app-install').tap();await expect(page.locator('.install-guide-dialog')).toBeVisible();assert.equal(await page.evaluate(()=>installCalls),1);assert.equal(await page.evaluate(()=>trustedInstall),true);
  await page.getByRole('button',{name:'계속 플레이',exact:true}).tap();await page.evaluate(()=>window.dispatchEvent(savedInstall));await page.locator('.lobby-install .app-install').tap();await expect(page.locator('.install-guide-dialog')).toBeVisible();assert.equal(await page.evaluate(()=>installCalls),1);await page.getByRole('button',{name:'계속 플레이',exact:true}).tap();await expect(page.locator('#start-run')).toBeEnabled();return{promptCalls:1,trusted:true};
 });
 await check('accepted prompt is not confirmed installation; installed and standalone stay distinct',async()=>{
  await page.evaluate(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{installCalls++;return Promise.resolve();};e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e);});await page.locator('.lobby-install .app-install').tap();await expect(page.locator('.lobby-install .app-install')).toHaveText('앱으로 설치');
  await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));await expect(page.locator('.lobby-install .app-install')).toHaveText('설치됨 · 실행 안내');await expect(page.locator('.lobby-install .app-install')).toHaveAttribute('data-install-state','installed');
  await page.locator('.lobby-install .app-install').tap();await expect(page.locator('.install-guide-dialog')).toContainText('설치되었습니다.');assert.equal(await page.locator('.install-browser-select').count(),0);await page.getByRole('button',{name:'계속 플레이',exact:true}).tap();
  await page.evaluate(()=>{Object.defineProperty(navigator,'standalone',{configurable:true,value:true});document.dispatchEvent(new Event('fullscreenchange'));});await expect(page.locator('.lobby-install .app-install')).toHaveText('앱 실행 중');return{accepted:'request only',appinstalled:'installed',standalone:'app running'};
 });
 await boot();
 await check('fullscreen media query alone never labels the browser as installed',async()=>{
  await page.evaluate(()=>{const original=window.matchMedia.bind(window);window.matchMedia=q=>q==='(display-mode: fullscreen)'?{matches:true}:original(q);document.dispatchEvent(new Event('fullscreenchange'));});await expect(page.locator('.lobby-install .app-install')).toHaveText('앱으로 설치');return{label:'앱으로 설치'};
 });
 await check('starting a run makes zero automatic fullscreen requests or direction help',async()=>{
  await page.evaluate(()=>{window.fullRequests=0;document.documentElement.requestFullscreen=async()=>{fullRequests++;throw Error('No automatic request allowed');};});await page.locator('#player-name').fill('Install UI QA');await page.locator('#start-run').tap();await page.locator('#start-battle').waitFor();assert.equal(await page.evaluate(()=>fullRequests),0);assert.equal(await page.locator('.fullscreen-help,.orientation-gate').count(),0);return{automaticRequests:0};
 });
 for(const[width,height]of[[320,480],[844,390]]){await boot(width,height);await check(`${width}x${height} installation close/continue reachable`,async()=>{await page.locator('.lobby-install .app-install').tap();const dialog=page.locator('.install-guide-dialog');await expect(dialog).toBeVisible();await dialog.getByLabel('설치할 브라우저').selectOption('inapp');const rect=await dialog.boundingBox();assert.ok(rect.y>=0&&rect.y+rect.height<=height);await dialog.getByRole('button',{name:'계속 플레이',exact:true}).tap();await expect(dialog).toHaveCount(0);return{rect};});}
 await boot();await check('settings opens the same selectable installation help',async()=>{await page.getByRole('button',{name:'설정',exact:true}).tap();await page.locator('.link-settings summary').click();await page.locator('.link-settings .app-install').tap();await expect(page.locator('.install-browser-select option')).toHaveCount(7);await page.getByRole('button',{name:'계속 플레이',exact:true}).tap();return{sameGuide:true};});
 report.status='PASS';
}catch(error){report.status='FAIL';report.error=error.stack;console.error(error);process.exitCode=1;}finally{await context?.close();await browser.close();if(report.errors.length){report.status='FAIL';process.exitCode=1;}await fs.writeFile(out+'/result.json',JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks.length,errors:report.errors}));}
