/** Production media transport + real LocalStore save/load across paths on one origin.
 * Old-path setup is an isolated fixture using existing serializers, not historical
 * deployed UI or raw IDB writes. The actual new-path app loads/re-saves via UI. */
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {build} from 'vite';
import {SCENE_ASSETS,MONSTER_ASSETS} from '../src/services/sceneAssets.js';
import {RUNE_ART} from '../src/ui/runeArtManifest.js';
import {assetUrl} from '../src/services/assets.js';
import {RunController} from '../src/game/runController.js';
import {RunController as LegacyController} from './helpers/legacy-014-controller.js';
import {newProfile,STORE_NAME} from '../src/services/localStore.js';
import {OFFICIAL_GAME_URL,PUBLIC_BASE_PATH} from '../src/config/publicIdentity.js';

const base=process.env.SB_PRODUCTION_URL||'http://127.0.0.1:5196/syntaxatlas/';
const baseSha=process.env.SB_IDENTITY_BASE_SHA||'13ad8f72f3a399a9baf36c2bdd7e0a343a76c0fd';
const out=process.env.SB_IDENTITY_OUT||'.local-validation/v0183/public-identity';await fs.mkdir(out,{recursive:true});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const report={scope:'Compiled /syntaxatlas/ HTTP/media decode + assigned legacy/current saves through existing LocalStore and production load/save UI',base,baseSha,files:[],storage:[],checks:[],errors:[],notRun:['Physical device listening','Actual OS PWA installation','Public URL deployment and real repository rename','Natural 50-battle campaign','Live Firebase authentication or ranking write']};
const media=[...new Set([...Object.values(SCENE_ASSETS).flatMap(v=>[v.background,v.entry,v.combat,v.bgm,...Object.values(v.combatByEnemy??{})]),...Object.values(MONSTER_ASSETS).flatMap(v=>[v.idle,v.hit,...Object.values(v.states??{}).flatMap(s=>[s.idle,s.hit])])].filter(Boolean))];
const runes=Object.values(RUNE_ART).map(v=>v.file);assert.equal(media.length,139);assert.equal(runes.length,22);
const profile={...newProfile('주소 전환 저장 검사'),guidedTutorialCompletedVersion:'0.2.1'};
const fixtures=[LegacyController,RunController].map((Controller,i)=>{const c=new Controller({profile});for(const command of [{type:'NEW_RUN',config:{seed:`public.identity0183.${i}`}},{type:'START_BATTLE'}]){const result=c.dispatch(command);assert.equal(result.ok,true,result.message);}return c.getState();});
assert.equal(fixtures[0].wordPolishPolicy,undefined);assert.ok(fixtures[1].wordPolishPolicy);

// Bundle only the unmodified persistence module for isolated fixture setup/inspection.
// This file is local evidence, never added to public/ or to the production build.
const helperFile=path.resolve(out,'storage-inspector.entry.js');
await fs.writeFile(helperFile,`import {LocalStore,STORE_NAME} from ${JSON.stringify(path.resolve('src/services/localStore.js').replaceAll('\\','/'))};
import {registryForVersion} from ${JSON.stringify(path.resolve('src/data/language/index.js').replaceAll('\\','/'))};
window.__PATH_STORAGE_QA__={STORE_NAME,async seed(profile,runs){const s=await new LocalStore({registry:registryForVersion('0.14.0')}).init();try{await s.saveProfile(profile);for(let i=0;i<runs.length;i++)await s.saveRun(profile.playerId,i+1,runs[i]);return {db:STORE_NAME,slots:(await s.listSlots(profile.playerId)).filter(x=>!x.empty).length};}finally{s.db.close();}},async read(playerId,slot){const s=await new LocalStore({registry:registryForVersion('0.14.0')}).init();try{return{run:await s.loadRun(playerId,slot),profiles:await s.listProfiles()};}finally{s.db.close();}}};`);
const built=await build({configFile:false,logLevel:'error',build:{write:false,minify:false,lib:{entry:helperFile,formats:['iife'],name:'PathStorageQA'}}});
const helper=(Array.isArray(built)?built:[built]).flatMap(r=>r.output).find(item=>item.type==='chunk').code;
const browser=await chromium.launch({args:['--proxy-server=direct://','--proxy-bypass-list=*']});
const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage();page.setDefaultTimeout(15000);
page.on('pageerror',e=>report.errors.push(e.message));
const rankingRequests=[];page.on('request',r=>{if(/firestore|firebaseio|hall-of-fame|leaderboard/.test(r.url()))rankingRequests.push(r.url());});
try{
 // Exact protected modules have no source changes against the starting main.
 for(const file of ['src/services/assets.js','src/services/localStore.js','src/services/firebaseAnonymousAuth.js','src/services/firestoreHallTransport.js','firebase/firestore.rules']){
  const original=execFileSync('git',['show',`${baseSha}:${file}`],{encoding:'utf8'}).replaceAll('\r\n','\n'),current=(await fs.readFile(file,'utf8')).replaceAll('\r\n','\n');assert.equal(current,original,`Protected module changed: ${file}`);report.checks.push({name:file,status:'PASS',sha256:sha(current)});
 }
 const origin=new URL(base).origin,oldUrl=origin+'/grammardealer/';
 await context.route(oldUrl,route=>route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Old-path LocalStore fixture</title><p>Isolated save setup; no historical UI claim.</p>'}));
 await page.goto(oldUrl);await page.addScriptTag({content:helper});
 const seeded=await page.evaluate(({profile,fixtures})=>window.__PATH_STORAGE_QA__.seed(profile,fixtures),{profile,fixtures});assert.equal(seeded.db,STORE_NAME);assert.equal(seeded.slots,2);report.oldPathSetup={url:oldUrl,method:'real LocalStore.saveProfile/saveRun; existing pre-0.15 controller fixture and current NEW_RUN; no raw IDB writes',...seeded};
 await page.goto(base+'#lobby');await page.locator('#start-run').waitFor();await expect(page.locator('#player-name')).toHaveValue(profile.displayName);
 const manifestURL=new URL(await page.locator('link[rel=manifest]').getAttribute('href'),base).href;
 const manifestResponse=await page.request.get(manifestURL);assert.equal(manifestResponse.status(),200);const manifest=await manifestResponse.json();assert.equal(manifest.id,PUBLIC_BASE_PATH);assert.equal(manifest.scope,PUBLIC_BASE_PATH);assert.equal(manifest.start_url,PUBLIC_BASE_PATH+'#lobby');assert.equal(manifest.display,'standalone');assert.equal(manifest.orientation,'any');
 assert.equal(new URL(manifest.start_url,base).pathname,PUBLIC_BASE_PATH);assert.equal((await page.request.get(new URL(manifest.start_url,base).href)).status(),200);
 const iconPaths=[...manifest.icons.map(i=>i.src),await page.locator('link[rel=apple-touch-icon]').getAttribute('href')].map(v=>new URL(v,base).pathname.slice(PUBLIC_BASE_PATH.length));
 const allPaths=[...new Set([...media,...runes,...iconPaths])];
 report.files=await page.evaluate(async({base,paths})=>{
  const rows=[],audio=new OfflineAudioContext(1,1,22050);
  try{for(const path of paths){const url=new URL(path,base).href,response=await fetch(url);if(!response.ok)throw Error(path+': '+response.status);const bytes=await response.arrayBuffer(),row={path,status:response.status,bytes:bytes.byteLength,sha256:[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('')};
   if(path.endsWith('.png')){const image=new Image(),blob=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));try{image.src=blob;await image.decode();row.size=[image.naturalWidth,image.naturalHeight];}finally{URL.revokeObjectURL(blob);}}
   if(path.endsWith('.mp3')){const decoded=await audio.decodeAudioData(bytes.slice(0));let peak=0;const pcm=decoded.getChannelData(0);for(let i=0;i<pcm.length;i+=128)peak=Math.max(peak,Math.abs(pcm[i]));row.audio={duration:decoded.duration,channels:decoded.numberOfChannels,sampleRate:decoded.sampleRate,pcmPeak:peak};if(!(decoded.duration>1&&peak>0))throw Error(path+': empty decoded audio');}
   rows.push(row);
  }}finally{}return rows;
 },{base,paths:allPaths});
 for(const file of report.files){assert.equal(file.sha256,sha(await fs.readFile('public/'+file.path)),file.path);assert.ok(new URL(assetUrl('path',{path:file.path},PUBLIC_BASE_PATH),base).pathname.startsWith(PUBLIC_BASE_PATH));}
 report.assets={scenesAndMonsters:media.length,runes:runes.length,icons:iconPaths.length,total:report.files.length,audioDecoded:report.files.filter(f=>f.audio).length,physicalListening:'NOT RUN',manifest};console.log('PASS production assets',report.assets.total);
 // Resume both actual snapshots through the compiled app. Re-save its in-memory
 // run with the ordinary save button, then inspect with the existing reader.
 for(const [index,expected]of fixtures.entries()){
  if(index)await page.goto(base+'#lobby');await page.locator('#start-run').waitFor();await page.getByRole('button',{name:'수동 저장 불러오기',exact:true}).click();await page.getByRole('button',{name:`슬롯 ${index+1} 불러오기`,exact:true}).click();await page.locator('#attack-submit').waitFor();
  assert.deepEqual(await page.locator('.combat-sentence .word-card').evaluateAll(ns=>ns.map(n=>n.dataset.cardId)),expected.combat.sentenceSlots.map(s=>s.cardInstanceId));
  const displayed=await page.locator('.hand-cards>.word-card').evaluateAll(ns=>ns.map(n=>n.dataset.cardId));assert.deepEqual(displayed,expected.combat.handIds);
  await page.locator('.status-nav').getByRole('button',{name:'저장',exact:true}).click();await page.getByRole('button',{name:'슬롯 3 저장',exact:true}).click();await expect(page.locator('.save-slots').locator('..').getByRole('status')).toContainText('슬롯 3에 저장했습니다.');
  await page.addScriptTag({content:helper});const read=await page.evaluate(({playerId,slot})=>window.__PATH_STORAGE_QA__.read(playerId,slot),{playerId:profile.playerId,slot:3});assert.deepEqual(read.run,expected);assert.equal(read.profiles[0].playerId,profile.playerId);assert.deepEqual(read.run.rng,expected.rng);assert.equal(read.run.wordPolishPolicy,expected.wordPolishPolicy);assert.equal(read.run.playFeedbackPolicy,expected.playFeedbackPolicy);
  const original=await page.evaluate(({playerId,slot})=>window.__PATH_STORAGE_QA__.read(playerId,slot),{playerId:profile.playerId,slot:index+1});assert.deepEqual(original.run,expected);
  report.storage.push({kind:index?'current policy':'existing legacy policy fixture',version:expected.version,wordPolishPolicy:expected.wordPolishPolicy??null,playFeedbackPolicy:expected.playFeedbackPolicy??null,profileIdPreserved:true,entireSnapshotEqual:true,rngEqual:true,originalSlotUnchanged:true,uiLoadedAndSaved:true,sha256:sha(JSON.stringify(expected))});console.log('PASS production load/save',index+1);
 }
 assert.equal(rankingRequests.length,0);report.rankingRequests=0;
 report.officialAddress=OFFICIAL_GAME_URL;
 const sourceProbe=await page.request.get(base+'src/main.js'),probeBody=await sourceProbe.text(),probeType=sourceProbe.headers()['content-type']??'';
 const htmlFallback=probeType.includes('text/html')&&/^<!doctype html>/i.test(probeBody)&&/<script[^>]*src="[^"]*assets\/[^\"]+\.js"/.test(probeBody);
 report.productionSourceExposure={status:sourceProbe.status(),contentType:probeType,htmlFallback};
 assert.ok(sourceProbe.status()===404||htmlFallback,'Production must not expose development source; a SPA HTML fallback is allowed');
 assert.deepEqual(report.errors,[]);report.status='PASS';
}catch(error){report.status='FAIL';report.failure=error.stack;console.error(error);process.exitCode=1;}finally{await context.close();await browser.close();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,files:report.files.length,storageChecks:report.storage.length,errors:report.errors}));}
