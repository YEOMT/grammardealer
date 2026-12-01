import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {MONSTER_ASSETS,monsterAssetFor,sceneBackgroundPath,SCENE_ASSETS} from '../src/services/sceneAssets.js';
import {STAGE_BY_ID,getEncounter} from '../src/data/stages.js';
import {enemyDisplayName} from '../src/ui/displayText.js';

test('all fifty encounter IDs resolve to real originals and later poses share one virtual canvas',()=>{
 const ids=Object.values(STAGE_BY_ID).flatMap(s=>s.rounds.map(e=>e.enemyId));
 assert.equal(ids.length,50);
 for(const id of ids){const art=MONSTER_ASSETS[id];assert.ok(art,id);for(const path of [art.idle,art.hit,...Object.values(art.states??{}).flatMap(s=>[s.idle,s.hit])].filter(Boolean))assert.ok(fs.statSync('public/'+path).size>0,path);
  if(!art.sizes)continue;
  const [w,h,l,t,r,b]=art.bounds;assert.ok(l>=0&&t>=0&&r<=w&&b<=h&&r>l&&b>t);
  for(const [file,[iw,ih]]of Object.entries(art.sizes)){const png=fs.readFileSync('public/assets/stages/'+art.folder+'/monsters/'+file);assert.equal(png.readUInt32BE(16),iw);assert.equal(png.readUInt32BE(20),ih);assert.ok(iw<=w&&ih<=h);}
 }
});
test('golem art uses broken core flags, never total HP or active phase guesses',()=>{
 const original=MONSTER_ASSETS['boss.stage3'];
 for(let remaining=3;remaining>=0;remaining--){const state={id:'TIME_GOLEM',activePhase:0,hp:999999,phases:Array.from({length:3},(_,i)=>({broken:i>=remaining,hp:0}))},before=JSON.stringify(state),art=monsterAssetFor('boss.stage3',state);assert.equal(art.stateKey,String(remaining));assert.ok(art.idle.endsWith(`12_${remaining}_idle.png`));assert.equal(art.hit,remaining===3?original.hit:null);assert.deepEqual(art.bounds,original.bounds);assert.equal(JSON.stringify(state),before);}
 assert.ok(monsterAssetFor('boss.stage3').idle.endsWith('12_3_idle.png'));
 assert.equal(monsterAssetFor('unknown'),undefined);
});
test('latest display aliases and original irregular filenames preserve immutable encounter IDs',()=>{
 for(const [stage,index,name]of [['stage.06',0,'얼음 족제비'],['stage.06',1,'펭귄 형제'],['stage.06',3,'콜라곰'],['stage.08',1,'청동 투구 원숭이']]){const e=getEncounter(stage,index,'0.14.0'),before=JSON.stringify(e);assert.equal(enemyDisplayName(e),name);assert.equal(JSON.stringify(e),before);}
 assert.match(MONSTER_ASSETS['enemy.stage3.03'].idle,/10__idle\.png$/);
 assert.match(MONSTER_ASSETS['enemy.stage3.04'].idle,/11__idle\.png$/);
 assert.match(MONSTER_ASSETS['boss.stage10'].hit,/stage-10\/monsters\/48_hit\.png$/);
 assert.match(MONSTER_ASSETS['boss.final.surface'].hit,/stage-11\/monsters\/48_hit\.png$/);
});
test('all 89 newly supplied PNGs remain byte-identical to the inspected source archive',()=>{
 const manifest=JSON.parse(fs.readFileSync('docs/monster-assets-manifest.json','utf8'));
 assert.equal(manifest.files.length,89);
 for(const entry of manifest.files){const bytes=fs.readFileSync('public/assets/stages/'+entry.path);assert.equal(bytes.length,entry.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256,entry.path);}
});
test('final entry and phase backgrounds select only the current original without adding music',()=>{
 assert.equal(sceneBackgroundPath('stage.final','entry'),'assets/stages/stage-11/entry.png');
 for(const [phase,number]of [['surface',48],['deep',49],['universal',50]])assert.equal(sceneBackgroundPath('stage.final','combat','boss.final.'+phase),`assets/stages/stage-11/${number}_combat.png`);
 assert.equal(sceneBackgroundPath('stage.final','combat','unknown'),undefined);
 assert.equal(SCENE_ASSETS['stage.final'].bgm,undefined);
 const manifest=JSON.parse(fs.readFileSync('docs/final-scene-assets-manifest.json','utf8'));assert.equal(manifest.files.length,4);
 for(const entry of manifest.files){const bytes=fs.readFileSync('public/assets/stages/'+entry.path);assert.equal(bytes.length,entry.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);}
});
