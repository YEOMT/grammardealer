import {isRecordEligibleRun,rulesetForRun,validateBestAttackSnapshot,validateClearRecord} from './clearLeaderboard.js';
import {HALL_SCHEMA_VERSION,HALL_CURRENT_RULESET,validateHallCandidate,selectHallCandidate,hallRequestKey} from '../../firebase/functions/hallContract.js';
export {HALL_CURRENT_RULESET};
const copy=value=>structuredClone(value);
const key=(owner,ruleset)=>JSON.stringify([owner,ruleset]);
export const emptyHallState=()=>({schemaVersion:1,best:{},pending:{},statuses:{},excludedRunIds:[]});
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
const transient=new Set(['auth/network-request-failed','auth/too-many-requests','functions/unavailable','functions/deadline-exceeded','functions/internal','functions/unknown','functions/resource-exhausted','functions/cancelled','NETWORK','OFFLINE']);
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
  let candidate=alreadyExcluded?null:buildHallCandidate(run,profile,options);
  const completed=run.status==='CONTENT_COMPLETE'&&run.clearKind==='FINAL_CLEAR'&&run.progress?.contentBoundary==='FINAL50_CLEAR';
  if(!candidate&&!completed&&!exclude)return null;
  await this._update(s=>{
   if(exclude){s.excludedRunIds=[...new Set([...(s.excludedRunIds??[]),run.runId])];for(const [id,row]of Object.entries(s.pending))if(row.candidate.runId===run.runId)delete s.pending[id];for(const [id,row]of Object.entries(s.best))if(row.runId===run.runId){delete s.best[id];delete s.statuses[id];}}
   if(s.excludedRunIds?.includes(run.runId))candidate=null;
   return candidate?mergeHallCapture(s,candidate,profile.playerId,this.currentUid):s;
  },completed?{profile,completedRun:run}:undefined);
  this._notify();return candidate;
 }
 async getOwnBest({playerId,rulesetId=HALL_CURRENT_RULESET}={}){return copy((await this._read()).best[key(playerId,rulesetId)]??null);}
 async getStatus({playerId,rulesetId=HALL_CURRENT_RULESET}={}){const s=await this._read(),saved=s.statuses[key(playerId,rulesetId)];return {state:!this.configured?'UNCONFIGURED':rulesetId!==HALL_CURRENT_RULESET?'INELIGIBLE_RULESET':saved?.state??'NONE',persistent:this.persistent,uid:this.currentUid};}
 async listTop({rulesetId=HALL_CURRENT_RULESET}={}){
  if(!this.configured)throw Object.assign(Error('공용 랭킹 미연결'),{code:'UNCONFIGURED'});
  const uid=await this.transport.getUid();this.currentUid=uid;
  return {entries:await this.transport.listTop({rulesetId}),uid};
 }
 flush(){if(this._flush)return this._flush;this._flush=this._flushPending().finally(()=>{this._flush=null;});return this._flush;}
 async _flushPending(){
  if(!this.configured)return {status:'UNCONFIGURED'};
  if(Object.keys((await this._read()).pending).length===0)return {status:'EMPTY'};
  let uid;try{uid=await this.transport.getUid();this.currentUid=uid;}catch(error){this._notify();return {status:'PENDING',code:error.code??'AUTH'};}
  await this._update(s=>{const next=copy(s);for(const [id,entry]of Object.entries(next.pending))if(entry.uid===null){
   const boundKey=key(uid,key(entry.playerId,entry.candidate.rulesetId)),old=next.pending[boundKey],candidate=selectHallCandidate(old?.candidate,entry.candidate);
   next.pending[boundKey]={candidate,playerId:entry.playerId,uid,requestKey:hallRequestKey(candidate)};delete next.pending[id];
  }return next;});
  const pending=Object.entries((await this._read()).pending).filter(([,row])=>row.uid===uid);
  // Whole candidates are coalesced per UID+ruleset, including multiple local profiles.
  const groups=new Map();for(const [id,entry]of pending){const group=groups.get(entry.candidate.rulesetId)??{candidate:null,entries:[]};group.candidate=selectHallCandidate(group.candidate,entry.candidate);group.entries.push([id,entry]);groups.set(entry.candidate.rulesetId,group);}
  for(const group of groups.values()){
   let result,error;try{result=await this.transport.submit(group.candidate,{expectedUid:uid});if(!['REGISTERED','KEPT','OUTSIDE_TOP50'].includes(result?.status))throw Object.assign(Error('잘못된 랭킹 응답'),{code:'functions/internal'});}catch(e){error=e;}
   if(error?.code==='AUTH_CHANGED'){this._notify();return {status:'PENDING',code:error.code,retryable:false};}
   const terminal=error&&Boolean(error.code)&&!transient.has(error.code);if(error&&!terminal){this._notify();return {status:'PENDING',code:error.code??'NETWORK',retryable:true};}
   await this._update(s=>{const next=copy(s);for(const [id,sent]of group.entries){const current=next.pending[id];
    // A delayed acknowledgement cannot erase a newer victory or attack snapshot.
    if(!current||current.uid!==uid||current.requestKey!==sent.requestKey)continue;
    delete next.pending[id];next.statuses[key(sent.playerId,sent.candidate.rulesetId)]={state:terminal?'REJECTED':result.status,requestKey:sent.requestKey,...(terminal?{code:error.code}:{})};
   }return next;});this._notify();
   if(terminal)return {status:'REJECTED',code:error.code};
  }
  // Only a successful acknowledgement may drain a newer candidate. Errors return
  // above without a timer or automatic retry; a later user/lifecycle event retries.
  if(groups.size&&Object.values((await this._read()).pending).some(row=>row.uid===uid||row.uid===null))return this._flushPending();
  return {status:'COMPLETE'};
 }
}
