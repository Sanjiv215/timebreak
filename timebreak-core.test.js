'use strict';const assert=require('node:assert/strict'),C=require('./timebreak-core.js');
for(let i=0;i<4;i++){let s=C.create(i,31);assert.equal(s.mode,'run');assert.equal(s.phase,0);assert.equal(s.world.index,i);let before=s.phase;assert(C.action(s,'phase'));assert.equal(s.phase,1-before);assert(C.action(s,'phase'));assert.equal(s.phase,before);assert(C.action(s,'act'));assert(s.vy>0);C.step(s,.04,{forward:true});assert(s.y>.28);let r=C.retry({...s,mode:'lost',unlocked:i+1});assert.equal(r.mode,'run');assert.equal(r.unlocked,i+1);assert.equal(r.anchors,0);assert.equal(r.bossHP,3);}
let s=C.create(0,1);const lone=s.world.bridges[0].find(p=>!s.world.bridges[1].some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.1));assert(lone,'expected a phase-exclusive bridge');const hasLone=()=>C.platforms(s).some(p=>C.topAt(p,lone.x,lone.z)!==null);assert(hasLone());C.action(s,'phase');assert(!hasLone(),'old timeline bridge must cease supporting the player');for(let i=0;i<2000&&s.mode==='run';i++)C.step(s,.05,{});assert.equal(s.mode,'lost');assert.match(s.message,/collapsed/);assert.equal(C.next(s),null);let boss=C.create(3,6);boss.anchorMask=(1<<boss.world.anchors.length)-1;boss.anchors=boss.world.anchors.length;boss.x=boss.world.boss[0];boss.z=boss.world.boss[2];boss.bossWeak=1;for(let i=0;i<3;i++){boss.phase=1-boss.bossWeak;C.action(boss,'phase');boss.bossCooldown=0;}assert.equal(boss.bossHP,0);assert.equal(boss.score,450);console.log('PASS: jump/dash state, phase switching, time collapse, retry reset/unlock and three rotating boss vulnerability hits.');

// A fourth pulse must not make the defeated boss negative.
C.action(boss,'phase');C.action(boss,'phase');assert.equal(boss.bossHP,0);
let defend=C.create(3,6);defend.anchorMask=3;defend.anchors=2;defend.x=defend.world.boss[0];defend.z=defend.world.boss[2];defend.phase=0;C.action(defend,'phase');assert.equal(defend.bossHP,2);C.action(defend,'phase');assert.equal(defend.bossHP,2,'boss cooldown must prevent rapid toggle exploit');

let shock=C.create(3,10);shock.anchorMask=3;shock.anchors=2;shock.x=shock.world.boss[0];shock.z=shock.world.boss[2];shock.y=shock.world.boss[1]+.28;shock.disabled=new Set(shock.mobs.map((_,i)=>i));for(let n=0;n<200&&shock.mode==='run';n++)C.step(shock,1/60,{});assert.equal(shock.mode,'lost');assert.match(shock.message,/shockwave/);
let mob=C.create(0,4),e=mob.mobs[0],origin=[e.x,e.z];mob.x=e.x-2.5;mob.z=e.z;mob.y=e.y-.3;for(let n=0;n<20;n++)C.step(mob,1/60,{});assert(Math.hypot(e.x-origin[0],e.z-origin[1])>.01);assert(Math.hypot(e.x-e.homeX,e.z-e.homeZ)<=.651);
console.log('PASS: bounded patrol and chase, boss cooldown, shockwave, no post-defeat negative HP.');

let score=C.create(0,451);score.disabled=new Set(score.mobs.map((_,i)=>i));
for(let n=0;n<60;n++)C.step(score,1/60,{});
assert.equal(score.score,0,'waiting cannot earn score');
assert(C.action(score,'act'));
for(let n=0;n<70;n++)C.step(score,1/60,{});
assert.equal(score.score,0,'stationary vault cannot earn score');
for(let n=0;n<30;n++)C.step(score,1/60,{forward:true});
for(let n=0;n<30;n++)C.step(score,1/60,{});
const reached=score.bestDepth, earned=score.score;
assert(reached>1);
for(let n=0;n<14;n++)C.step(score,1/60,{back:true});
for(let n=0;n<20;n++)C.step(score,1/60,{});
assert.equal(score.score,earned,'backtracking cannot earn score');
assert.equal(score.bestDepth,reached);
assert.equal(C.retry(score).bestDepth,0);
console.log('PASS: score rewards new route progress, not idle time, repeated vaults or backtracking.');

assert.deepEqual(C.performanceAward(40,20),{rank:'GOLD',bonus:200});
assert.deepEqual(C.performanceAward(40,30),{rank:'SILVER',bonus:100});
assert.deepEqual(C.performanceAward(40,39),{rank:'BRONZE',bonus:10});
let clear=C.create(0,451);clear.disabled=new Set(clear.mobs.map((_,i)=>i));clear.anchorMask=3;clear.anchors=2;[clear.x,clear.y,clear.z]=clear.world.gate;clear.y+=.28;clear.elapsed=clear.world.budget*.5;
C.step(clear,1/60,{});
assert.equal(clear.mode,'won');assert.equal(clear.completion.rank,'GOLD');assert(clear.completion.bonus>190);
const finalScore=clear.score;C.step(clear,1/60,{});assert.equal(clear.score,finalScore,'completion bonus is granted once');
assert.equal(C.retry(clear).completion,null);
console.log('PASS: bounded time rewards, medal thresholds, one-shot completion and reset.');

for(const level of [0,1,2,3,4,7,12,23]){
 const normal=C.create(level,451),rush=C.create(level,451,0,true);
 assert.equal(rush.world.challenge,true);assert.equal(rush.world.pressureRate,1);
 assert(Math.abs(rush.world.budget/normal.world.budget-.85)<1e-8);
 assert.deepEqual(rush.world.nodes,normal.world.nodes);assert.deepEqual(rush.world.enemies,normal.world.enemies);
 assert(C.retry(rush).world.challenge);rush.mode='won';assert(C.next(rush).world.challenge);
}
const {run}=require('./route-test.cjs');let rushPaths=0;
for(const level of [0,1,2,3,4,7,12,23])for(const seed of [1,2,3,451,2147483647]){
 const route=run(level,seed,1/60,true);assert.equal(route.mode,'won',JSON.stringify(route));rushPaths++;
}
console.log('PASS: Rush preserves route geometry, tightens pressure and remains traversable ('+rushPaths+' input-driven routes).');

// HUD reflects precisely the same decision the input action uses.
{
 const s=C.create(0,31);assert.equal(C.actionStatus(s),'vault');assert(C.action(s,'act'));assert.equal(C.actionStatus(s),'cooldown');assert.equal(C.action(s,'act'),false);
 s.cooldown=0;s.dash=.2;assert.equal(C.actionStatus(s),'dashing');assert.equal(C.action(s,'act'),false);
 s.dash=0;assert.equal(C.actionStatus(s),'air-dash');assert(C.action(s,'act'));assert.equal(C.actionStatus(s),'cooldown');
 s.cooldown=0;s.mobs=[{x:s.x,z:s.z}];assert.equal(C.actionStatus(s),'guardian');assert.equal(C.action(s,'act'),false);s.disabled.add(0);s.grounded=true;assert.equal(C.actionStatus(s),'vault');
 s.mode='pause';assert.equal(C.actionStatus(s),'paused');assert.equal(C.action(s,'act'),false);
}
console.log('PASS action readiness agrees with vault, air dash, cooldown, guardian and pause behaviour.');
