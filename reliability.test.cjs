const assert=require('node:assert/strict'),R=require('./reliability');
assert.deepEqual(R.gamepadReader(null)(),[]);let calls=0;const read=R.gamepadReader({getGamepads(){calls++;throw Object.assign(Error('not allowed'),{name:'SecurityError'})}});assert.deepEqual(read(),[]);assert.deepEqual(read(),[]);assert.equal(calls,1);const pad={connected:true};assert.deepEqual(R.gamepadReader({getGamepads:()=>[null,pad]})(),[null,pad]);
const listeners={},controlListeners={};let suspended=0,rebuilt=0;function node(){return{hidden:false,append(){},addEventListener(){},setAttribute(){},focus(){}}};const doc={body:{append(n){this.panel=n}},createElement:node,addEventListener(name,fn){controlListeners[name]=fn},getElementById(){return null},defaultView:{location:{reload(){}}}};const canvas={addEventListener(name,fn){listeners[name]=fn}};const protect=R.protect(canvas,{suspend(){suspended++},rebuild(){rebuilt++}},doc);assert.equal(protect.isLost(),false);let prevented=0;listeners.webglcontextlost({preventDefault(){prevented++}});listeners.webglcontextlost({preventDefault(){prevented++}});assert.equal(prevented,2);assert.equal(suspended,1);assert.equal(protect.isLost(),true);assert.equal(doc.body.panel.hidden,false);listeners.webglcontextrestored();assert.equal(rebuilt,1);assert.equal(protect.isLost(),false);assert.equal(doc.body.panel.hidden,true);console.log('PASS gamepad policy denial fallback, actual optional gamepad list, context loss suspension and recovery lifecycle');
// The recovery dialog has a single focusable button; Tab must not escape it.
const nodes=[],keys={},lostHandlers={};let focusCount=0;
const focusDoc={
 body:{append(){}},
 createElement(){const el={append(){},addEventListener(){},setAttribute(){},focus(){focusCount++}};nodes.push(el);return el},
 addEventListener(name,fn){keys[name]=fn},
 getElementById(){return null},defaultView:{location:{reload(){}}}
};
R.protect({addEventListener(name,fn){lostHandlers[name]=fn}},{suspend(){},rebuild(){}},focusDoc);
lostHandlers.webglcontextlost({preventDefault(){}});
let tabPrevented=false,tabStopped=false;
keys.keydown({key:'Tab',target:nodes[3],preventDefault(){tabPrevented=true},stopImmediatePropagation(){tabStopped=true}});
assert.equal(tabPrevented,true,'Tab cannot leave the single-button modal');
assert.equal(tabStopped,true);assert.equal(focusCount,2);
console.log('PASS graphics recovery modal keyboard focus trap');
