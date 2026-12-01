import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFirestoreHallUpdate,firestoreHallCut,compareFirestoreHallScores,qualifiesFirestoreHallCut,validateFirestoreHallBoard,validateFirestoreHallCandidate,validateFirestoreHallCut} from '../shared/firestoreHallContract.js';
const candidate=(progress,power=100,name='Player')=>({displayName:name,clearedBattles:progress,bestDamage:power});
test('Firestore Hall ranks progress first, damage only between clears, and preserves existing ties',()=>{
 let update=makeFirestoreHallUpdate(null,candidate(49,99999),'a');
 assert.equal(makeFirestoreHallUpdate(update.board,candidate(49,999999),'a').changed,false);
 update=makeFirestoreHallUpdate(update.board,candidate(49,1),'b');assert.deepEqual(update.board.order,['a','b']);
 update=makeFirestoreHallUpdate(update.board,candidate(50,1),'b');assert.deepEqual(update.board.order,['b','a']);
 update=makeFirestoreHallUpdate(update.board,candidate(50,2),'a');assert.deepEqual(update.board.order,['a','b']);
 const retry=makeFirestoreHallUpdate(update.board,candidate(50,2,'Changed'),'a');assert.equal(retry.changed,false);assert.equal(retry.record.displayName,'Player');assert.equal(retry.record.acceptedOrder,update.record.acceptedOrder);
 assert.equal(compareFirestoreHallScores(candidate(49,999),candidate(49,1)),0);
});
test('Firestore Hall stores exactly 50 minimal rows and rejects losing/tied newcomers without writing',()=>{
 let board=null;for(let i=1;i<=50;i++)board=makeFirestoreHallUpdate(board,candidate(50,100+i),'uid-'+i).board;
 assert.equal(board.order.length,50);assert.equal(Object.keys(board.rows).length,50);assert.equal(validateFirestoreHallBoard(board),true);
 const tie=makeFirestoreHallUpdate(board,candidate(50,101),'new');assert.equal(tie.status,'OUTSIDE_TOP50');assert.equal(tie.changed,false);
 const next=makeFirestoreHallUpdate(board,candidate(50,200),'new');assert.equal(next.board.order.length,50);assert.equal(next.board.rows['uid-1'],undefined);assert.equal(next.board.order[0],'new');
 assert.deepEqual(Object.keys(next.record).sort(),['acceptedOrder','bestDamage','clearedBattles','displayName','uid']);assert.equal(validateFirestoreHallCut(next.cut),true);
 assert.equal(qualifiesFirestoreHallCut(candidate(49,9999999),next.cut),false);assert.equal(qualifiesFirestoreHallCut(candidate(50,102),next.cut),false);assert.equal(qualifiesFirestoreHallCut(candidate(50,103),next.cut),true);
});
test('Firestore Hall rejects private payload fields, invalid shapes, order corruption and forged cut',()=>{
 for(const field of ['runId','bestSentence','bestAttackId','uid'])assert.throws(()=>validateFirestoreHallCandidate({...candidate(1),[field]:'private'}));
 for(const value of [candidate(-1),candidate(51),candidate(1,-1),candidate(1,Infinity),candidate(1,0,'   '),candidate(1,0,'\u00a0'),candidate(1,0,'\u3000'),candidate(1,0,'\ufeff'),candidate(1,0,'😀'.repeat(16))])assert.throws(()=>validateFirestoreHallCandidate(value));
 assert.equal(validateFirestoreHallCandidate(candidate(1,0,'😀'.repeat(15))),true);
 let board=makeFirestoreHallUpdate(null,candidate(2),'toString').board;board=makeFirestoreHallUpdate(board,candidate(1),'b').board;
 assert.equal(validateFirestoreHallBoard(board),true);assert.throws(()=>validateFirestoreHallBoard({...board,order:['b','toString']}));assert.throws(()=>validateFirestoreHallBoard({...board,order:['toString','toString']}));
 assert.throws(()=>validateFirestoreHallCut({...firestoreHallCut(board),count:51}));assert.throws(()=>qualifiesFirestoreHallCut(candidate(50),{}));
});
