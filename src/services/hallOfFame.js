import {isRecordEligibleRun,rulesetForRun,validateBestAttackSnapshot,validateClearRecord} from './clearLeaderboard.js';
import {HALL_SCHEMA_VERSION,HALL_CURRENT_RULESET,validateHallCandidate,selectHallCandidate,hallRequestKey} from '../../shared/hallLocalContract.js';
import {compareFirestoreHallScores,qualifiesFirestoreHallCut} from '../../shared/firestoreHallContract.js';
export {HALL_CURRENT_RULESET};
const copy=value=>structuredClone(value);
const key=(owner,ruleset)=>JSON.stringify([owner,ruleset]);
export const emptyHallState=()=>({schemaVersion:1,best:{},pending:{},statuses:{},excludedRunIds:[]});
export const HALL_SUBMISSION_POLICY='firestore-ended-best.v1';
export const isEndedHallRun=run=>run?.status==='DEFEAT'||run?.status==='CONTENT_COMPLETE';
export const shouldCaptureHallResult=(before,after,{restored=false}={})=>isEndedHallRun(after)&&(restored||before?.runId!==after.runId||before?.status!==after.status);
const publicCandidate=record=>({displayName:record.displayName,clearedBattles:record.clearedBattles,bestDamage:record.bestDamage});
const chooseEnded=(old,candidate)=>!old||compareFirestoreHallScores(candidate,old)<0?copy(candidate):copy(old);
const pendingKeyFor=(uid,owner)=>key(HALL_SUBMISSION_POLICY,key(uid??'UNBOUND',owner));
const sendable=entry=>entry?.policy===HALL_SUBMISSION_POLICY&&entry.endedRunId===entry.candidate?.runId&&['DEFEAT','CONTENT_COMPLETE'].includes(entry.endedStatus);
export function hallEligible(run,{debug=false}={}){return !debug&&isRecordEligibleRun(run)&&!run.config?.debug&&!run.config?.test&&!run.debug;}
export function buildHallCandidate(run,profile,options={}){
 if(!hallEligible(run,options)||!profile?.playerId)return null;
 if(!Array.isArray(run.settlementIds))return null;
 const victories=new Set();
 for(let n=1;n<=50;n++)if(run.settlementIds.includes(`${run.runId}:${n}:VICTORY`))victories.add(n);
 // Only contiguous committed victories count; entering or losing battle N never counts N.
 for(let n=1;n<=victories.size;n++)if(!victories.has(n))throw Error('승리 정산 근거가 연속되지 않습니다.');
 const clearedBattles=victories.size;
 if(clearedBattles===50){
  if(run.status!=='CONTENT_COMPLETE'||run.clearKind!=='FINAL_CLEAR'||run.progress?.contentBoundary!=='FINAL50_CLEAR')throw Error('최종 클리어 정산이 완료되지 않았습니다.');
  validateClearRecord(run.finale?.clearRecord);
 }
 const best=run.finale?.bestAttackSnapshot??null,rulesetId=rulesetForRun(run);
 if(best){validateBestAttackSnapshot(best);if(best.qaFixture||best.runId!==run.runId||best.rulesetId!==rulesetId||best.campaignVersion!==run.version)throw Error('다른 원정의 최고 공격입니다.');}
 const candidate={schemaVersion:HALL_SCHEMA_VERSION,displayName:String(profile.displayName??'').trim().slice(0,30),runId:run.runId,rulesetId,clearedBattles,bestDamage:best?.finalPower??0,bestSentence:best?.sentenceText??null,bestAttackId:best?.attackId??null,bestAttackBattle:best?.battleNumber??null};
 validateHallCandidate(candidate);return candidate;
}
export function mergeHallCapture(state,candidate,playerId,uid=null){
 const next=copy(state??emptyHallState()),owner=key(playerId,candidate.rulesetId);
 next.best[owner]=selectHallCandidate(next.best[owner],candidate);
 if(candidate.rulesetId!==HALL_CURRENT_RULESET)return next;
 // Unauthenticated candidates persist before any network attempt. Binding happens once.
 const pendingKey=key(uid??'UNBOUND',owner),old=next.pending[pendingKey];
 const selected=selectHallCandidate(old?.candidate,next.best[owner]);
 const status=next.statuses[owner];
 if(!old&&status?.requestKey===hallRequestKey(selected)&&['REGISTERED','KEPT','OUTSIDE_TOP50','REJECTED'].includes(status.state))return next;
 if(Object.values(next.pending).some(row=>row.playerId===playerId&&row.requestKey===hallRequestKey(selected)))return next;
 next.pending[pendingKey]={candidate:selected,playerId,uid,requestKey:hallRequestKey(selected)};
 next.statuses[owner]={state:'PENDING',requestKey:hallRequestKey(selected)};return next;
}
function mergeEndedCapture(state,candidate,playerId,uid,endedStatus){
 const next=copy(state??emptyHallState()),owner=key(playerId,candidate.rulesetId),old=next.best[owner];
 // Existing incomplete/tied local records are preserved. Only a strict personal improvement
 // at an actual run end can create a Firestore candidate; a name change is not an improvement.
 if(old&&compareFirestoreHallScores(candidate,old)>=0)return next;
 next.best[owner]=copy(candidate);
 if(candidate.rulesetId!==HALL_CURRENT_RULESET)return next;
 const requestKey=hallRequestKey(candidate);
 next.pending[pendingKeyFor(uid,owner)]={candidate:copy(candidate),playerId,uid,requestKey,policy:HALL_SUBMISSION_POLICY,endedRunId:candidate.runId,endedStatus};
 next.statuses[owner]={state:'PENDING',requestKey,policy:HALL_SUBMISSION_POLICY};return next;
}
const terminalCodes=new Set(['functions/invalid-argument','hall/invalid-argument','invalid-argument','firestore/invalid-argument']);
export class HallOfFameService{
 constructor({store,transport}={}){this.store=store;this.transport=transport;this.configured=Boolean(transport?.configured);this.currentUid=null;this._flush=null;this.listeners=new Set();this.memory=emptyHallState();}
 get persistent(){return Boolean(this.store?.available);}
 async _read(){return this.persistent?await this.store.getHallState():copy(this.memory);}
 async _update(reducer,archive){if(this.persistent)return this.store.updateHallState(reducer,archive);this.memory=reducer(copy(this.memory));return copy(this.memory);}
 subscribe(fn){this.listeners.add(fn);return()=>this.listeners.delete(fn);}
 _notify(){for(const fn of this.listeners){try{fn();}catch{}}}
 async capture(run,profile,options={}){
  const exclude=options.debug||run.config?.debug||run.config?.qaFixture||run.config?.practice||run.config?.sandbox||run.config?.test||run.qaFixture||run.debug;
  const alreadyExcluded=(await this._read()).excludedRunIds?.includes(run.runId);
  let candidate=alreadyExcluded||!isEndedHallRun(run)?null:buildHallCandidate(run,profile,options);
  const completed=run.status==='CONTENT_COMPLETE'&&run.clearKind==='FINAL_CLEAR'&&run.progress?.contentBoundary==='FINAL50_CLEAR';
  if(!candidate&&!completed&&!exclude)return null;
  await this._update(s=>{
   if(exclude){s.excludedRunIds=[...new Set([...(s.excludedRunIds??[]),run.runId])];for(const [id,row]of Object.entries(s.pending))if(row.candidate.runId===run.runId)delete s.pending[id];for(const [id,row]of Object.entries(s.best))if(row.runId===run.runId){delete s.best[id];delete s.statuses[id];}}
   if(s.excludedRunIds?.includes(run.runId))candidate=null;
   return candidate?mergeEndedCapture(s,candidate,profile.playerId,this.currentUid,run.status):s;
  },completed?{profile,completedRun:run}:undefined);
  this._notify();return candidate;
 }
 async getOwnBest({playerId,rulesetId=HALL_CURRENT_RULESET}={}){return copy((await this._read()).best[key(playerId,rulesetId)]??null);}
 async getStatus({playerId,rulesetId=HALL_CURRENT_RULESET}={}){const s=await this._read(),saved=s.statuses[key(playerId,rulesetId)];return {state:!this.configured?'UNCONFIGURED':rulesetId!==HALL_CURRENT_RULESET?'INELIGIBLE_RULESET':saved&&saved.policy!==HALL_SUBMISSION_POLICY?'LOCAL_ONLY':saved?.state??'NONE',persistent:this.persistent,uid:this.currentUid};}
 async listTop({rulesetId=HALL_CURRENT_RULESET,shouldContinue=()=>true}={}){
  if(!this.configured)throw Object.assign(Error('공용 랭킹 미연결'),{code:'UNCONFIGURED'});
  if(!shouldContinue())throw Object.assign(Error('랭킹 조회를 중단했습니다.'),{code:'cancelled'});
  const uid=await this.transport.getUid({shouldContinue});this.currentUid=uid;
  if(!shouldContinue())throw Object.assign(Error('랭킹 조회를 중단했습니다.'),{code:'cancelled'});
  return {entries:await this.transport.listTop({rulesetId,shouldContinue}),uid};
 }
 flush({shouldContinue=()=>true}={}){if(this._flush)return this._flush;this._flush=this._flushPending(shouldContinue).finally(()=>{this._flush=null;});return this._flush;}
 async _flushPending(shouldContinue){
  if(!this.configured)return {status:'UNCONFIGURED'};
  if(!shouldContinue())return {status:'PENDING',code:'cancelled'};
  if(!Object.values((await this._read()).pending).some(sendable))return {status:'EMPTY'};
  if(!shouldContinue())return {status:'PENDING',code:'cancelled'};
  let uid;try{uid=await this.transport.getUid({shouldContinue});this.currentUid=uid;}catch(error){this._notify();return {status:'PENDING',code:error.code??'AUTH'};}
  if(!shouldContinue())return {status:'PENDING',code:'cancelled'};
  await this._update(s=>{const next=copy(s);for(const [id,entry]of Object.entries(next.pending))if(sendable(entry)&&entry.uid===null){
   const boundKey=pendingKeyFor(uid,key(entry.playerId,entry.candidate.rulesetId)),old=next.pending[boundKey],candidate=chooseEnded(old?.candidate,entry.candidate);
   const chosen=old&&candidate.runId===old.candidate.runId?old:entry;
   next.pending[boundKey]={...chosen,candidate,uid,requestKey:hallRequestKey(candidate)};delete next.pending[id];
  }return next;});
  const pending=Object.entries((await this._read()).pending).filter(([,row])=>sendable(row)&&row.uid===uid);
  // Whole candidates are coalesced per UID+ruleset, including multiple local profiles.
  const groups=new Map();for(const [id,entry]of pending){const group=groups.get(entry.candidate.rulesetId)??{candidate:null,entries:[]};group.candidate=chooseEnded(group.candidate,entry.candidate);group.entries.push([id,entry]);groups.set(entry.candidate.rulesetId,group);}
  for(const group of groups.values()){
   if(!shouldContinue())return {status:'PENDING',code:'cancelled'};
   let result,error;try{
    const cut=await this.transport.readCut({shouldContinue});
    if(!shouldContinue())return {status:'PENDING',code:'cancelled'};
    result=qualifiesFirestoreHallCut(publicCandidate(group.candidate),cut)?await this.transport.submit(group.candidate,{expectedUid:uid,shouldContinue}):{status:'OUTSIDE_TOP50'};
    if(!['REGISTERED','KEPT','OUTSIDE_TOP50'].includes(result?.status))throw Object.assign(Error('잘못된 랭킹 응답'),{code:'invalid-response'});
   }catch(e){error=e;}
   if(error?.code==='AUTH_CHANGED'){this._notify();return {status:'PENDING',code:error.code,retryable:false};}
   const terminal=error&&terminalCodes.has(error.code);if(error&&!terminal){this._notify();return {status:'PENDING',code:error.code??'NETWORK',retryable:true};}
   await this._update(s=>{const next=copy(s);for(const [id,sent]of group.entries){const current=next.pending[id];
    // A delayed acknowledgement cannot erase a newer victory or attack snapshot.
    if(!current||current.uid!==uid||current.requestKey!==sent.requestKey)continue;
    delete next.pending[id];next.statuses[key(sent.playerId,sent.candidate.rulesetId)]={state:terminal?'REJECTED':result.status,requestKey:sent.requestKey,policy:HALL_SUBMISSION_POLICY,...(terminal?{code:error.code}:{})};
   }return next;});this._notify();
   if(terminal)return {status:'REJECTED',code:error.code};
  }
  // Only a successful acknowledgement may drain a newer candidate. Errors return
  // above without a timer or automatic retry; a later user/lifecycle event retries.
  if(shouldContinue()&&groups.size&&Object.values((await this._read()).pending).some(row=>sendable(row)&&(row.uid===uid||row.uid===null)))return this._flushPending(shouldContinue);
  return {status:'COMPLETE'};
 }
}
