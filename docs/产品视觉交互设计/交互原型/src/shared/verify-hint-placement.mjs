import assert from 'node:assert/strict';
import {hintPlacement} from './hintPlacement.js';
// Actual blocked click: the old bottom clamp covered the button's center.
const button={left:228.96,right:348.92,top:549.14,bottom:592.94};
let p=hintPlacement(button,{width:330,height:68.19},{width:530,height:649});
assert.ok(p.top+68.19<button.top);assert.equal(p.overlapsAnchor,false);assert.ok(p.left>=12&&p.left+330<=518);
for(const width of [390,530,1280])for(const y of [20,250,550]){
 const a={left:width-140,right:width-20,top:y,bottom:y+40},t={width:Math.min(330,width-24),height:80};
 const x=hintPlacement(a,t,{width,height:649});assert.ok(x.left>=12&&x.left+t.width<=width-12);assert.ok(x.top>=12&&x.top+t.height<=637);assert.equal(x.overlapsAnchor,false);
}
p=hintPlacement({left:20,right:140,top:100,bottom:140},{width:280,height:210},{width:320,height:240});assert.equal(p.overlapsAnchor,true,'impossible vertical fit must let clicks pass through');
console.log('Hint geometry: actual bottom-button obstruction, both edges/three widths and no-space pointer pass-through guard passed. Browser hit-testing remains required.');
