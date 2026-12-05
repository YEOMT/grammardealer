import {bindPreparedImage} from '../services/imagePreparation.js';
import {MONSTER_ASSETS,monsterAssetFor,sceneAssetUrl,prepareSceneImages,warnAsset} from '../services/sceneAssets.js';
const views=new WeakMap();
export const monsterViewFor=element=>views.get(element);

/** One fixed slot, a common transform for both original canvases, no game callbacks. */
export function attachMonster(element,enemy,name,prepared){
  let art=monsterAssetFor(enemy.enemyId,enemy.bossMechanic);if(!art)return()=>{};
  prepared??=prepareSceneImages(enemy.stageId,enemy.enemyId,'combat',enemy.bossMechanic);
  const doc=element.ownerDocument,slot=doc.createElement('div');slot.className='monster-slot';element.replaceWith(slot);slot.append(element);
  element.classList.add('has-monster-art');element.setAttribute('role','img');element.setAttribute('aria-label',name);
  const fallback=doc.createElement('span');fallback.className='monster-fallback';fallback.textContent=enemy.emoji||'✦';
  const motion=doc.createElement('div');motion.className='monster-art-motion';motion.dataset.motion=art.motion;motion.style.setProperty('--monster-scale',art.scale);
  element.replaceChildren(fallback,motion);fallback.hidden=true;
  let alive=true,epoch=0,timer=null,pose='idle',dead=enemy.hp===0,animation=null,fitted=false,revealed=false;const seen=new Set(),images=new Map(),unbind=[];
  const imageFor=kind=>images.get(sceneAssetUrl(art[kind]));
  const show=()=>{if(!alive)return;const idle=imageFor('idle'),posed=imageFor(pose),image=posed?.dataset.ready==='true'?posed:idle?.dataset.ready==='true'?idle:null;
    for(const img of images.values())img.style.visibility=fitted&&revealed&&img===image?'visible':'hidden';
    fallback.hidden=dead||!!image||idle?.dataset.failed!=='true';element.dataset.monsterPose=dead?'dead':pose;
    if(art.stateKey!==undefined)element.dataset.monsterCoreState=art.stateKey;};
  const setState=state=>{if(state&&art.states){art=monsterAssetFor(enemy.enemyId,state);show();}};
  prepared.gate.then(()=>{if(alive){revealed=true;show();}});
  const fit=()=>{
    if(!alive)return;const r=slot.getBoundingClientRect(),stage=slot.closest('.enemy-area');if(!stage||!r.width||!r.height)return;
    const [w,h,left,top,right,bottom]=art.bounds,unit=Math.min(r.width/w,r.height/h);
    const x=(r.width-w*unit)/2,y=r.height-h*unit,foot=y+bottom*unit;
    // Fit the original pair's alpha union, with one ground line for idle/hit.
    // Transparent canvas margins must not consume the newly available stage.
    const portrait=doc.documentElement.dataset.portrait==='true';
    // The landscape header pager uses ten more pixels. Preserve the original
    // alpha body by using the existing stage's safe margins, not a smaller sprite.
    const landscape=doc.documentElement.dataset.handheld==='true'&&!portrait;
    const verticalInset=landscape?3:8;
    const stageRect=portrait?r:stage.getBoundingClientRect(),ground=stageRect.bottom-(portrait?2:verticalInset);
    const shift=ground-r.top-foot,center=r.left+r.width/2;
    const l=stage.querySelector('.enemy-tactics').getBoundingClientRect(),rr=stage.querySelector('.enemy-info').getBoundingClientRect();
    const boss=enemy.kind==='REGIONAL_BOSS'||enemy.kind==='FINAL_BOSS';
    // Two normal-sized bodies is a target, constrained by this unchanged stage.
    const normalArt=MONSTER_ASSETS[enemy.enemyId==='boss.stage1'?'enemy.stage1.01':'enemy.stage2.01'];
    const baseNormal=(normalArt.bounds[5]-normalArt.bounds[3])*Math.min(r.width/normalArt.bounds[0],r.height/normalArt.bounds[1])*normalArt.scale;
    const normalBody=Math.max(baseNormal,Math.min(baseNormal*1.5,stageRect.height*.78));
    const body=(bottom-top)*unit;
    const desired=boss?normalBody*2/body:Math.max(art.scale,Math.min(art.scale*1.5,stageRect.height*.78/body));
    const scale=Math.max(0,Math.min(desired,
      (portrait?r.width/2-8:center-l.right-8)/(r.width/2-x-left*unit),
      (portrait?r.width/2-8:rr.left-center-8)/(x+right*unit-r.width/2),
      (ground-stageRect.top-verticalInset)/body));
    motion.style.transformOrigin=`50% ${foot}px`;
    motion.style.setProperty('--monster-foot-shift',`${shift}px`);
    motion.style.setProperty('--monster-scale',scale);
    // New original pairs sometimes have different canvas dimensions. Draw every pose on
    // one bottom-centered virtual canvas, never auto-crop/refit each alpha silhouette.
    if(art.sizes)for(const img of images.values()){
      const size=art.sizes[img.dataset.sourceFile];if(!size)continue;
      Object.assign(img.style,{left:`${x+(w-size[0])*unit/2}px`,top:`${y+(h-size[1])*unit}px`,right:'auto',bottom:'auto',width:`${size[0]*unit}px`,height:`${size[1]*unit}px`});
    }
    fitted=true;show();
    if(boss){motion.dataset.bodyTarget=String(normalBody*2);motion.dataset.bodyHeight=String((bottom-top)*unit*scale);motion.dataset.safetyCapped=String(scale<desired);}
  };
  const resize=new ResizeObserver(fit);resize.observe(slot);fit();
  for(const [kind,record] of Object.entries(prepared.assets)){if(kind==='background'||!record||images.has(record.url))continue;const img=doc.createElement('img');images.set(record.url,img);img.alt='';img.draggable=false;img.className='monster-image';img.dataset.sourceFile=record.url.split('/').at(-1);img.style.objectPosition=art.anchor;img.style.visibility='hidden';img.decoding='async';motion.append(img);
    unbind.push(bindPreparedImage(img,record,ok=>{if(!alive)return;if(ok)img.dataset.ready='true';else{img.dataset.failed='true';warnAsset(img.src);}fit();show();}));}
  const reset=(killed,state)=>{epoch++;clearTimeout(timer);animation?.cancel();animation=null;dead=!!killed;setState(state);pose=dead?'hit':'idle';motion.style.opacity=dead?'0':'1';show();};
  const canvasRect=()=>art.sizes?motion.getBoundingClientRect():imageFor('idle').getBoundingClientRect();
  const view={impactPoint(){
      if(!art.impactAnchor){const b=this.visibleRect();return {x:b.left+b.width/2,y:b.top+b.height/2};}
      const r=canvasRect(),[w,h]=art.bounds,u=Math.min(r.width/w,r.height/h);
      return {x:r.left+(r.width-w*u)/2+art.impactAnchor[0]*w*u,y:r.bottom-h*u+art.impactAnchor[1]*h*u};
    },visibleRect(){
      const r=canvasRect(),[w,h,left,top,right,bottom]=art.bounds,unit=Math.min(r.width/w,r.height/h);
      const x=r.left+(r.width-w*unit)/2,y=r.bottom-h*unit;
      return {left:x+left*unit,top:y+top*unit,width:(right-left)*unit,height:(bottom-top)*unit};
    },begin(options={}){reset(false);element.dataset.staticMotion=String(!!(options.effectsOff||options.reducedMotion));},
    impact({attackId,actualHpLoss,killed,bossStateAfter,phaseBreak=false,staticMotion=false}){
      if(!alive||seen.has(attackId)||actualHpLoss<=0)return;seen.add(attackId);const token=++epoch;clearTimeout(timer);animation?.cancel();dead=killed;pose='hit';show();
      if(killed){motion.style.opacity='0';animation=motion.animate([{opacity:1},{opacity:0}],{duration:staticMotion?100:360});}
      else if(!staticMotion)animation=motion.animate([{translate:'0 0',filter:'brightness(1.25)'},{translate:'3px 0'},{translate:'0 0',filter:'brightness(1)'}],{duration:200});
      timer=setTimeout(()=>{if(alive&&token===epoch){setState(bossStateAfter);pose='idle';show();}},phaseBreak?300:220);
    },sync(state,killed){reset(killed,state);},reset,cleanup(){alive=false;epoch++;clearTimeout(timer);animation?.cancel();resize.disconnect();unbind.forEach(stop=>stop());views.delete(element);}};
  views.set(element,view);reset(dead);return view.cleanup;
}
