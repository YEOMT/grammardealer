import {el,button} from './dom.js';
import {ENDING_PRESENTATION} from './endingConfig.js';
import {createEndingSequence} from './endingSequence.js';
import './ending.css';

/** Caller has already durably archived FINAL50_CLEAR. Replay is display-only. */
export function renderEnding(root,{onDone,creatorName=ENDING_PRESENTATION.creatorName,durations=ENDING_PRESENTATION.durations,effectsOff=false}={}){
  document.dispatchEvent(new Event('atlas:cancel-drag'));
  const content=el('div',{class:'ending-content','aria-live':'polite'});
  const dialog=el('dialog',{class:`ending-overlay${effectsOff?' ending-still':''}`,'aria-label':'원정 엔딩'},content);
  let sequence,disposed=false;
  const previousFocus=document.activeElement;
  const cleanup=()=>{
    if(disposed)return;disposed=true;sequence?.dispose();
    document.removeEventListener('visibilitychange',visibility);
    dialog.remove();if(previousFocus?.isConnected)previousFocus.focus();
  };
  const finish=()=>{if(disposed)return;cleanup();onDone?.();};
  const visibility=()=>document.hidden?sequence?.pause():sequence?.resume();
  const skip=button('건너뛰기',()=>sequence?.skip(),'secondary ending-skip',{id:'skip-ending'});
  dialog.append(skip);dialog.addEventListener('cancel',event=>{event.preventDefault();sequence?.skip();});
  dialog.addEventListener('close',()=>sequence?.skip());
  root.append(dialog);dialog.showModal();skip.focus();
  sequence=createEndingSequence({durations,onComplete:finish,onStage:stage=>{
    dialog.dataset.stage=stage;
    if(stage==='message')content.replaceChildren(el('p',{class:'ending-message'},ENDING_PRESENTATION.messageLines.map(line=>el('span',{text:line}))));
    else if(stage==='credits')content.replaceChildren(...[el('h1',{text:ENDING_PRESENTATION.title}),creatorName.trim()?el('p',{class:'ending-credit',text:`기획 · 제작 ${creatorName.trim()}`}):null,el('p',{class:'ending-thanks',text:ENDING_PRESENTATION.thanks})].filter(Boolean));
  }});
  document.addEventListener('visibilitychange',visibility);visibility();
  return cleanup;
}
