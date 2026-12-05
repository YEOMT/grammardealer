import test from 'node:test';
import assert from 'node:assert/strict';
import {RunController} from '../src/game/runController.js';
import {newProfile} from '../src/services/localStore.js';
import {resourceRuneCues} from '../src/ui/resourceRuneCues.js';
test('resource cues read actual entry snapshot once, without changing state/RNG',()=>{
 const c=new RunController({profile:{...newProfile('resource cues'),guidedTutorialCompletedVersion:'0.2.1'}});
 assert.ok(c.dispatch({type:'NEW_RUN',config:{seed:'rune.cues'}}).ok);
 const s=c.getState();s.runes.orderedInstanceIds=['openingHand','handSize','discards'].map(x=>'cue.'+x);s.runes.instances=Object.fromEntries(['openingHand','handSize','discards'].map(x=>['cue.'+x,{instanceId:'cue.'+x,runeId:'rune.'+x,level:1}]));c._state=s;
 const before=c.getState();assert.ok(c.dispatch({type:'START_BATTLE'}).ok);const after=c.getState(),copy=structuredClone(after);
 assert.deepEqual(resourceRuneCues(before,after,'START_BATTLE').map(x=>x.property),['initialHand','handLimit','discardActions']);
 assert.deepEqual(resourceRuneCues(after,after,'START_BATTLE'),[]);
 for(const command of ['RESUME_RUN','SET_FORM','REORDER_RUNES','EXCHANGE','PREPARE'])assert.deepEqual(resourceRuneCues(before,after,command),[]);
 assert.deepEqual(after,copy);assert.deepEqual(c.getState(),copy);
 const noBonus=structuredClone(after);noBonus.combat.rulesSnapshot.initialHand=6;noBonus.combat.rulesSnapshot.handLimit=10;noBonus.combat.rulesSnapshot.discardActions=4;
 assert.deepEqual(resourceRuneCues(before,noBonus,'START_BATTLE'),[]);
});
