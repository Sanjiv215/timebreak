import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),qa=path.join(root,'qa-output-final','browser');fs.mkdirSync(qa,{recursive:true});
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'@playwright/test');
const allowed=new Set(['index.html','game.js','phase-model.js','timebreak-world.js','timebreak-core.js','render-lab.js','webgl-pipeline.js','blender-meshes.js','timebreak-audio.js','reliability.js','campaign-visual.js']);
const server=http.createServer((req,res)=>{let n=req.url==='/'?'index.html':req.url.slice(1);if(!allowed.has(n)){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':n.endsWith('.html')?'text/html':'application/javascript','Cache-Control':'no-store'});res.end(fs.readFileSync(path.join(root,n)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--proxy-server=http://127.0.0.1:1','--proxy-bypass-list=localhost;127.0.0.1;[::1]','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const sizes=[[360,640,true],[390,844,true],[844,390,true],[768,1024,true],[1024,768,true],[1280,720,false],[1280,900,false],[1920,1080,false],[2560,1440,false],[3840,2160,false]];
 const results=[];
 for(let [width,height,touch]of sizes.filter(([w,h])=>!process.env.ONLY_SIZE||process.env.ONLY_SIZE.split(',').includes(w+'x'+h))){
  let ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?2:1,isMobile:touch,hasTouch:touch});
  let page=await ctx.newPage(),errors=[],external=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url())});
  await page.addInitScript(()=>{window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>window.__testPad?[window.__testPad]:[]})});
  const start=Date.now();await page.goto(url);await page.getByRole('button',{name:/START FRACTURE/}).waitFor();
  assert.equal(await page.locator('#stageSelect button:disabled').count(),3);await page.locator('#primary').click();await page.locator('#eyebrow').getByText('FIELD MANUAL').waitFor();await page.locator('#primary').click();
  await page.waitForFunction(()=>document.getElementById('overlay').hidden&&document.getElementById('scene').width>0);
  await page.waitForTimeout(220);const startupMs=Date.now()-start;
  let measure=await page.evaluate(()=>{const c=document.querySelector('canvas'),g=c.getContext('webgl'),rect=c.getBoundingClientRect(),touch=getComputedStyle(document.querySelector('.touch')).display!=='none';return {w:c.width,h:c.height,cssw:rect.width,cssh:rect.height,scrollX:document.documentElement.scrollWidth,scrollY:document.documentElement.scrollHeight,dpr:devicePixelRatio,touch,gl:g?.getParameter(g.VERSION),error:g?.getError(),stage:document.querySelector('#stage').textContent,renderer:g?.getParameter(g.RENDERER)}});
  assert(measure.gl,JSON.stringify(measure));assert.equal(measure.error,0);assert(measure.w*measure.h<=1710000,JSON.stringify(measure));assert(measure.scrollX<=width+2,JSON.stringify(measure));assert(measure.scrollY<=height+4,JSON.stringify(measure));assert(Math.abs(measure.w/measure.h-measure.cssw/measure.cssh)<.025,JSON.stringify(measure));
  if(touch){assert(measure.touch);await page.locator('#phaseBtn').tap();await page.locator('#timeline').getByText('ECHO').waitFor();await page.locator('#actBtn').tap()}
  else{await page.keyboard.press('q');await page.locator('#timeline').getByText('ECHO').waitFor();await page.keyboard.press('Space')}
  await page.waitForTimeout(120);await page.locator('#pause').click();assert.equal(await page.locator('#eyebrow').textContent(),'TIME HELD');await page.locator('#primary').click();
  // Simulate standard Gamepad API input, not physical controller testing.
  if(width===1280&&height===720){const scoreBefore=Number(await page.locator('#score').textContent());await page.keyboard.down('w');await page.waitForTimeout(600);await page.keyboard.up('w');assert(Number(await page.locator('#score').textContent())>scoreBefore,'movement score did not advance');await page.evaluate(()=>{window.__testPad={connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};window.__testPad.buttons[2].pressed=true});await page.locator('#timeline').getByText('ORIGIN').waitFor();await page.evaluate(()=>window.__testPad=null)}
  assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(external.length,0,JSON.stringify(external));
  if([390,844,1280,1920].includes(width))await page.screenshot({path:path.join(qa,width+'x'+height+'.png')});
  let frameMs=null;if((width===1280&&height===720)||(width===390&&height===844)){frameMs=await page.evaluate(()=>new Promise(r=>{let t=[],n=0;function f(now){t.push(now);if(++n===26)r((t.at(-1)-t[18])/7);else requestAnimationFrame(f)}requestAnimationFrame(f)}));}const steady=await page.evaluate(()=>{let c=document.getElementById('scene');return{w:c.width,h:c.height}});assert(steady.w*steady.h<=1710000);results.push({width,height,touch,startupMs,headlessSoftwareFrameIntervalMs:frameMs,steady,...measure});console.log('PASS',width,height,JSON.stringify({...measure,startupMs,frameMs,steady}));
  if(width===1280&&height===720){await page.evaluate(()=>{localStorage.setItem('timebreak-unlocked','4');localStorage.setItem('timebreak-seen','1')});for(let i=1;i<4;i++){await page.reload();await page.locator('#stageSelect button').nth(i).click();await page.waitForFunction(i=>document.getElementById('stage').textContent.startsWith('STAGE '+String(i+1).padStart(2,'0')+' ·'),i);await page.keyboard.press('q');await page.locator('#timeline').getByText('ECHO').waitFor();await page.screenshot({path:path.join(qa,'stage'+(i+1)+'-desktop.png')});assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS stage selector browser stage',i+1);}}
  await ctx.close();
 }
 fs.writeFileSync(path.join(qa,process.env.ONLY_SIZE?'results-'+process.env.ONLY_SIZE.replaceAll(',','_')+'.json':'results.json'),JSON.stringify(results,null,2));
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
