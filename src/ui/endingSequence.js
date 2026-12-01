import {ENDING_PRESENTATION} from './endingConfig.js';

/** A cancellable display clock. It cannot dispatch gameplay or persistence commands. */
export function createEndingSequence({onStage=()=>{},onComplete=()=>{},durations=ENDING_PRESENTATION.durations,schedule=setTimeout,cancel=clearTimeout,now=()=>performance.now()}={}){
  const stages=['fade','message','credits'];
  let index=0,timer=null,startedAt=0,remaining=0,paused=false,closed=false;
  const clear=()=>{if(timer!==null){cancel(timer);timer=null;}};
  const complete=()=>{if(closed)return;closed=true;clear();onComplete();};
  const arm=()=>{startedAt=now();timer=schedule(()=>{timer=null;if(closed||paused)return;if(++index===stages.length)complete();else enter();},remaining);};
  const enter=()=>{remaining=Math.max(0,Number(durations[stages[index]])||0);onStage(stages[index]);if(!closed&&!paused)arm();};
  enter();
  return {
    skip:complete,
    pause(){if(closed||paused)return;paused=true;remaining=Math.max(0,remaining-(now()-startedAt));clear();},
    resume(){if(closed||!paused)return;paused=false;arm();},
    dispose(){if(closed)return;closed=true;clear();},
  };
}
