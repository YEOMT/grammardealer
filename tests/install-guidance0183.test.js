import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {INSTALL_GUIDES,detectInstallBrowser,appInstallState} from '../src/ui/installGuidance.js';
import {OFFICIAL_GAME_URL,PUBLIC_BASE_PATH} from '../src/config/publicIdentity.js';

test('installation guidance covers seven selectable browser routes with at most four steps',()=>{
 assert.equal(new Set(INSTALL_GUIDES.map(g=>g.id)).size,7);
 for(const guide of INSTALL_GUIDES){assert.ok(guide.steps.length>=3&&guide.steps.length<=4);assert.ok(guide.note);}
});
test('actual browser detection distinguishes iOS Chrome, desktop-mode iPad and in-app routes',()=>{
 const cases=[
  ['Mozilla iPhone Safari/605.1','ios-safari'],['Mozilla iPad CriOS/142 Safari/605.1','ios-chrome'],
  ['Mozilla Android Chrome/142 Safari/537','android-chrome'],['Mozilla Android SamsungBrowser/28 Chrome/132','samsung'],
  ['Mozilla Windows Chrome/142 Safari/537 Edg/142','desktop'],['Mozilla iPhone Safari/605 KAKAOTALK','inapp'],
  ['Mozilla Android Chrome/142 Instagram','inapp'],['Mozilla Android; wv) Chrome/142','inapp'],['Mozilla Firefox/144','other']
 ];
 for(const[userAgent,expected]of cases)assert.equal(detectInstallBrowser({userAgent}),expected);
 assert.equal(detectInstallBrowser({userAgent:'Mozilla Macintosh Safari/605',platform:'MacIntel',maxTouchPoints:5}),'ios-safari');
});
test('fullscreen alone never means installed; appinstalled and standalone are separate evidence',()=>{
 const win=mode=>({navigator:{},matchMedia:q=>({matches:q===`(display-mode: ${mode})`})});
 assert.deepEqual(appInstallState(win('fullscreen')),{standalone:false,installed:false});
 assert.deepEqual(appInstallState(win('browser'),true),{standalone:false,installed:true});
 assert.deepEqual(appInstallState(win('standalone')),{standalone:true,installed:true});
 assert.deepEqual(appInstallState({navigator:{standalone:true}}),{standalone:true,installed:true});
});
test('new public manifest resolves the approved identity and retains existing app resources',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../public/manifest.webmanifest',import.meta.url)));
 assert.equal(OFFICIAL_GAME_URL,'https://yeomt.github.io/SyntaxAtlas/');
 assert.equal(manifest.id,PUBLIC_BASE_PATH);assert.equal(manifest.scope,PUBLIC_BASE_PATH);
 assert.equal(manifest.start_url,PUBLIC_BASE_PATH+'#lobby');assert.equal(manifest.display,'standalone');assert.equal(manifest.orientation,'any');
 for(const icon of manifest.icons){assert.equal(new URL(icon.src,new URL('manifest.webmanifest',OFFICIAL_GAME_URL)).pathname,PUBLIC_BASE_PATH+icon.src);assert.ok(fs.existsSync(new URL('../public/'+icon.src,import.meta.url)));}
});
