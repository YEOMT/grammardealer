import test from 'node:test';
import assert from 'node:assert/strict';
import {installViewport} from '../src/ui/visualViewport.js';
import {handheldLayout,portableInput,portraitLayout} from '../src/ui/deviceLayout.js';
import {handPageForLayout} from '../src/ui/viewport.js';
import {installOrientationGate} from '../src/ui/orientation.js';

function viewportFixture(){
 const win=new EventTarget(),doc=new EventTarget(),coarse=new EventTarget(),orientation=new EventTarget(),frames=new Map();let id=0;
 coarse.matches=true;orientation.type='portrait-primary';
 Object.assign(win,{innerWidth:390,innerHeight:844,navigator:{maxTouchPoints:5,userAgent:'iPhone'},screen:{orientation},matchMedia:()=>coarse,requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id)});
 doc.documentElement={style:{setProperty(){}},dataset:{}};
 return {win,doc,coarse,orientation,flush(){const pending=[...frames.values()];frames.clear();for(const fn of pending)fn();},pending:()=>frames.size};
}

test('handheld view accepts target phones in both orientations, excluding narrow desktops and wide tablets',()=>{
 for(const [width,height] of [[667,375],[844,390],[932,430]])for(const dimensions of [{width,height},{width:height,height:width}]){
  assert.equal(handheldLayout({...dimensions,touchPoints:5,coarse:true}),true);
  assert.equal(handheldLayout({...dimensions,touchPoints:0,coarse:true,mobile:true}),false);
  assert.equal(handheldLayout({...dimensions,touchPoints:5,coarse:false,mobile:false}),false);
 }
 for(const [width,height] of [[1024,768],[1180,820],[1366,768],[1920,1080]])assert.equal(handheldLayout({width,height,touchPoints:5,coarse:true,mobile:true}),false);
 assert.equal(handheldLayout({width:844,height:390,touchPoints:5,coarse:false,mobile:true}),true);
});

test('phone classification recovers when desktop minimum width inflates mobile innerWidth',()=>{
 const f=viewportFixture();f.win.innerWidth=1160;f.win.innerHeight=652;
 Object.assign(f.doc.documentElement,{clientWidth:667,clientHeight:375});
 const cleanup=installViewport(f.win,f.doc);
 try{assert.equal(f.doc.documentElement.dataset.handheld,'true');f.flush();}finally{cleanup();}
});

test('touch layout uses available width instead of the 1000px phone or height cliff',()=>{
 for(const width of [667,820,999,1000,1001,1008,1023])for(const height of [295,432,639,640,768,1024]){
  assert.equal(handheldLayout({width,height,touchPoints:5,coarse:true}),true);
 }
 for(const width of [1024,1194])for(const height of [510,600,639,640,678,834]){
  assert.equal(handheldLayout({width,height,touchPoints:5,coarse:true}),false);
 }
 const hybrid={navigator:{maxTouchPoints:5,userAgent:'Desktop'},matchMedia:query=>({matches:query==='(any-pointer: coarse)'})};
 assert.equal(portableInput(hybrid),true,'connecting a mouse must not remove touch target sizing');
 assert.equal(portableInput({...hybrid,navigator:{maxTouchPoints:0,userAgent:'Desktop'}}),false);
});

test('hand page capacity changes retain a physical card while height-only updates and deliberate paging remain stable',()=>{
 const cardIds=Array.from({length:14},(_,i)=>'card.'+i);
 const memory={page:1,size:10,anchorId:'card.10'};
 const portrait=handPageForLayout({cardIds,memory,width:310,cardWidth:88,mobile:true});
 assert.equal(portrait.size,3);assert.ok(portrait.start<=10&&portrait.end>10);
 assert.deepEqual(memory,{page:1,size:10,anchorId:'card.10'},'query must not mutate view or game memory');
 const stable={page:portrait.page,size:portrait.size,anchorId:cardIds[portrait.start]};
 assert.deepEqual(handPageForLayout({cardIds,memory:stable,width:310,cardWidth:88,mobile:true}),portrait);
 const wide=handPageForLayout({cardIds,memory:stable,width:900,cardWidth:88,mobile:false});
 assert.ok(wide.start<=9&&wide.end>9);
 const next=handPageForLayout({cardIds,memory:{...stable,page:0},preserveAnchor:false,width:900,cardWidth:88,mobile:false});
 assert.equal(next.page,0);
 const missing=handPageForLayout({cardIds:cardIds.slice(0,5),memory,width:310,cardWidth:88,mobile:true});
 assert.equal(missing.page,1);assert.equal(missing.end,5);
});

test('view classification cancels an in-flight drag before layout change and publishes one deferred viewport event',()=>{
 const f=viewportFixture(),events=[];
 f.doc.addEventListener('atlas:cancel-drag',()=>events.push(['cancel',f.doc.documentElement.dataset.handheld]));
 f.doc.addEventListener('atlas:viewport',()=>events.push(['viewport',f.doc.documentElement.dataset.handheld]));
 const cleanup=installViewport(f.win,f.doc);
 try{
  assert.equal(f.doc.documentElement.dataset.handheld,'true');assert.deepEqual(events,[['viewport','true']]);
  f.flush();assert.deepEqual(events,[['viewport','true']]);
  f.win.dispatchEvent(new Event('resize'));f.flush();assert.deepEqual(events,[['viewport','true']]);
  f.win.innerWidth=1024;f.win.innerHeight=768;f.win.dispatchEvent(new Event('resize'));f.flush();
  assert.equal(f.doc.documentElement.dataset.handheld,'false');assert.deepEqual(events.at(-2),['cancel','true']);
  f.flush();assert.deepEqual(events.at(-1),['viewport','false']);
 }finally{cleanup();}
 f.win.innerWidth=844;f.win.innerHeight=390;f.win.dispatchEvent(new Event('resize'));f.coarse.dispatchEvent(new Event('change'));
 assert.equal(f.doc.documentElement.dataset.handheld,'false');assert.equal(f.pending(),0);
});

// v0.18.2 replaces the compulsory landscape gate with playable portrait.
test('portrait never installs an input-blocking rotation dialog or automatic request',()=>{
 const f=viewportFixture();let created=0,requests=0,delivered=0;
 f.doc.createElement=()=>{created++;throw Error('portrait must not block input');};
 f.doc.documentElement.requestFullscreen=()=>{requests++;};
 const cleanup=installOrientationGate(f.win,f.doc);
 f.doc.addEventListener('pointerup',()=>delivered++);
 for(const type of ['resize','orientationchange'])f.win.dispatchEvent(new Event(type));
 const event=new Event('pointerup',{cancelable:true});f.doc.dispatchEvent(event);f.flush();cleanup();cleanup();
 assert.equal(created,0);assert.equal(requests,0);assert.equal(delivered,1);assert.equal(event.defaultPrevented,false);
});
test('portrait follows available window dimensions, including tablet split views and keyboard retention',()=>{
 for(const [width,height] of [[320,480],[360,600],[390,690],[430,760],[768,1024],[1024,1366]])assert.equal(portraitLayout({width,height}),true);
 for(const [width,height] of [[844,390],[1024,768],[1920,1080]])assert.equal(portraitLayout({width,height}),false);
 const f=viewportFixture();const cleanup=installViewport(f.win,f.doc);
 assert.equal(f.doc.documentElement.dataset.portrait,'true');
 f.doc.activeElement={matches:()=>true};f.win.innerHeight=270;f.win.dispatchEvent(new Event('resize'));f.flush();assert.equal(f.doc.documentElement.dataset.portrait,'true');
 f.doc.activeElement=null;f.win.innerWidth=844;f.win.innerHeight=390;f.win.dispatchEvent(new Event('resize'));f.flush();assert.equal(f.doc.documentElement.dataset.portrait,'false');cleanup();
});
