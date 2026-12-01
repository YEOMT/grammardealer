import {el,button,modal} from './dom.js';
import {PLAY_FEEDBACK_RULESET} from '../data/playFeedbackPolicy.js';
import './hallOfFame.css';

const labels={UNCONFIGURED:'공용 명예의 전당 미연결',INELIGIBLE_RULESET:'이 규칙의 공용 랭킹은 지원하지 않습니다.',LOCAL_ONLY:'이전 기록 · 기기에 보관',PENDING:'온라인 전송 대기',REGISTERED:'등록 완료',OUTSIDE_TOP50:'이번 기록은 등록 기준 밖',KEPT:'기존 등록 기록 유지',REJECTED:'기록을 등록하지 못했습니다'};
export function hallRegistrationLabel(status){return labels[typeof status==='string'?status:status?.state]||'';}
export const hallStatusText=hallRegistrationLabel;
function progress(record){return `${record.clearedBattles}/50${record.clearedBattles===50?' CLEAR':''}`;}
function entryRow(record,rank,own){
  return el('div',{class:`hall-entry${own?' hall-own':''}`,dataset:{uid:record.uid},...(own?{'aria-label':'내 기록'}:{})},
    el('div',{class:'hall-row'},el('span',{text:rank}),el('strong',{class:'hall-name',text:record.displayName}),el('span',{text:progress(record)}),el('strong',{class:'hall-damage',text:record.bestDamage.toLocaleString()})));
}
function ownRecord(record){
  return record&&el('section',{class:'hall-local-best'},el('h3',{text:'이 기기의 개인 최고 원정'}),el('p',{text:`${progress(record)} · 최고 데미지 ${record.bestDamage.toLocaleString()}`}),el('p',{class:'hall-sentence',text:record.bestSentence||'아직 확정된 공격 문장이 없습니다.'}));
}
/** One public read per lobby opening. Retry updates only local submission status. */
export function openHallOfFame(service,{profile,rulesetId=PLAY_FEEDBACK_RULESET,onLocalLeaderboard,onRetrySubmission,shouldContinue=()=>true}={}){
  let disposed=false,generation=0;
  const content=el('section',{class:'hall-of-fame','aria-live':'polite'}),view=modal('명예의 전당',content,{wide:true,onClose:()=>{disposed=true;generation++;}});
  view.dialog.classList.add('hall-dialog');
  const current=id=>!disposed&&id===generation&&view.dialog.isConnected&&view.dialog.open;
  const footer=()=>el('div',{class:'hall-actions'},onLocalLeaderboard&&button('기기 내 클리어 기록',()=>{view.close();onLocalLeaderboard();},'quiet'));
  async function load(){
    const id=++generation;content.replaceChildren(el('p',{role:'status',text:'명예의 전당을 읽는 중입니다.'}));
    let own=null,status;
    try{
      [status,own]=await Promise.all([service.getStatus({playerId:profile?.playerId,rulesetId}),profile?.playerId?service.getOwnBest({playerId:profile.playerId,rulesetId}):null]);
      if(!current(id))return;
      const memoryNotice=status.persistent===false?el('p',{class:'helper',text:'기기 저장을 사용할 수 없어 기록은 이번 세션에만 남습니다.'}):null;
      if(['UNCONFIGURED','INELIGIBLE_RULESET'].includes(status.state)){
        content.replaceChildren(...[el('p',{class:'hall-connection',text:hallRegistrationLabel(status)}),el('p',{class:'helper',text:status.state==='UNCONFIGURED'?'이 환경에는 공용 랭킹 서버가 연결되어 있지 않습니다. 보존한 로컬 기록은 계속 확인할 수 있습니다.':'다른 전투·점수 규칙의 기록과 합산하지 않습니다. 기기 내 클리어 기록에서 당시 결과를 확인할 수 있습니다.'}),memoryNotice,ownRecord(own),footer()].filter(Boolean));return;
      }
      if(navigator.onLine===false){content.replaceChildren(...[el('p',{class:'hall-connection',text:status.state==='PENDING'?'오프라인 · 온라인 전송 대기':'오프라인 · 명예의 전당을 불러올 수 없습니다.'}),memoryNotice,ownRecord(own),footer()].filter(Boolean));return;}
      const canRead=()=>current(id)&&shouldContinue();if(!canRead())return;
      const {entries,uid}=await service.listTop({rulesetId,shouldContinue:canRead});if(!canRead())return;
      const ownIndex=uid?entries.findIndex(row=>row.uid===uid):-1;
      const ranking=el('div',{class:'hall-list'},el('div',{class:'hall-columns','aria-hidden':'true'},['순위','닉네임','진행도','최고 데미지'].map(text=>el('span',{text}))),entries.map((record,index)=>entryRow(record,index+1,record.uid===uid)));
      content.replaceChildren(...[
        el('p',{class:'helper',text:'클리어 전투 수 우선 · 완주 기록은 최고 단일 공격 데미지 순'}),
        el('p',{class:'hall-connection',text:hallRegistrationLabel(status)}),
        memoryNotice,
        ownIndex>=0&&el('p',{class:'hall-own-position',text:`내 기록 · ${ownIndex+1}위`}),
        ownIndex<0&&own&&['REGISTERED','KEPT','OUTSIDE_TOP50'].includes(status.state)&&el('p',{class:'hall-own-position',text:'50위 밖 · 기기에 개인 최고 기록을 보관하고 있습니다.'}),
        entries.length?ranking:el('p',{text:'아직 등록된 기록이 없습니다.'}),
        ownIndex<0&&ownRecord(own),
        status.state==='PENDING'&&onRetrySubmission&&button('전송 다시 시도',async event=>{const target=event.currentTarget;target.disabled=true;try{if(!canRead())return;await onRetrySubmission();const next=await service.getStatus({playerId:profile?.playerId,rulesetId});if(canRead())content.querySelector('.hall-connection').textContent=hallRegistrationLabel(next);}catch{if(canRead())content.querySelector('.hall-connection').textContent='온라인 전송 대기 · 나중에 다시 시도해 주세요.';}},'secondary'),
        footer(),el('small',{class:'helper',text:'기기·브라우저의 익명 인증을 기준으로 구분합니다. 공용 기록은 모든 플레이를 서버에서 재검증한 결과는 아닙니다.'}),
      ].filter(Boolean));
    }catch(error){
      if(!current(id))return;
      const offline=navigator.onLine===false||error?.code==='OFFLINE';
      content.replaceChildren(...[el('p',{role:'alert',class:'hall-connection',text:offline?'오프라인 · 명예의 전당을 불러오지 못했습니다':'랭킹을 불러오지 못했습니다'}),ownRecord(own),footer()].filter(Boolean));
    }
  }
  void load();return view;
}
