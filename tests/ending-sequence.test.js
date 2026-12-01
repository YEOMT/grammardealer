import test from 'node:test';
import assert from 'node:assert/strict';
import {createEndingSequence} from '../src/ui/endingSequence.js';
import {ENDING_PRESENTATION} from '../src/ui/endingConfig.js';

function clock(){
  let time=0,id=0;const tasks=new Map();
  return {now:()=>time,schedule:(fn,ms)=>{const key=++id;tasks.set(key,{fn,at:time+ms});return key;},cancel:key=>tasks.delete(key),
    tick(ms){const end=time+ms;while(true){const next=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;time=next[1].at;tasks.delete(next[0]);next[1].fn();}time=end;},pending:()=>tasks.size};
}
test('ending clock presents configured stages, completes once, and has no pending callback',()=>{
  const c=clock(),stages=[];let completed=0;
  const seq=createEndingSequence({...c,onStage:s=>stages.push(s),onComplete:()=>completed++});
  assert.deepEqual(stages,['fade']);c.tick(ENDING_PRESENTATION.durations.fade);assert.deepEqual(stages,['fade','message']);
  c.tick(ENDING_PRESENTATION.durations.message);assert.deepEqual(stages,['fade','message','credits']);
  c.tick(ENDING_PRESENTATION.durations.credits);seq.skip();seq.dispose();c.tick(50000);
  assert.equal(completed,1);assert.equal(c.pending(),0);
});
test('hidden ending pauses remaining reading time and resumes without skipping a stage',()=>{
  const c=clock(),stages=[];let completed=0;
  const seq=createEndingSequence({...c,durations:{fade:100,message:200,credits:300},onStage:s=>stages.push(s),onComplete:()=>completed++});
  c.tick(150);seq.pause();seq.pause();c.tick(10000);assert.deepEqual(stages,['fade','message']);assert.equal(c.pending(),0);
  seq.resume();seq.resume();c.tick(149);assert.equal(stages.at(-1),'message');c.tick(1);assert.equal(stages.at(-1),'credits');c.tick(300);assert.equal(completed,1);
});
test('skip and disposal are idempotent; a disposed old view cannot finish a later replay',()=>{
  const c=clock();let completed=0;const old=createEndingSequence({...c,onComplete:()=>completed++});
  old.dispose();old.skip();c.tick(50000);assert.equal(completed,0);
  const replay=createEndingSequence({...c,onComplete:()=>completed++});replay.skip();replay.skip();replay.pause();replay.resume();c.tick(50000);
  assert.equal(completed,1);assert.equal(c.pending(),0);
});
