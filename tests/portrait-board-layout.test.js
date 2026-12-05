import test from 'node:test';
import assert from 'node:assert/strict';
import {portraitBoardColumns,portraitRows,sentenceRows} from '../src/ui/boardLayout.js';
import {isCompletedCardTap} from '../src/ui/cards.js';
test('touch final coordinates reject unseen movement and release outside the original card',()=>{
 const bounds={left:10,right:70,top:20,bottom:80};
 assert.equal(isCompletedCardTap({x:40,y:50},{x:43,y:52},bounds),true);
 assert.equal(isCompletedCardTap({x:40,y:50},{x:48,y:50},bounds),false);
 assert.equal(isCompletedCardTap({x:68,y:50},{x:71,y:50},bounds),false);
 assert.equal(isCompletedCardTap({x:40,y:50},{x:100,y:100},bounds),false);
});
test('portrait columns follow measured inner width, desktop chunks remain twelve',()=>{
 assert.equal(portraitBoardColumns(344),5);assert.equal(portraitBoardColumns(374),5);assert.equal(portraitBoardColumns(410),6);
 assert.deepEqual(sentenceRows(Array.from({length:24},(_,i)=>i)).map(r=>r.length),[12,12]);
});
test('portrait long-word spans pack without changing physical sentence order',()=>{
 for(const columns of [5,6])for(const count of [0,1,5,6,10,15,18,24]){
  const items=Array.from({length:count},(_,id)=>({id,span:id%4===0?2:1})),rows=portraitRows(items,columns);
  assert.deepEqual(rows.flat(),items);assert.ok(rows.every(row=>row.reduce((n,c)=>n+c.span,0)<=columns));
 }
});
