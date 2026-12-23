import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base='http://127.0.0.1:5173/global-conglomerate-/';
await fs.mkdir('../qa',{recursive:true});
await page.goto(base,{waitUntil:'networkidle'});
await page.screenshot({path:'../qa/home-desktop.png',fullPage:true});
for(const width of [1440,768,390,320]){
 await page.setViewportSize({width,height:900});
 for(const route of ['','catalogue','product/gazebo','specials','about','contact','quotation','admin','not-a-page']){
  await page.goto(base+'#/'+route,{waitUntil:'networkidle'});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
  assert.ok(!overflow,`Horizontal overflow: ${width} ${route}`);
  assert.ok(await page.locator('h1').count(),`Missing page heading ${route}`);
  const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src));assert.deepEqual(broken,[],`Broken images ${route}`);
 }
 console.log(`Responsive routes passed at ${width}px`);
}
await page.setViewportSize({width:390,height:844});await page.goto(base,{waitUntil:'networkidle'});await page.screenshot({path:'../qa/home-mobile.png',fullPage:true});
await page.getByRole('button',{name:'Open menu',exact:true}).click();await page.locator('nav').getByRole('link',{name:'Catalogue',exact:true}).click();
await page.getByRole('searchbox',{name:'Search products'}).fill('gazebo');await expect(page.locator('.product-card')).toHaveCount(1);
await page.getByRole('button',{name:'Add Branded gazebo to quotation'}).click();
await page.goto(base+'#/quotation',{waitUntil:'networkidle'});await page.getByLabel('Your name').fill('QA Client');await page.getByLabel('Email address').fill('client@example.com');await page.getByLabel('Tell us about your project').fill('Two branded gazebos for an event');await page.getByRole('spinbutton',{name:'Quantity for Branded gazebo'}).fill('2');await page.getByRole('button',{name:'Prepare my enquiry'}).click();
const href=await page.getByRole('link',{name:'Continue to WhatsApp'}).getAttribute('href');assert.match(decodeURIComponent(href),/Branded gazebo — quantity: 2/);assert.match(decodeURIComponent(href),/client@example.com/);assert.match(href,/wa.me\/26774169179/);
await page.screenshot({path:'../qa/quotation-mobile.png',fullPage:true});
await page.reload({waitUntil:'networkidle'});assert.equal(await page.getByRole('spinbutton',{name:'Quantity for Branded gazebo'}).inputValue(),'2');
await page.getByRole('button',{name:'Remove Branded gazebo'}).click();assert.ok(await page.getByText('Your list is ready for ideas.').isVisible());
assert.deepEqual(errors,[]);console.log('Navigation, search, quotation channel encoding and list persistence passed. No browser errors.');await browser.close();
