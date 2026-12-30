const assert=require('node:assert/strict');
const C=require('./timebreak-core'),M=require('./phase-model');
function run(level,seed,dt=1/60,challenge=false){
 const s=C.create(level,seed,0,challenge), model=M.make(level,seed), solution=M.findSolution(model);
 let here='S',last='';
 function sim(input={},n=1){for(let i=0;i<n&&s.mode==='run';i++)C.step(s,dt,input);}
 for(const act of solution.path){
   if(s.mode!=='run')break;
   if(act.kind==='phase'){if(s.world.objective==='boss'&&here==='C'&&s.bossHP>0&&s.bossCooldown>0)while(s.bossCooldown>0&&s.mode==='run')sim();C.action(s,'phase');sim();continue;}
   const target=s.world.nodes[act.to], edge=s.world.edgeInfo.find(x=>(x.from===here&&x.to===act.to)||(x.to===here&&x.from===act.to));
   const before=[s.x,s.y,s.z]; let attempts=0;
   while(s.mode==='run'&&Math.hypot(target[0]-s.x,target[2]-s.z)>.35&&attempts++<1800){
     const dx=target[0]-s.x,dz=target[2]-s.z,r=Math.hypot(dx,dz);
     const nearby=s.mobs.find((e,i)=>!s.disabled.has(i)&&Math.hypot(e.x-s.x,e.z-s.z)<2.8);
     if(nearby){
       const ph=s.phase;
       if(s.phase===nearby.phase) C.action(s,'phase');
       C.action(s,'phase');
       if(s.phase!==ph)C.action(s,'phase');
     }
     let hazard=s.world.obstacles.find(o=>o.kind==='vault'&&Math.hypot(o.x-s.x,o.z-s.z)<2.2&&Math.hypot(o.x-target[0],o.z-target[2])<Math.hypot(s.x-target[0],s.z-target[2])&&(o.phase&(1<<s.phase)));
     if((hazard||edge?.kind==='dash'&& Math.hypot((before[0]+target[0])/2-s.x,(before[2]+target[2])/2-s.z)<2)&&s.grounded&&s.cooldown<=0)C.action(s,'act');
     sim({jx:dx/r,jy:dz/r});
   }
   sim({},10);
   last=here+'->'+act.to;
   if(s.mode==='run'&&Math.hypot(target[0]-s.x,target[2]-s.z)>1)break;
   here=act.to;
 }
 return {level,seed,mode:s.mode,elapsed:s.elapsed.toFixed(2),anchors:s.anchors,boss:s.bossHP,message:s.message,last,p:[s.x,s.y,s.z].map(x=>+x.toFixed(2)),budget:s.world.budget};
}
module.exports={run};
if(require.main===module){
let count=0,max=0;for (let hz of [30,60,120])for(let i=0;i<4;i++)for(let seed=1;seed<=64;seed++){const r=run(i,seed,1/hz);assert.equal(r.mode,'won',JSON.stringify(r));max=Math.max(max,+r.elapsed);count++;}console.log('PASS: '+count+' physical input-driven routes at 30/60/120 Hz, max '+max+'s; all four real movement stages reach objective and exit without teleport.');for(let i=0;i<4;i++)console.log(run(i,451+i*1009))

}
