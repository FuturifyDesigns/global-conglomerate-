import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1440,height:1000}});await page.goto('http://127.0.0.1:5173/global-conglomerate-/',{waitUntil:'networkidle'});
for(let y=0;y<await page.locator('body').evaluate(el=>el.scrollHeight);y+=650){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(100);}
await page.waitForTimeout(800);
const hidden=await page.locator('.product-card,.category-card,.special-card').evaluateAll(nodes=>nodes.filter(n=>{const r=n.parentElement;return getComputedStyle(r).opacity==='0'||getComputedStyle(r).visibility==='hidden';}).length);assert.equal(hidden,0,'GSAP left a card hidden after scrolling');
for(const image of await page.locator('img').all()){await expect(image).toHaveJSProperty('complete',true);assert.ok(await image.evaluate(i=>i.naturalWidth>0));}
await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'../qa/home-desktop.png',fullPage:true});
await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:5173/global-conglomerate-/',{waitUntil:'networkidle'});for(let y=0;y<await page.locator('body').evaluate(el=>el.scrollHeight);y+=650){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(100);}await page.waitForTimeout(800);await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'../qa/home-mobile.png',fullPage:true});console.log('GSAP scroll reveals and lazy-loaded images verified; final desktop/mobile screenshots captured.');await browser.close();
