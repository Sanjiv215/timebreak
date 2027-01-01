/* Original procedural one-shot effects only. No music, assets, requests or game-state writes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TimebreakAudio=api;})(typeof globalThis==='object'?globalThis:this,function(){'use strict';
const PREF='timebreak-sfx-muted-v1', volume=.18;
function snapshot(s,mode){
 if(!s)return null;
 if(mode==='heist')return {phase:s.phase,dash:s.dashTime>0,cores:s.collected.size,hits:s.hits,danger:s.attackCount,bank:s.secured,streak:s.dodges,mode:s.mode};
 return {phase:s.phase,dash:s.dash>0,cores:s.anchors,hits:0,danger:s.bossCharge>=2.1,bank:0,streak:s.disabled.size+(3-s.bossHP),mode:s.mode};
}
function transitions(a,b,mode){
 if(!a||!b)return [];
 const e=[];
 if(a.phase!==b.phase)e.push('phase');
 if(!a.dash&&b.dash)e.push('dash');
 if(b.cores>a.cores)e.push('pickup');
 if(mode==='heist'?b.danger>a.danger:!a.danger&&b.danger)e.push('warning');
 if(b.hits>a.hits)e.push('hit');
 if(b.streak>a.streak)e.push('success');
 if(b.bank>a.bank)e.push('bank');
 if(a.mode!==b.mode){if(b.mode==='won')e.push('win');else if(b.mode==='lost'&&!e.includes('hit'))e.push('hit');}
 return e;
}
// Sweeps, knocks and softly enveloped synthetic chimes, intentionally no musical sequence.
function create(mode,button,host=globalThis){
 let muted=false,ctx=null,master=null,previous=null,pending=[],unlocking=false;
 const storage=()=>host.localStorage;
 try{muted=storage().getItem(PREF)==='1';}catch{}
 function refresh(){if(!button)return;button.textContent=muted?'SOUND OFF':'SOUND ON';button.setAttribute('aria-pressed',String(!muted));button.setAttribute('aria-label','Sound effects '+(muted?'off':'on'));}
 function level(){if(master){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(muted||host.document?.hidden?0:volume,t,.012);}}
 function setMuted(v,persist=true){muted=!!v;if(muted)pending=[];if(persist){try{storage().setItem(PREF,muted?'1':'0');}catch{}}refresh();level();}
 function tone(t,start,end,dur,amp,type='sine'){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+dur+.025);
 }
 function noise(t,dur,amp,cut){
  const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate),data=b.getChannelData(0);let seed=31337;
  for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296*2-1);}
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=b;f.type='lowpass';f.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f);f.connect(g);g.connect(master);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect()};n.start(t);
 }
 function perform(key){
  if(!ctx||ctx.state!=='running'||muted||host.document?.hidden)return;
  try{const t=ctx.currentTime+.012;
   switch(key){
    case 'start':tone(t,270,410,.12,.28,'triangle');noise(t,.075,.09,1100);break;
    case 'pickup':tone(t,620,1030,.14,.38);tone(t,1330,1800,.085,.10,'triangle');break;
    case 'phase':tone(t,280,760,.19,.29,'triangle');noise(t,.15,.13,2400);break;
    case 'dash':noise(t,.19,.25,1800);tone(t,420,105,.18,.13,'triangle');break;
    case 'warning':tone(t,420,385,.13,.22,'triangle');tone(t+.16,420,385,.13,.22,'triangle');break;
    case 'hit':noise(t,.22,.30,650);tone(t,140,50,.20,.24,'triangle');break;
    case 'success':tone(t,390,640,.13,.24,'triangle');break;
    case 'bank':tone(t,310,830,.24,.32);noise(t,.10,.12,2200);break;
    case 'win':tone(t,410,1020,.28,.30,'triangle');tone(t,720,1450,.18,.12);break;
   }
  }catch{} // audio failure must never affect the simulation
 }
 function play(key){if(muted||host.document?.hidden)return;if(ctx?.state==='running')perform(key);else if(unlocking&&pending.length<5)pending.push(key);}
 function unlock(){
  if(muted)return;
  try{
   if(!ctx){const C=host.AudioContext||host.webkitAudioContext;if(!C)return;ctx=new C();master=ctx.createGain();master.gain.value=muted?0:volume;const limiter=ctx.createDynamicsCompressor();master.connect(limiter);limiter.connect(ctx.destination);}
   if(ctx.state==='running')return;
   if(unlocking)return;unlocking=true;Promise.resolve(ctx.resume()).then(()=>{unlocking=false;const q=pending;pending=[];if(ctx.state==='running')q.forEach(perform);}).catch(()=>{unlocking=false;pending=[];});
  }catch{unlocking=false;pending=[];}
 }
 const doc=host.document;
 if(doc){for(const name of ['pointerdown','keydown','click'])doc.addEventListener(name,e=>{if(e.isTrusted)unlock();},true);doc.addEventListener('visibilitychange',level);}
 // Campaign and Rift Heist share this preference across same-origin tabs.
 if(host.addEventListener)host.addEventListener('storage',e=>{
  try{if(e.storageArea!==storage()||(e.key!==PREF&&e.key!==null))return;setMuted(e.key===PREF&&e.newValue==='1',false);}catch{}
 });
 if(button)button.addEventListener('click',()=>{setMuted(!muted);if(!muted)unlock();});
 refresh();
 return {observe(s){const next=snapshot(s,mode);transitions(previous,next,mode).forEach(play);previous=next;},reset(s){previous=snapshot(s,mode);play('start');},setMuted};
}
return {create,snapshot,transitions};});
