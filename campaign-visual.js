/* Original campaign visual helpers; never modify the simulation or collision rules. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TimebreakVisual=api;})(typeof globalThis==='object'?globalThis:this,function(){'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function axes(yaw){return [[Math.cos(yaw),-Math.sin(yaw)],[Math.sin(yaw),Math.cos(yaw)]]}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function overlap(a,b,margin=.18){
 const aa=axes(a.yaw||0),bb=axes(b.yaw||0),delta=[b.x-a.x,b.z-a.z];
 for(const n of aa.concat(bb)){const r0=(a.w/2+margin)*Math.abs(dot(n,aa[0]))+(a.l/2+margin)*Math.abs(dot(n,aa[1])),r1=b.w/2*Math.abs(dot(n,bb[0]))+b.l/2*Math.abs(dot(n,bb[1]));if(Math.abs(dot(n,delta))>=r0+r1)return false;}return true;
}
function intersectsRoute(world,box){
 const routes=world.pads.concat(...world.bridges);
 return routes.some(p=>{
  const rise=Math.abs(p.rise||0)/2,low=p.y-rise-.02,high=p.y+rise+3.6;
  return box.y+box.h/2>low && box.y-box.h/2<high && overlap(p,box);
 });
}
function lampOffsets(world){const result=[];
 for(let i=0;i<22;i++){const p=world.pads[i%world.pads.length],side=(i%2?1:-1),z=p.z-2-(i%4)*.7,y=p.y+.8;let x=p.x+side*(1.9+(i%3)*.5),tries=0;
  // The actual lamp mesh spans x/z +/- .27 and y=0..1.14.
  while(intersectsRoute(world,{x,y:y+.57,z,w:.54,h:1.14,l:.54})&&tries++<100)x+=side*.4;
  result.push(x,y,z);
 }return result;
}
function facing(previous,vx,vz,dt){if(Math.hypot(vx,vz)<.13)return previous;const target=Math.atan2(-vx,-vz),error=Math.atan2(Math.sin(target-previous),Math.cos(target-previous));return previous+error*(1-Math.exp(-18*clamp(dt,0,.18)));}
function gait(t,speed,grounded){const run=clamp(speed/6.2,0,1);const strength=grounded?run:run*.38;const wave=Math.sin(t*11),opp=Math.cos(t*11);return {run,strength,bob:grounded?Math.abs(opp)*.065*run:0,lean:.075*run,legs:[-1,1].map((side)=>({side,footZ:side*wave*.33*strength,footLift:Math.max(0,-side*opp)*.16*strength,kneeZ:side*wave*.12*strength-.095*strength,armZ:-side*wave*.27*strength,elbowZ:-side*wave*.14*strength-.045*strength}))};}
function clockState(budget,elapsed){const fraction=clamp((budget-elapsed)/Math.max(1,budget),0,1);return{fraction,seconds:Math.max(0,Math.ceil(budget-elapsed)),pressure:fraction<=.1?'critical':fraction<=.25?'low':'normal'};}
return {overlap,intersectsRoute,lampOffsets,facing,gait,clockState};});
