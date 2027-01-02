'use strict';
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--disable-background-networking','--proxy-server=http://127.0.0.1:1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const errors=[],external=[],url=pathToFileURL(path.join(__dirname,'index.html')).href;
 for(const mobile of [false,true]){
  const c=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}});
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});await p.goto(url);
  const click=async id=>mobile?p.locator(id).tap():p.locator(id).click();
  assert(await p.locator('[data-level="1"]').isDisabled());
  const other=await c.newPage();await other.goto(url);await other.evaluate(()=>{localStorage.setItem('timebreak-unlocked','5');localStorage.setItem('timebreak-seen','1')});await other.close();await p.bringToFront();
  await click('#help');await click('#primary');assert.equal(await p.locator('#overlay').getAttribute('data-type'),'menu');
  assert(!(await p.locator('[data-level="1"]').isDisabled()));assert(!(await p.locator('[data-level="5"]').isDisabled()));
  await click('[data-level="5"]');assert(await p.locator('#overlay').isHidden());assert.match(await p.locator('#stage').textContent(),/^STAGE 06/);
  const prior=await p.locator('#timeline').textContent();if(mobile){await click('#phaseBtn')}else await p.keyboard.press('q');
  await p.waitForFunction(before=>document.querySelector('#timeline').textContent!==before,prior);
  await click('#pause');await click('#returnMenu');assert.equal(await p.locator('#overlay').getAttribute('data-type'),'menu');assert.equal(await p.evaluate(()=>localStorage.getItem('timebreak-unlocked')),'5');assert(!(await p.locator('[data-level="5"]').isDisabled()));
  console.log((mobile?'Mobile touch':'Desktop keyboard')+' refreshed shared stage unlock, actual sixth-stage play/phase and retained stage select PASS');await c.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
