'use strict';
const assert=require('node:assert/strict'),C=require('./timebreak-core'),V=require('./campaign-visual');
const direction=(vx,vz)=>{let angle=0;for(let i=0;i<120;i++)angle=V.facing(angle,vx,vz,1/60);return [-Math.sin(angle),-Math.cos(angle)]};
for(const [x,z]of [[0,-1],[0,1],[-1,0],[1,0]]){const d=direction(x,z);assert(Math.abs(d[0]-x)<.002);assert(Math.abs(d[1]-z)<.002);}
assert.equal(V.facing(.4,0,0,.1),.4);assert(Math.abs(V.facing(0,0,1,.016))<Math.PI/2);
const rest=V.gait(1,0,true);for(const p of rest.legs)assert.equal(Math.abs(p.footZ),0);
let g=V.gait(Math.PI/22,6.2,true);assert(g.legs[0].footZ*g.legs[1].footZ<0);assert(g.legs[0].armZ*g.legs[0].footZ<0);assert(V.gait(Math.PI/22,3,true).strength<g.strength);assert(V.gait(Math.PI/22,6.2,false).strength<g.strength);
let old=0,clean=0,levels=0;
for(let i=0;i<24;i++)for(let seed=1;seed<=6;seed++){const w=C.create(i,seed).world;levels++;const offsets=V.lampOffsets(w);assert.equal(offsets.length,66);for(let j=0;j<22;j++){const p=w.pads[j%w.pads.length],z=p.z-2-(j%4)*.7,x=p.x+(j%2?1:-1)*(1.9+(j%3)*.5),y=p.y+.8+.57;if(V.intersectsRoute(w,{x,y,z,w:.54,h:1.14,l:.54}))old++;if(V.intersectsRoute(w,{x:offsets[j*3],y:offsets[j*3+1]+.57,z:offsets[j*3+2],w:.54,h:1.14,l:.54}))clean++;}}
assert(old>0);assert.equal(clean,0);console.log({facing:'four cardinal directions + idle + interpolation PASS',gait:'alternating stride, opposite arm swing and speed scale PASS',levels,originalIntrusions:old,remainingIntrusions:clean});

assert.deepEqual(V.clockState(100,0),{fraction:1,seconds:100,pressure:'normal'});
assert.equal(V.clockState(100,75).pressure,'low');
assert.equal(V.clockState(100,90).pressure,'critical');
assert.deepEqual(V.clockState(100,110),{fraction:0,seconds:0,pressure:'critical'});
assert.equal(V.clockState(20,-2).fraction,1);
console.log('PASS: collapse meter thresholds and clamping.');
