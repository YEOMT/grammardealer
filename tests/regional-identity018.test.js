import test from 'node:test';
import assert from 'node:assert/strict';
import {applyStageTheme,presentationTheme} from '../src/ui/theme.js';
const run=(stage,status='BATTLE',roundIndex=0)=>({version:'0.14.0',status,config:{shopFlowPolicy:'BOSS_REWARD_FIRST_V1'},progress:{stageId:stage,roundIndex}});
test('regional identity: all regions, departure shops and final entry are presentation-only',()=>{
 for(let i=1;i<=10;i++)assert.deepEqual(presentationTheme(run(`stage.${String(i).padStart(2,'0')}`)),{stage:`stage.${String(i).padStart(2,'0')}`,phase:null});
 for(const[target,previous]of [['stage.02','stage.01'],['stage.04','stage.03'],['stage.06','stage.05'],['stage.08','stage.07'],['stage.10','stage.09'],['stage.final','stage.10']]){
  const state={...run(target,'SHOP'),shop:{stageId:target}},before=JSON.stringify(state);
  assert.deepEqual(presentationTheme(state),{stage:previous,phase:null});assert.equal(JSON.stringify(state),before);
 }
 assert.deepEqual(presentationTheme(run('stage.final','STAGE_INTRO')),{stage:'stage.final',phase:'entry'});
 assert.equal(presentationTheme({...run('stage.02','SHOP'),config:{},shop:{stageId:'stage.02'}}).stage,'stage.02','legacy shop keeps its existing location');
});
test('regional identity: final phase follows enemy and next preparation, never timer or HP',()=>{
 for(const[index,phase]of ['SURFACE','DEEP','UNIVERSAL'].entries()){
  const state={...run('stage.final','BATTLE',index),combat:{enemyState:{phaseId:phase,hp:1}}};
  assert.equal(presentationTheme(state).phase,phase.toLowerCase());
  state.combat.enemyState.hp=10000;assert.equal(presentationTheme(state).phase,phase.toLowerCase());
  assert.deepEqual(presentationTheme(JSON.parse(JSON.stringify(state))),presentationTheme(state));
  if(index<2)assert.equal(presentationTheme({...state,status:'BETWEEN_BATTLES'}).phase,['deep','universal'][index]);
 }
});
test('regional identity: repeated render is inert and lobby clears both theme attributes',()=>{
 let writes=0;const data=new Proxy({},{set(o,k,v){writes++;o[k]=v;return true;},deleteProperty(o,k){writes++;delete o[k];return true;}}),doc={body:{dataset:data}};
 const state=run('stage.final','BATTLE',1);applyStageTheme(state,doc);assert.equal(writes,2);assert.equal(data.stagePhase,'deep');
 applyStageTheme(state,doc);assert.equal(writes,2);applyStageTheme(null,doc);assert.deepEqual({...data},{});
 assert.equal(presentationTheme({...state,version:'0.1.1'}),null);applyStageTheme(state,{});
});
