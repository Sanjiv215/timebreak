'use strict';
const assert=require('node:assert/strict'),Audio=require('./timebreak-audio.js'),C=require('./timebreak-core.js'),H=require('./heist/core.js');
let s=H.create(),a=Audio.snapshot(s,'heist');H.shift(s);let b=Audio.snapshot(s,'heist');assert.deepEqual(Audio.transitions(a,b,'heist'),['phase']);assert.deepEqual(Audio.transitions(b,b,'heist'),[]);
a=b;H.dash(s,1,0);b=Audio.snapshot(s,'heist');assert(Audio.transitions(a,b,'heist').includes('dash'));
a=b;s.collected.add(0);s.hits++;s.attackCount++;s.secured=100;s.dodges++;s.mode='won';b=Audio.snapshot(s,'heist');assert.deepEqual(Audio.transitions(a,b,'heist'),['pickup','warning','hit','success','bank','win']);
s=C.create();a=Audio.snapshot(s,'campaign');C.action(s,'phase');C.action(s,'act');b=Audio.snapshot(s,'campaign');assert.deepEqual(Audio.transitions(a,b,'campaign'),['phase','dash']);a=b;s.anchors++;s.disabled.add(0);s.bossCharge=2.2;s.mode='won';b=Audio.snapshot(s,'campaign');assert.deepEqual(Audio.transitions(a,b,'campaign'),['pickup','warning','success','win']);
assert.deepEqual(Audio.transitions(null,b,'campaign'),[]);
let vaultCount=0,phaseGhosts=0,jumps=0;
for(let i=0;i<4;i++){
 for(const o of C.create(i,31).world.obstacles.filter(o=>o.kind==='vault')){
  for(let phase=0;phase<2;phase++){
   s=C.create(i,31);s.phase=phase;s.x=o.x;s.z=o.z+o.l*.5+.25+.03;s.y=o.y+.28;s.vz=-6.2;s.vy=0;s.disabled=new Set(s.mobs.map((_,i)=>i));
   const old=s.z;C.step(s,.016,{forward:true});
   if(o.phase&(1<<phase)){assert.equal(s.z,old,'active low vault blocks walk');assert.equal(s.vz,0);vaultCount++;}
   else{assert(s.z<old,'other-phase vault never blocks');phaseGhosts++;}
  }
  s=C.create(i,31);s.phase=(o.phase&1)?0:1;s.x=o.x;s.z=o.z+o.l*.5+.25+.03;s.y=o.y+o.h+.5;s.vy=1;s.vz=-6.2;s.disabled=new Set(s.mobs.map((_,i)=>i));const old=s.z;C.step(s,.016,{forward:true});assert(s.z<old,'vault must permit jump above top');jumps++;
 }
}
let wallCount=0,ghostCount=0,dashCount=0;
for(let i=0;i<3;i++)for(const w of H.create(i).layout.walls)for(let phase=0;phase<2;phase++){
 s=H.create(i);s.phase=phase;s.x=w.x;s.z=w.z;const shouldBlock=w.phase===null||w.phase===phase;
 if(shouldBlock){assert(H.blocked(s,w.x,w.z,phase));wallCount++}else{assert(!H.blocked(s,w.x,w.z,phase));ghostCount++}
 if(shouldBlock){
  // Approach along shorter wall axis from the immediately adjacent side. If another wall occupies the start skip.
  const byX=w.w<=w.h,dir=byX?{x:-1,z:0}:{x:0,z:-1};
  s.x=w.x+(byX?w.w/2+.42+.03:0);s.z=w.z+(byX?0:w.h/2+.42+.03);
  if(!H.blocked(s,s.x,s.z,phase)){const oldX=s.x,oldZ=s.z;H.dash(s,dir.x,dir.z);H.step(s,.05,dir);assert.equal(s.x,oldX);assert.equal(s.z,oldZ);dashCount++}
 }
}
console.log({audioEdgeEvents:'PASS',campaignVaultsBlocked:vaultCount,campaignOtherPhasePassable:phaseGhosts,campaignJumpPassable:jumps,heistSolidWallCentersBlocked:wallCount,heistOtherPhasePassable:ghostCount,heistDashStops:dashCount});
