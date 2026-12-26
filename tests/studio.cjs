// Run with Playwright installed and the docs directory served over HTTP.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.LAB_URL || 'http://127.0.0.1:3000/studio/';
async function verify(browser){
  const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
  page.setDefaultTimeout(6500);
  const errors=[];
  page.on("pageerror",err=>{errors.push(err.message);console.error(err.message)});
  page.on('response',r=>{if(!r.ok()&&r.status()>=400)errors.push(r.url())});
  const click=selector=>page.locator(selector).click();
  const text=label=>page.getByRole('button',{name:label,exact:true}).click();
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('hx.studio.v2')));
  const station=async n=>{
    await page.goto(base+'#station-'+n);
    await page.waitForFunction(n=>c===n-1,n);
  };
  const accept=async()=>{
    await click('.submit');
    await page.waitForSelector('.feedback.good');
    await click('.submit');
  };
  const dial=async(key,value)=>{
    await page.locator('#dial'+key).fill(String(value));
  };
  const sort=async targets=>{
    for(let n=0;n<targets.length;n++){
      const id=await page.locator('.pending .picked').getAttribute('data-from');
      await click('[data-to="bin'+targets[id]+'"]');
    }
  };
  await page.goto(new URL('../',base).href);
  await click('.course-doors a');
  await page.waitForSelector('.home');
  await click('.game-entry');
  if(!await page.locator('#sheet').isVisible())console.log('Missing menu',await page.locator('body').innerText(),errors);
  await text('自由练习');
  const firstBin=page.locator('.case-bin').first();
  await page.locator('.docket').dragTo(firstBin);
  assert.ok(await firstBin.isDisabled()||await firstBin.evaluate(el=>el.classList.contains('sent')));
  await click('.mtitle button');
  await click('.game-entry');
  await click('#sheet .primary');
  await text('暂停');
  await text('继续');
  for(let n=0;n<8;n++){
    await page.waitForFunction(n=>document.querySelector('.combo b')?.textContent==='工单 '+n+' / 8',n+1);
    for(let key=1;key<=4&&!await page.locator('.case-bin.sent').count();key++)await page.keyboard.press(String(key));
  }
  await page.waitForSelector('.dispatch details');
  await click('.mtitle button');
  assert.deepEqual((await state()).credit,{});
  console.log('Arcade round OK');

  await station(4);
  await text('294 nm');
  await click('.submit');
  await page.waitForSelector('.feedback.bad');
  await text('283 nm');
  await accept();
  await text('对照品试运行');
  await page.waitForFunction(()=>!frame);
  await dial('N',3200);
  await text('对照品试运行');
  await accept();
  await text('连续进样 · 3 支');
  await page.locator('.qc-row').first().click();
  await accept();
  await page.waitForSelector('.reward');
  assert.deepEqual((await state()).credit,{});
  await click('.reward button');
  await click('.collection .collected');
  await text('重返实验台');
  await click('.finish > .recap:first-of-type');
  await click('.retry-step');
  await click('.nudge:last-of-type');
  assert.equal((await state()).study.runs['3-1'].drafts[0].w,261);
  await click('[aria-label="测试模式"]');
  assert.equal(await page.locator('.guide-cue').count(),0);
  await text('294 nm');
  await click('.submit');
  await text('283 nm');
  await accept();
  assert.equal((await state()).credit['3.0'],0);
  await click('[aria-label="学习模式"]');
  await page.reload();
  assert.equal(await page.inputValue('#dialw'),'261');
  console.log('Practice retry, persistence and first-attempt scoring OK');

  await station(5);
  await click('.filmobj');
  await dial('gain',95);
  await accept();
  await click('[aria-label="比对 JNK"]');
  await accept();
  await sort([0,0,2,1,1]);
  await accept();
  await station(6);
  for(const i of [0,1,2,3,0,2])await page.locator('.hx-case').nth(i).click();
  await accept();
  await sort([1,0,2]);
  await accept();
  await station(7);
  await page.locator('nav button').last().click();
  for(const label of ['并用药','过敏史','处置经过'])await page.locator('.paper button').filter({hasText:label}).click();
  await accept();
  await page.reload();
  for(let step=0;step<2;step++){
    for(let i=0;i<4;i++)await click('[data-from="'+i+'"]');
    await accept();
  }
  await page.waitForSelector('.reward');
  assert.deepEqual((await state()).credit,{'3.0':0});
  console.log('Stations 4–7, out-of-order practice and study awards OK');

  await page.setViewportSize({width:1366,height:768});
  await station(3);
  await click('[data-compare]');
  assert.equal(await page.locator('.brew-compare article').count(),4);
  await click('.mtitle button');
  await click('[data-order="0"]');
  await click('[data-device="0"]');
  await click('[data-hours="24"]');
  await click('[data-start]');
  await click('[data-release]');
  await click('[data-jar="0"]');
  await page.waitForFunction(()=>S.amounts[0]>=100);
  if(await page.evaluate(()=>S.feed===0))await click('[data-port="1"]');
  await click('[data-jar="1"]');
  await page.waitForFunction(()=>j===1);
  await page.reload();
  assert.equal((await state()).extract.practice[0].steps.length,1);
  assert.deepEqual((await state()).credit,{'3.0':0});
  console.log('Extraction loading, split and recovery OK');

  for(const [step,device] of [[1,1],[2,2],[3,1],[4,1],[5,2]]){
    if(step===2){
      await click('[data-tare]');
      await click('[data-preset]');
      await click('[data-move]');
    }
    await click('[data-device="'+device+'"]');
    if(step===1||step===5)await click('[data-preset]');
    await click('[data-start]');
    await click('[data-release]');
  }
  await page.waitForSelector('[data-ending="gold"]');
  await click('.brew-actions .primary');
  await page.waitForSelector('#batch');
  assert.equal(await page.inputValue('#batch'),'0');
  assert.equal((await state()).product,null);
  await station(1);
  await page.locator('.topic').filter({hasText:'肠道屏障'}).click();
  const load=async ids=>{for(const id of ids)await click('[data-from="'+id+'"]')};
  await load([0]);await accept();
  await load([4,1]);await text('交换位置');await accept();
  await load([0,1]);await accept();
  await text('记录并切换');await text('记录并切换');await text('记录当前读数');
  await accept();
  await station(2);
  await text('全峰扫描');
  await click('.chips button:first-child');
  await accept();
  await load([2]);await dial('shift',-12);await accept();
  for(const d of [58,29,18,78]){
    await dial('lens',d);await click('.toolbar button.active');
  }
  await load([3]);
  await accept();
  await click('.reward button');
  assert.equal(await page.locator('.collection .collected').count(),7);
  await click('.mtitle button');
  assert.deepEqual((await state()).credit,{'3.0':0});
  console.log('Full preparation, sample handoff, stations 1–2 and all seven rewards OK');
  await page.reload();
  for(const width of [360,768,1366]){
    await page.setViewportSize({width,height:800});
    const issues=await page.evaluate(()=>{
      const issues=[];
      for(const i of [0,1,3,4,5,6]){
        c=i;
        const routes=i===0?7:i===3?4:1;
        for(let k=0;k<routes;k++){
          openRun(k);
          R.ready=true;
          for(let l=0;l<chapters[i][4].length;l++){
            jump(l);
            const cue=app.querySelector('.guide-cue');
            const sim=app.querySelector('.sim');
            if(!sim||(!review()&&!cue)||app.innerText.includes('undefined')||
              document.body.scrollWidth>innerWidth+1||sim.scrollWidth>sim.clientWidth+1)
              issues.push([i+1,k,l+1,innerWidth,sim?.scrollWidth,sim?.clientWidth]);
          }
        }
      }
      return issues;
    });
    assert.deepEqual(issues,[]);
    console.log('Route and step layout sweep OK at',width);
  }
  // Existing v2 exam scores and extraction practice orders survive the upgrade.
  const legacy={credit:{'3.0':5},last:3,active:[0,0,0,0,0,0,0],notes:{3:'既有记录'},
    runs:{'3-0':{steps:[{log:['✓ 294 nm'],explain:'测试结果',w:294}],pos:1,ready:true,live:{N:4500}}},
    extract:{mode:'study',desk:false,practice:{0:{steps:[],live:{version:2,device:0,setting:24}}}}};
  await page.evaluate(old=>localStorage.setItem('hx.studio.v2',JSON.stringify(old)),legacy);
  await page.goto(base);
  await page.reload();
  await station(3);
  assert.equal(await page.inputValue('#dialsetting'),'24');
  await station(4);
  await click('[aria-label="测试模式"]');
  assert.equal(await page.inputValue('#dialN'),'4500');
  await click('[aria-label="测试记录"]');
  assert.match(await page.locator('#sheet').innerText(),/既有记录/);
  assert.deepEqual((await state()).credit,legacy.credit);
  await page.locator('#sheet .primary').click();
  await page.locator('#person input').first().fill('研习测试');
  await page.locator('#person input').last().fill('HX000');
  const report=page.waitForEvent('download');
  await page.locator('#person button').click();
  const path=await (await report).path();
  const exported=require('node:fs').readFileSync(path,'utf8');
  assert.match(exported,/既有记录/);
  assert.match(exported,/得分 5\/100/);
  assert.doesNotMatch(exported,/24 h/);
  assert.deepEqual(errors,[]);
  console.log('Existing v2 exam and extraction records OK');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{await verify(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
