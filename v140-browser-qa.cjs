'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const entry=process.cwd(),out=process.env.QA_DIR;fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--disable-background-networking','--no-first-run','--disable-default-apps','--host-resolver-rules=MAP * ~NOTFOUND','--proxy-server=http://127.0.0.1:1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const results=[];
 try{
  for(const [mode,mobile] of [['heist',false],['campaign',false],['heist',true]]){
   const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   await ctx.addInitScript(()=>{
    window.__audioQA={contexts:[],starts:0,targets:[]};
    const Original=window.AudioContext,oldOsc=Original.prototype.createOscillator,oldBuffer=Original.prototype.createBufferSource,oldTarget=AudioParam.prototype.setTargetAtTime;
    window.AudioContext=class extends Original{constructor(...a){super(...a);window.__audioQA.contexts.push(this)}};
    Original.prototype.createOscillator=function(){const n=oldOsc.call(this),start=n.start.bind(n);n.start=(...a)=>{window.__audioQA.starts++;return start(...a)};return n};
    Original.prototype.createBufferSource=function(){const n=oldBuffer.call(this),start=n.start.bind(n);n.start=(...a)=>{window.__audioQA.starts++;return start(...a)};return n};
    AudioParam.prototype.setTargetAtTime=function(v,...a){window.__audioQA.targets.push(v);return oldTarget.call(this,v,...a)};
   });
   const page=await ctx.newPage(),errs=[],external=[];
   page.on('pageerror',e=>errs.push(String(e)));page.on('request',r=>{if(/^https?:/i.test(r.url()))external.push(r.url())});
   const file=pathToFileURL(path.join(entry,mode==='heist'?'heist/index.html':'index.html')).href;
   await page.goto(file);await page.waitForTimeout(250);
   assert.equal(await page.evaluate(()=>__audioQA.contexts.length),0,'must not autoplay');
   const toggle=page.locator('#soundToggle');assert.equal(await toggle.textContent(),'SOUND ON');
   if(mode==='heist'){await page.getByRole('button',{name:'START HEIST'}).click();await page.locator('#overlay').waitFor({state:'hidden'});}
   else{await page.locator('#primary').click();if(await page.locator('#overlay').isVisible())await page.locator('#primary').click();await page.locator('#overlay').waitFor({state:'hidden'});}
   await page.waitForFunction(()=>__audioQA.starts>0,{},{timeout:15000});
   assert.equal(await page.evaluate(()=>__audioQA.contexts[0].state),'running');
   let before=await page.evaluate(()=>__audioQA.starts);
   if(mode==='heist'){
    const cdp=mobile?await ctx.newCDPSession(page):null;
    async function move(key,axis,target){
     if(mobile){const b=await page.locator('#stick').boundingBox(),d={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[key];await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2+d[0]*b.width*.4,y:b.y+b.height/2+d[1]*b.height*.4}]});}
     else await page.keyboard.down(key);
     try{await page.waitForFunction(({key,axis,target})=>{const v=Number(document.getElementById('scene').dataset[axis]);return (!document.getElementById('overlay').hidden && document.getElementById('title').textContent.includes('Bank')) || ((key==='w'||key==='a')?v<=target:v>=target)},{key,axis,target},{timeout:10000})}
     finally{if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up(key)}
    }
    await move('w','worldZ',3.3);await page.waitForFunction(()=>document.getElementById('cores').textContent.startsWith('1 /'));await page.waitForFunction(n=>__audioQA.starts>n,before);
    if(!mobile)await page.screenshot({path:path.join(out,'Rift-Heist-01-Core-collection.png')});
    before=await page.evaluate(()=>__audioQA.starts);await page.locator('#shift').click();await page.waitForFunction(()=>document.getElementById('phase').textContent==='ECHO');await page.waitForFunction(n=>__audioQA.starts>n,before);
    if(!mobile)await page.screenshot({path:path.join(out,'Rift-Heist-02-Echo-phase.png')});
    before=await page.evaluate(()=>__audioQA.starts);await page.locator('#dash').click();await page.waitForFunction(n=>__audioQA.starts>n,before);
    if(!mobile){
     await page.reload();await page.getByRole('button',{name:'START HEIST'}).click();await move('w','worldZ',3.3);await move('s','worldZ',5.55);await move('a','worldX',-5.85);await move('w','worldZ',1.85);await page.waitForFunction(()=>document.getElementById('title').textContent.includes('Bank'),{},{timeout:12000});await page.getByRole('button',{name:'CASH OUT · 100 POINTS'}).click();await page.getByRole('button',{name:'NEXT ARENA'}).click();await move('w','worldZ',3.3);await page.waitForFunction(()=>document.getElementById('cores').textContent.startsWith('1 /'));await page.screenshot({path:path.join(out,'Rift-Heist-03-Crossfire.png')});
    }
   } else {
    await page.keyboard.press('q');await page.waitForFunction(()=>document.getElementById('timeline').textContent==='ECHO');await page.waitForFunction(n=>__audioQA.starts>n,before);
    await page.keyboard.press('Space');await page.screenshot({path:path.join(out,'Timebreak-campaign-audio.png')});
   }
   await toggle.click();assert.equal(await toggle.textContent(),'SOUND OFF');assert(await page.evaluate(()=>__audioQA.targets.includes(0)));
   before=await page.evaluate(()=>__audioQA.starts);
   if(mode==='heist')await page.waitForTimeout(1100);
   if(mode==='heist'){if(!await page.locator('#overlay').isVisible())await page.locator('#shift').click();}else await page.keyboard.press('q');
   assert.equal(await page.evaluate(()=>__audioQA.starts),before,'muted event must not generate sources');
   await page.reload();assert.equal(await toggle.textContent(),'SOUND OFF');assert.equal(await page.evaluate(()=>__audioQA.contexts.length),0);
   assert.equal(errs.length,0,errs.join(';'));assert.equal(external.length,0,external.join(';'));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   results.push({mode,mobile,autoplay:'blocked by design',audio:'running after real click and sources started on gameplay',mute:'persisted across reload, no sound source created while muted',networkRequests:external.length,pageErrors:errs.length});
   await ctx.close();
  }
 }finally{await browser.close()}
 fs.writeFileSync(path.join(out,'audio-qa.json'),JSON.stringify(results,null,2));console.log(results);
})().catch(e=>{console.error(e);process.exitCode=1});
