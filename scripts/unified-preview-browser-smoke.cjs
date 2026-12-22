/* Disposable browser checks: no external requests, real accounts, payment or provider calls. */
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { setTimeout: wait } = require('node:timers/promises');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:3287';
async function ready() {
  for(let i=0;i<40;i++) { try { if((await fetch(base)).ok)return; } catch{} await wait(500); }
  throw Error('Disposable preview did not start');
}
(async()=>{
  const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3287'],{stdio:'inherit'});
  let browser;
  try {
    await ready();
    browser=await chromium.launch({headless:true});
    const context=await browser.newContext({viewport:{width:1200,height:900}});
    await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
    const page=await context.newPage();page.setDefaultTimeout(15000);
    await page.goto(base);
    for(const name of ['Academic education','AYO learning companion','Financial education','Language academy','Professional education','Human tutoring']) await page.getByRole('heading',{name,exact:true}).first().waitFor();
    console.log('PASS six learning entry points');
    const headers={'Content-Type':'application/json'};
    const checkout=await context.request.post(base+'/api/stripe/academy-purchase-checkout',{headers,data:{academyId:'financial-literacy'}});
    assert.equal(checkout.status(),401);
    const certificate=await context.request.get(base+'/api/ai-tutor-preview/professional/certificates?studentId=00000000-0000-4000-8000-000000000001');
    assert.equal(certificate.status(),404);
    console.log('PASS anonymous checkout rejected and professional certificate pilot disabled');
    await page.goto(base+'/academic-preview');
    await page.getByLabel('Education stage').selectOption('university');
    await page.getByLabel('Subject').selectOption('mathematics');
    await page.getByRole('button',{name:'Save practice history on this device'}).click();
    await page.getByRole('button',{name:'Practise this topic'}).click();
    await page.getByRole('button',{name:'60%',exact:true}).click();
    await page.getByRole('button',{name:'See results'}).click();
    await page.getByText('Practice complete · 1 of 1 correct').waitFor();
    await page.reload();
    await page.getByLabel('Education stage').selectOption('university');
    await page.getByLabel('Subject').selectOption('mathematics');
    await page.getByText('Interpreting conditional probability: 1/1 on latest topic practice').waitFor();
    await page.getByRole('button',{name:'Clear and stop saving practice history'}).click();
    await page.getByText('Saved practice history removed.').waitFor();
    assert.equal(await page.evaluate(()=>localStorage.getItem('fountainprep:device-practice:v1:study:academic-university-mathematics')),null);
    console.log('PASS academic lesson, grading, device persistence and removal');
    await page.goto(base+'/ai-tutor-preview/unified?learn=language&language=spanish');
    await page.getByText('Structured lessons',{exact:true}).click();
    await page.getByRole('button',{name:'Start foundation course',exact:true}).click();
    await page.getByRole('button',{name:'Next lesson',exact:true}).click();
    await page.getByRole('button',{name:'Practise this lesson with AYO'}).waitFor();
    console.log('PASS language lesson navigation');
    await page.goto(base+'/ai-tutor-preview/unified?learn=professional');
    await page.getByRole('heading',{name:'Workplace knowledge check'}).waitFor();
    await page.getByRole('button',{name:'Practise this topic'}).click();
    await page.getByRole('button',{name:'Identify the intended grain and verify why IDs repeat'}).click();
    await page.getByRole('button',{name:'See results'}).click();
    await page.getByText('Practice complete · 1 of 1 correct').waitFor();
    console.log('PASS professional practice grading');
    await page.goto(base+'/interview-centre');
    await page.getByLabel('Session length').selectOption('3');
    await page.getByLabel('Automatically read questions aloud').uncheck();
    await page.getByRole('button',{name:'Start interview'}).click();
    for(let i=0;i<3;i++){await page.getByLabel('Optional answer notes').fill('Synthetic test response');await page.getByRole('button',{name:i===2?'Finish interview':'Next question'}).click();}
    await page.getByRole('heading',{name:'Interview complete'}).waitFor();
    console.log('PASS mock interview completion');
    await page.goto(base+'/login');
    await page.getByRole('heading',{name:'Welcome back to your learning centre.'}).waitFor();
    console.log('PASS login hydrated, without network authentication');
    await context.close();
    console.log('ALL DISPOSABLE BROWSER CHECKS PASSED');
  } finally { if(browser)await browser.close();server.kill(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
