'use strict';
const assert=require('node:assert/strict'),M=require('./phase-model'),W=require('./timebreak-world'),C=require('./timebreak-core'),{run}=require('./route-test.cjs');
const levels=[4,5,6,7,8,9,10,11,15,19,20,31,99,1000000],seeds=[-1,0,2147483647,...Array.from({length:16},(_,i)=>i+1)];
const distinct=new Set(),layouts=new Set();
let graphs=0,paths=0,maxTime=0,minHeadroom=Infinity,maxNodes=0,maxGuards=0;
for(const level of levels)for(const seed of seeds){
 const model=M.make(level,seed),same=M.make(level,seed),world=W.make(level,seed);
 assert.deepEqual(model,same);assert.equal(model.index,level);assert.equal(world.index,level);
 assert(model.budget>20&&model.budget<60);assert(world.difficulty<=4.65&&world.difficulty>=3.1);
 assert([0,1,2,3].includes(world.style));assert(world.enemies.length<=4);assert(Object.keys(world.nodes).length<=15);
 assert(world.pads.every(p=>[p.x,p.y,p.z,p.w,p.l].every(Number.isFinite)));assert(world.bridges.every(b=>b.length>0));
 maxNodes=Math.max(maxNodes,world.pads.length);maxGuards=Math.max(maxGuards,world.enemies.length);
 const solution=M.findSolution(model);assert(solution&&solution.path.length>0&&solution.time<model.budget);
 const s=M.create(model,level);
 for(const a of solution.path)assert(M.action(s,a));
 assert.equal(s.status,'won');assert.equal(s.unlocked,level+1);
 assert.equal(M.next(s).stage.index,level+1);
 assert.deepEqual(M.retry(s).stage,model);
 distinct.add(JSON.stringify([model.nodes,model.edges,model.anchors,model.variation]));layouts.add(JSON.stringify([model.nodes,model.edges]));graphs++;
 for(const hz of [30,60,120]){
  const physical=run(level,seed,1/hz);assert.equal(physical.mode,'won',JSON.stringify(physical));paths++;
  maxTime=Math.max(maxTime,+physical.elapsed);minHeadroom=Math.min(minHeadroom,physical.budget-Number(physical.elapsed));
 }
}
assert(distinct.size>graphs*.9&&layouts.size>graphs*.7,[distinct.size,layouts.size,graphs].join(':'));
let campaign=M.create(M.make(0,51));for(let n=0;n<24;n++){assert.equal(campaign.stage.index,n);M.findSolution(campaign.stage).path.forEach(a=>M.action(campaign,a));assert.equal(campaign.status,'won');campaign=M.next(campaign);assert(campaign);}
assert.equal(campaign.stage.index,24);
const old=C.create(3,17);old.mode='won';old.unlocked=4;const e=C.next(old);assert(e&&e.level===4&&e.unlocked===4);
const high=M.make(M.MAX_LEVEL-1,2147483647);assert(M.findSolution(high));assert(M.validLevel(M.MAX_LEVEL));assert(!M.validLevel(M.MAX_LEVEL+1));assert.throws(()=>W.make(Infinity),RangeError);
assert(M.difficultyFor(20)>M.difficultyFor(4));assert.equal(M.difficultyFor(M.MAX_LEVEL),4.65);
console.log(JSON.stringify({graphs,paths,distinctVariants:distinct.size,distinctLayouts:layouts.size,maxTime,minHeadroom:+minHeadroom.toFixed(2),maxNodes,maxGuards,consecutiveClears:24,stage8Objective:W.make(7,1).objective,distantIndex:1000000,difficultyCap:M.difficultyFor(M.MAX_LEVEL)},null,2));

const extended=Array.from({length:32},(_,i)=>M.make(12+i%8,i+1));
assert(extended.some(m=>Object.keys(m.nodes).length===15),'later stages introduce 4-ring routes before Stage 20');
assert(extended.some(m=>Object.keys(m.nodes).filter(k=>k.startsWith('L')).some(k=>Math.abs(m.nodes[k][2]-m.nodes['R'+k.slice(1)][2])>.2)),'later branch depths are visibly staggered');
assert(extended.every(m=>Object.keys(m.nodes).length<=15&&M.findSolution(m)),'geometry stays bounded and graph reachable');
console.log('PASS: early later-stage extension and asymmetric branching across 32 seeds.');
