import test from 'node:test';
import assert from 'node:assert/strict';
import {createFirestoreHallTransport,publicHallCandidate} from '../src/services/firestoreHallTransport.js';
import {createFirebaseAnonymousAuth} from '../src/services/firebaseAnonymousAuth.js';
import {HALL_BOARD_PATH,HALL_CUT_PATH,makeFirestoreHallUpdate} from '../shared/firestoreHallContract.js';
const candidate={displayName:'여행자',clearedBattles:49,bestDamage:700,runId:'local-private',bestSentence:'Never upload this sentence',bestAttackId:'local-attack',save:{private:true}};
function fixture(){
 const docs=new Map(),calls=[];let uid='anon-a';
 const snapshot=path=>({exists:()=>docs.has(path),data:()=>structuredClone(docs.get(path))});
 const api={getFirestore:()=>({}),doc:(_,path)=>path,getDocFromServer:async path=>{calls.push(['read',path]);return snapshot(path);},runTransaction:async(_,fn,options)=>{calls.push(['transaction',options]);const writes=[];const result=await fn({get:async path=>{calls.push(['tx-read',path]);return snapshot(path);},set:(path,data)=>writes.push([path,structuredClone(data)])});for(const [path,data]of writes){docs.set(path,data);calls.push(['write',path,data]);}return result;}};
 const auth={configured:true,getUid:async()=>uid,getClient:async({expectedUid}={})=>{if(expectedUid&&expectedUid!==uid)throw Object.assign(Error('UID changed'),{code:'AUTH_CHANGED'});return {uid,app:{}};}};
 const transport=createFirestoreHallTransport({enabled:true,auth,loadFirestore:async()=>api});
 return {transport,docs,calls,api,setUid:value=>{uid=value;}};
}
test('Firestore transport uploads only compact fields and commits board/cut together',async()=>{
 const f=fixture();assert.deepEqual(publicHallCandidate(candidate),{displayName:'여행자',clearedBattles:49,bestDamage:700});
 const result=await f.transport.submit(candidate,{expectedUid:'anon-a'});assert.equal(result.status,'REGISTERED');
 assert.deepEqual(f.calls.filter(c=>c[0]==='write').map(c=>c[1]),[HALL_BOARD_PATH,HALL_CUT_PATH]);
 const serialized=JSON.stringify([...f.docs.values()]);for(const forbidden of ['local-private','Never upload','local-attack','save'])assert.ok(!serialized.includes(forbidden));
 assert.deepEqual(Object.keys(result.record).sort(),['acceptedOrder','bestDamage','clearedBattles','displayName','uid']);
 assert.deepEqual(f.calls[0],['transaction',{maxAttempts:1}]);
});
test('Firestore cut and lobby board reads are separate one-shot operations',async()=>{
 const f=fixture();await f.transport.submit(candidate);f.calls.length=0;
 const cut=await f.transport.readCut();assert.equal(cut.count,1);assert.deepEqual(f.calls,[['read',HALL_CUT_PATH]]);
 f.calls.length=0;assert.equal((await f.transport.listTop()).length,1);assert.deepEqual(f.calls,[['read',HALL_BOARD_PATH]]);
});
test('Firestore latest transaction state rejects stale-cut and duplicate submissions',async()=>{
 const f=fixture();let board=null;
 for(let n=0;n<50;n++)board=makeFirestoreHallUpdate(board,{displayName:'P'+n,clearedBattles:50,bestDamage:1000+n},'uid'+n).board;
 const top=makeFirestoreHallUpdate(board,{displayName:'leader',clearedBattles:50,bestDamage:2000},'anon-a');f.docs.set(HALL_BOARD_PATH,top.board);f.docs.set(HALL_CUT_PATH,top.cut);
 const duplicate=await f.transport.submit({displayName:'changed name',clearedBattles:50,bestDamage:2000});assert.equal(duplicate.status,'KEPT');assert.equal(duplicate.record.displayName,'leader');assert.equal(f.calls.filter(c=>c[0]==='write').length,0);
 f.setUid('outside');assert.equal((await f.transport.submit(candidate)).status,'OUTSIDE_TOP50');assert.equal(f.calls.filter(c=>c[0]==='write').length,0);
});
test('Firestore rejects incomplete or inconsistent metadata instead of repairing with untrusted state',async()=>{
 const f=fixture();await f.transport.submit(candidate);f.docs.get(HALL_CUT_PATH).revision++;
 await assert.rejects(f.transport.submit({...candidate,clearedBattles:50}),{code:'hall/invalid-response'});
 f.docs.delete(HALL_CUT_PATH);await assert.rejects(f.transport.submit(candidate),{code:'hall/invalid-response'});
});
test('Firestore cancelled context makes zero requests and stops a transaction after its awaited read',async()=>{
 const f=fixture();for(const action of ['listTop','readCut','getUid'])await assert.rejects(f.transport[action]({shouldContinue:()=>false}),{code:'hall/cancelled'});
 await assert.rejects(f.transport.submit(candidate,{shouldContinue:()=>false}),{code:'hall/cancelled'});assert.equal(f.calls.length,0);
 let allowed=true;f.api.runTransaction=async(_,fn)=>fn({get:async()=>{allowed=false;return{exists:()=>false};},set:()=>assert.fail('write after entering combat')});
 await assert.rejects(f.transport.submit(candidate,{shouldContinue:()=>allowed}),{code:'hall/cancelled'});
});
test('Firestore configuration disabled does not load SDK/auth; fixed UID cannot be substituted',async()=>{
 const off=createFirestoreHallTransport({enabled:false,auth:{configured:true,getClient:()=>assert.fail('auth')},loadFirestore:()=>assert.fail('sdk')});
 await assert.rejects(off.listTop(),{code:'UNCONFIGURED'});
 const f=fixture();await assert.rejects(f.transport.submit(candidate,{expectedUid:'another'}),{code:'AUTH_CHANGED'});assert.equal(f.calls.length,0);
});
test('Spark auth restores the existing named app UID and cancels before anonymous sign-in',async()=>{
 const calls=[],app={name:'syntax-atlas-hall',options:{projectId:'dsgames-fecef'}},existing={uid:'kept-uid',isAnonymous:true};let allowed=true;
 const auth={currentUser:null,authStateReady:async()=>{auth.currentUser=existing;}};
 const helper=createFirebaseAnonymousAuth({config:{apiKey:'public',projectId:'dsgames-fecef',appId:'id'},loadSdk:async()=>[{getApps:()=>[app],initializeApp:()=>assert.fail('new app')},{getAuth:()=>auth,browserLocalPersistence:'local',setPersistence:async()=>calls.push('persist'),signInAnonymously:()=>assert.fail('new UID')}]});
 assert.deepEqual(await helper.getClient({expectedUid:'kept-uid'}),{uid:'kept-uid',app});assert.deepEqual(calls,['persist']);
 allowed=false;await assert.rejects(helper.getClient({shouldContinue:()=>allowed}),{code:'hall/cancelled'});
});
test('Firestore retries a denied concurrent write only after observing an advanced revision',async()=>{
 const f=fixture();await f.transport.submit(candidate);const ordinary=f.api.runTransaction;let attempts=0;
 f.api.runTransaction=async(db,fn,options)=>{
  attempts++;if(attempts===1){
   // Exercise the real callback against a snapshot that loses a concurrent commit.
   await fn({get:async path=>({exists:()=>true,data:()=>structuredClone(f.docs.get(path))}),set:()=>{}});
   const other=makeFirestoreHallUpdate(f.docs.get(HALL_BOARD_PATH),{displayName:'Other',clearedBattles:50,bestDamage:100},'other');
   f.docs.set(HALL_BOARD_PATH,other.board);f.docs.set(HALL_CUT_PATH,other.cut);
   throw Object.assign(Error('stale Rules revision'),{code:'permission-denied'});
  }return ordinary(db,fn,options);
 };
 assert.equal((await f.transport.submit({...candidate,clearedBattles:50})).status,'REGISTERED');assert.equal(attempts,2);
 assert.equal(f.docs.get(HALL_BOARD_PATH).rows['other'].bestDamage,100);
});
test('Firestore permission failures on unchanged state are neither accepted nor repeatedly written',async()=>{
 const f=fixture();await f.transport.submit(candidate);let attempts=0,writes=0;
 f.api.runTransaction=async(_,fn)=>{attempts++;await fn({get:async path=>({exists:()=>true,data:()=>structuredClone(f.docs.get(path))}),set:()=>{writes++;}});throw Object.assign(Error('real denial'),{code:'permission-denied'});};
 await assert.rejects(f.transport.submit({...candidate,clearedBattles:50}),{code:'permission-denied'});
 assert.equal(attempts,2);assert.equal(writes,2);assert.equal(f.docs.get(HALL_BOARD_PATH).revision,1);
});
