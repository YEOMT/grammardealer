import {validateHallCandidate,reduceHallTop,hallSubmissionResult,hallRulesetPath} from './hallContract.js';
const failure=(code,message)=>Object.assign(Error(message),{code});
/** Auth/context boundary, injectable database for deterministic retry/concurrency checks. */
export function createHallSubmissionHandler({getReference,now=Date.now}){
 return async request=>{
  if(!request.auth?.uid)throw failure('unauthenticated','익명 인증이 필요합니다.');
  const candidate=request.data;try{validateHallCandidate(candidate,{currentOnly:true});}catch(error){throw failure('invalid-argument',error.message);}
  const uid=request.auth.uid,receivedAt=now();
  const result=await getReference(`hallOfFame/v1/${hallRulesetPath(candidate.rulesetId)}`).transaction(current=>reduceHallTop(current,candidate,uid,receivedAt));
  if(!result.committed)throw failure('unavailable','등록을 완료하지 못했습니다. 다시 시도해 주세요.');
  return hallSubmissionResult(result.snapshot.val(),candidate,uid);
 };
}
