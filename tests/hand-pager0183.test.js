import test from 'node:test';
import assert from 'node:assert/strict';
import {handPageWindow,handPageForLayout,portraitHandCapacity,landscapeHandCapacity} from '../src/ui/viewport.js';
test('pager rejects nonfinite hidden-card measurements, page and capacity',()=>{
 for(const value of [NaN,Infinity,-Infinity,-1]){
  const view=handPageWindow({count:14,width:value,cardWidth:value,page:value,pageSize:value,gap:value});
  assert.ok(Object.values(view).every(Number.isFinite));assert.ok(view.size>=1);assert.ok(view.page>=0&&view.page<view.pages);assert.ok(view.end<=14);
 }
 assert.deepEqual(handPageWindow({count:0,width:0,cardWidth:NaN,page:NaN}),{size:1,pages:1,page:0,start:0,end:0});
});
test('six hand cards use their own measured width and preserve an anchor when shrinking to five',()=>{
 assert.equal(portraitHandCapacity(380,4,50),6);assert.equal(portraitHandCapacity(380,4,67),5);assert.equal(portraitHandCapacity(310,4,50),5);
 const cardIds=Array.from({length:14},(_,i)=>`card.${i}`),memory={page:1,size:6,anchorId:'card.6'};
 const six=handPageForLayout({cardIds,memory,width:380,cardWidth:60,gap:4,pageSize:6,mobile:true});
 assert.equal(six.size,6);assert.equal(six.start,6);
 const five=handPageForLayout({cardIds,memory,width:310,cardWidth:58.8,gap:4,pageSize:5,mobile:true});
 assert.equal(five.size,5);assert.ok(five.start<=6&&five.end>6);
 const recovered=handPageForLayout({cardIds,memory:{page:NaN,size:NaN,anchorId:'card.6'},width:380,cardWidth:60,gap:4,pageSize:6,mobile:true});
 assert.equal(recovered.start,6);assert.equal(recovered.page,1);
});
test('landscape capacity uses actual word width and desktop may show fourteen physical cards',()=>{
 assert.equal(landscapeHandCapacity(732,4,58),10);
 assert.equal(landscapeHandCapacity(555,4,60),8);
 assert.equal(landscapeHandCapacity(732,4,80),8);
 assert.equal(handPageWindow({count:14,width:1680,cardWidth:112,gap:8,pageSize:14}).size,14);
 const ids=Array.from({length:14},(_,i)=>`physical.${i}`),memory={page:1,size:6,anchorId:ids[6]};
 const next=handPageForLayout({cardIds:ids,memory,width:732,cardWidth:69.6,gap:4,pageSize:10});
 assert.equal(next.size,10);assert.ok(next.start<=6&&next.end>6);assert.deepEqual(ids,Array.from({length:14},(_,i)=>`physical.${i}`));
});
