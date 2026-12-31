const assert=require('node:assert/strict'),path=require('node:path');
const oldDir=process.argv[2];if(!oldDir)throw Error('Supply the V1.4.1 baseline path');const old=f=>require(path.resolve(oldDir,f));const W=require('./timebreak-world'),C=require('./timebreak-core'),H=require('./heist/core'),baseW=old('timebreak-world.js'),baseC=old('timebreak-core.js'),baseH=old('heist/core.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,`${a} != ${b}`);assert.equal(W.PRESSURE_RATE,.85);assert.equal(H.PRESSURE_RATE,.85);
// Historical V1.4.1 geometry is still preserved through Stage 12; Stage 13+
// intentionally uses the newly staggered expedition generator. Keep both tests meaningful.
for(let level=0;level<24;level++)for(let seed of [1,77,451,1460,2469,3478]){
 const old=baseW.make(level,seed),cur=W.make(level,seed),rush=W.make(level,seed,true);
 const {budget,pressureRate,challenge,...layout}=cur,{budget:rushBudget,pressureRate:rushPressure,challenge:rushChallenge,...rushLayout}=rush;
 assert.equal(pressureRate,.85);assert.equal(challenge,false);assert.equal(rushPressure,1);assert.equal(rushChallenge,true);
 near(rushBudget/budget,.85);assert.deepEqual(layout,rushLayout);
 if(level<12){near(old.budget/budget,.85);assert.deepEqual({...layout,budget:old.budget},old);}
 else{assert(cur.pads.length<=15);assert(cur.enemies.length<=4);assert(cur.budget>0);}
}
for(let level=0;level<4;level++){const a=baseC.create(level,451),b=C.create(level,451);a.mobs=[];b.mobs=[];for(let i=0;i<45;i++){baseC.step(a,1/60,{forward:true});C.step(b,1/60,{forward:true});for(const k of ['x','y','z','vx','vy','vz','anchors','phase','grounded','mode'])assert.equal(a[k],b[k]);near(b.score,Math.max(0,-b.z));assert(a.score>b.score);}}
let a=baseC.create(1,1460),b=C.create(1,1460);for(const s of [a,b]){const m=s.mobs[0];s.x=m.x+2;s.z=m.z;s.y=m.y;s.grounded=false;}const m0={...a.mobs[0]};baseC.step(a,.01);C.step(b,.01);near(Math.hypot(b.mobs[0].x-m0.x,b.mobs[0].z-m0.z)/Math.hypot(a.mobs[0].x-m0.x,a.mobs[0].z-m0.z),.85);
for(let i=0;i<3;i++){const a=baseH.create(i),b=H.create(i);near(a.layout.budget/b.layout.budget,.85);assert.deepEqual({...b.layout,budget:a.layout.budget},a.layout);for(let k=0;k<5;k++){baseH.step(a,.02,{x:1});H.step(b,.02,{x:1});assert.equal(a.x,b.x);assert.equal(a.z,b.z);}near(a.nextHazard/b.nextHazard,.85)}
console.log('72 original layouts unchanged except exact countdown; 144 Standard/Rush geometry pairs identical; identical player motion with fresh-depth-only score; 0.85 guardian movement; 3 heist layouts and movement unchanged, exact countdown and initial wait ratio PASS');
