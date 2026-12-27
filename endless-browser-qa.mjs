import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),url=pathToFileURL(path.join(root,'index.html')).href,base=pathToFileURL(root+'/').href;
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.join(root,'qa-output-final','endless');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--proxy-server=http://127.0.0.1:1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
try{
 for(const [width,height,touch] of [[1280,720,false],[390,844,true],[844,390,true],[768,1024,true],[3840,2160,false]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?2:1,hasTouch:touch,isMobile:touch});
  const page=await context.newPage(),errors=[],external=[];page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(!r.url().startsWith(base))external.push(r.url())});
  // Browser-only synthetic input driver, never included in shipped runtime.
  // All movement, phase switches, jumps and objective checks execute the actual
  // fixed-step engine via its public functions; no coordinates or wins injected.
  await page.addInitScript(()=>{
   window.__qaAuto=false;window.__qaStopAt=0;window.__qaPad=null;window.__qaRoutes=[];
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>window.__qaPad?[window.__qaPad]:[]});
   let wrapped;
   Object.defineProperty(window,'TimebreakCore',{configurable:true,get:()=>wrapped,set(raw){
    const plans=new WeakMap();
    function drive(s,dt){
     let p=plans.get(s);if(!p){const solution=window.TimebreakModel.findSolution(window.TimebreakModel.make(s.level,s.seed));p={route:solution.path,i:0,here:'S',start:null,idle:0,steps:0};plans.set(s,p);}
     const act=p.route[p.i];if(!act){raw.step(s,dt,{});return;}
     if(act.kind==='phase'){
      if(s.world.objective==='boss'&&p.here==='C'&&s.bossHP>0&&s.bossCooldown>0){raw.step(s,dt,{});return;}
      raw.action(s,'phase');raw.step(s,dt,{});p.i++;return;
     }
     const target=s.world.nodes[act.to];
     if(!p.start)p.start=[s.x,s.y,s.z];
     if(p.idle>0){raw.step(s,dt,{});if(--p.idle===0){p.here=act.to;p.i++;p.start=null;}return;}
     if(Math.hypot(target[0]-s.x,target[2]-s.z)<=.35){p.idle=10;return;}
     const dx=target[0]-s.x,dz=target[2]-s.z,r=Math.hypot(dx,dz),edge=s.world.edgeInfo.find(x=>x.from===p.here&&x.to===act.to||x.to===p.here&&x.from===act.to);
     const nearby=s.mobs.find((e,i)=>!s.disabled.has(i)&&Math.hypot(e.x-s.x,e.z-s.z)<2.8);
     if(nearby){const ph=s.phase;if(s.phase===nearby.phase)raw.action(s,'phase');raw.action(s,'phase');if(s.phase!==ph)raw.action(s,'phase');}
     const barrier=s.world.obstacles.find(o=>o.kind==='vault'&&Math.hypot(o.x-s.x,o.z-s.z)<2.2&&Math.hypot(o.x-target[0],o.z-target[2])<Math.hypot(s.x-target[0],s.z-target[2])&&(o.phase&(1<<s.phase)));
     if((barrier||edge?.kind==='dash'&&Math.hypot((p.start[0]+target[0])/2-s.x,(p.start[2]+target[2])/2-s.z)<2)&&s.grounded&&s.cooldown<=0)raw.action(s,'act');
     raw.step(s,dt,{jx:dx/r,jy:dz/r});p.steps++;
    }
    wrapped={...raw,create(...args){let s=raw.create(...args);window.__qaState=s;return s;},step(s,dt,input){if(!window.__qaAuto)return raw.step(s,dt,input);for(let i=0;i<18&&s.mode==='run';i++){drive(s,dt);if(window.__qaStopAt&&s.anchors>=window.__qaStopAt){window.__qaAuto=false;window.__qaStopAt=0;break;}}if(s.mode!=='run')window.__qaRoutes.push({level:s.level+1,mode:s.mode,elapsed:s.elapsed,anchors:s.anchors,bossHP:s.bossHP});return s;}};
   }});
  });
  await page.goto(url);
  await page.locator('#primary').click();await page.getByText('FIELD MANUAL').waitFor();await page.locator('#primary').click();
  await page.waitForFunction(()=>document.getElementById('overlay').hidden);
  let guide=await page.locator('#relayGuide').textContent();assert(guide.includes('ORIGIN ● AHEAD LEFT')&&guide.includes('ECHO ◇ AHEAD RIGHT'),guide);
  let box=await page.locator('#relayGuide').boundingBox();assert(box&&box.x>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1);
  if([1280,390].includes(width))await page.screenshot({path:path.join(out,'stage01-origin-'+width+'x'+height+'.png')});
  if(touch)await page.locator('#phaseBtn').tap();else await page.keyboard.press('q');await page.locator('#timeline').getByText('ECHO').waitFor();
  guide=await page.locator('#relayGuide').textContent();assert(guide.includes('ORIGIN ◇ AHEAD LEFT')&&guide.includes('ECHO ● AHEAD RIGHT'),guide);
  assert.equal(await page.locator('#relics').textContent(),'0/2');
  if([1280,390].includes(width))await page.screenshot({path:path.join(out,'stage01-echo-'+width+'x'+height+'.png')});
  console.log('PASS both visible phase-labelled Stage1 waypoints',width,height,guide);
  if(width===1280){
   await page.keyboard.press('q');await page.locator('#timeline').getByText('ORIGIN').waitFor();
   await page.evaluate(()=>{window.__qaStopAt=1;window.__qaAuto=true});
   await page.waitForFunction(()=>document.getElementById('relics').textContent==='1/2'&&!window.__qaAuto);
   guide=await page.locator('#relayGuide').textContent();assert(!guide.includes('|')&&guide.includes('ECHO')!==guide.includes('ORIGIN'),guide);
   await page.screenshot({path:path.join(out,'stage01-one-remaining.png')});
   await page.evaluate(()=>window.__qaAuto=true);
   await page.waitForFunction(()=>['won','lost'].includes(document.getElementById('overlay').dataset.type)&&!document.getElementById('overlay').hidden);
   const first=await page.evaluate(()=>({mode:window.__qaState.mode,level:window.__qaState.level+1,anchors:window.__qaState.anchors,elapsed:window.__qaState.elapsed,message:window.__qaState.message}));
   assert.equal(first.mode,'won',JSON.stringify(first));assert.equal(first.anchors,2);assert.equal(await page.locator('#relics').textContent(),'2/2');assert((await page.locator('#relayGuide').textContent()).includes('RELAYS COMPLETE'));
   console.log('PASS Stage1 actual two-relay clear',JSON.stringify(first));results.push({actualStage1Clear:first});
   await page.evaluate(()=>{window.__qaAuto=false;localStorage.setItem('timebreak-unlocked','3');localStorage.setItem('timebreak-seen','1')});await page.reload();
   await page.locator('#stageSelect [data-level="3"]').click();
   // Drive the real browser engine from the original fourth-stage boss into
   // all four new expeditions and verify the actual advance button each time.
   for(let number=4;number<=8;number++){
    await page.waitForFunction(n=>document.getElementById('stage').textContent.startsWith('STAGE '+String(n).padStart(2,'0')+' ·')&&document.getElementById('overlay').hidden,number);
    await page.evaluate(()=>window.__qaAuto=true);
    await page.waitForFunction(()=>['won','lost'].includes(document.getElementById('overlay').dataset.type)&&!document.getElementById('overlay').hidden);
    const state=await page.evaluate(()=>({mode:window.__qaState.mode,level:window.__qaState.level+1,elapsed:window.__qaState.elapsed,anchors:window.__qaState.anchors,bossHP:window.__qaState.bossHP,message:window.__qaState.message}));
    assert.equal(state.mode,'won',JSON.stringify(state));assert.equal(state.level,number);
    assert((await page.locator('#primary').textContent()).includes('STAGE '+(number+1)));
    results.push({realBrowserEngineTransition:state});console.log('PASS transition',JSON.stringify(state));
    await page.evaluate(()=>window.__qaAuto=false);
    await page.locator('#primary').click();
   }
   await page.waitForFunction(()=>document.getElementById('stage').textContent.startsWith('STAGE 09'));
   assert.equal(await page.evaluate(()=>localStorage.getItem('timebreak-unlocked')),'8');
   await page.screenshot({path:path.join(out,'stage09-desktop.png')});
   // Reload saved progress normally: only a bounded recent stage window.
   await page.reload();assert((await page.locator('#primary').textContent()).includes('CONTINUE STAGE 9'));
   assert((await page.locator('#stageSelect button').count())<=8);
  }
  // Validate late-stage menu, actual generated geometry, controls and responsive
  // layout at five representative display sizes. Seeded saved progress is a QA
  // fixture; first four-to-nine transition above uses actual clear state.
  await page.evaluate(()=>{localStorage.setItem('timebreak-unlocked','19');localStorage.setItem('timebreak-seen','1')});
  await page.reload();assert((await page.locator('#primary').textContent()).includes('CONTINUE STAGE 20'));
  assert.equal(await page.locator('#stageSelect button').count(),8);
  await page.locator('#primary').click();
  await page.waitForFunction(()=>document.getElementById('stage').textContent.startsWith('STAGE 20')&&document.getElementById('overlay').hidden&&document.getElementById('scene').width>0);
  if(touch){await page.locator('#phaseBtn').tap();await page.locator('#timeline').getByText('ECHO').waitFor();await page.locator('#actBtn').tap();}
  else{await page.keyboard.press('q');await page.locator('#timeline').getByText('ECHO').waitFor();await page.keyboard.press('Space');}
  await page.locator('#pause').click();assert.equal(await page.locator('#eyebrow').textContent(),'TIME HELD');
  await page.locator('#primary').click();
  if(width===1280){await page.evaluate(()=>{window.__qaPad={connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};window.__qaPad.buttons[2].pressed=true});await page.locator('#timeline').getByText('ORIGIN').waitFor();await page.evaluate(()=>window.__qaPad=null);}
  const measure=await page.evaluate(()=>{const c=document.querySelector('canvas'),g=c.getContext('webgl'),rect=c.getBoundingClientRect(),s=window.__qaState;return {stage:s.level+1,name:s.world.name,protocol:location.protocol,gl:g?.getParameter(g.VERSION),error:g?.getError(),w:c.width,h:c.height,cssw:rect.width,cssh:rect.height,scrollX:document.documentElement.scrollWidth,scrollY:document.documentElement.scrollHeight,pads:s.world.pads.length,enemies:s.world.enemies.length,phase:s.phase,touch:getComputedStyle(document.querySelector('.touch')).display!=='none'}});
  assert.equal(measure.stage,20);assert.equal(measure.protocol,'file:');assert(measure.gl);assert.equal(measure.error,0);assert(measure.w*measure.h<=1710000,JSON.stringify(measure));assert(measure.scrollX<=width+2&&measure.scrollY<=height+4,JSON.stringify(measure));assert(Math.abs(measure.w/measure.h-measure.cssw/measure.cssh)<.025,JSON.stringify(measure));if(touch)assert(measure.touch);
  assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(external.length,0,JSON.stringify(external));
  await page.screenshot({path:path.join(out,'stage20-'+width+'x'+height+'.png')});results.push({width,height,...measure});console.log('PASS responsive offline stage20',width,height,JSON.stringify(measure));
  await context.close();
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
}finally{await browser.close()}
