import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import sharp from 'sharp';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const base=process.env.CATALOGUE_TEST_URL||'http://127.0.0.1:5173/global-conglomerate-/';
const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto(base,{waitUntil:'networkidle'});await expect(page.locator('.brand .logo-wordmark')).toHaveJSProperty('complete',true);assert.ok(await page.locator('.brand .logo-wordmark').evaluate(i=>i.naturalWidth>0));
 await expect(page.locator('.brand-marquee')).toHaveCount(1);await expect(page.locator('.whatsapp-float .whatsapp-icon path')).toHaveCount(1);
 const path=page.locator('.scroll-artwork [data-draw]').first();await page.waitForTimeout(750);const initial=await path.evaluate(el=>Number.parseFloat(getComputedStyle(el).strokeDashoffset));
 await page.evaluate(()=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*.7));await page.waitForTimeout(950);const down=await path.evaluate(el=>Number.parseFloat(getComputedStyle(el).strokeDashoffset));
 await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(950);const back=await path.evaluate(el=>Number.parseFloat(getComputedStyle(el).strokeDashoffset));
 assert.ok(down<initial*.6,`Artwork did not draw: ${initial} -> ${down}`);assert.ok(back>down+initial*.4,`Artwork did not retract: ${down} -> ${back}`);
 const pause=page.getByRole('button',{name:'Pause product marquee'});await pause.scrollIntoViewIfNeeded();await pause.click();await expect(page.getByRole('button',{name:'Resume product marquee'})).toHaveAttribute('aria-pressed','true');assert.equal(await page.locator('.marquee-track').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
 await page.mouse.move(10,10);await page.getByRole('button',{name:'Resume product marquee'}).click();await page.mouse.move(10,10);assert.equal(await page.locator('.marquee-track').evaluate(el=>getComputedStyle(el).animationPlayState),'running');
 assert.ok((await page.locator('.product-photo .visual').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).mixBlendMode))).every(mode=>mode==='darken'));
 await fs.mkdir('../qa',{recursive:true});
 for(const width of [1440,768,390,320]){await page.setViewportSize({width,height:900});await page.goto(base,{waitUntil:'networkidle'});for(let y=0;y<await page.locator('body').evaluate(el=>el.scrollHeight);y+=650){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(90);}await page.waitForTimeout(800);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`Overflow at ${width}`);await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(750);if(width===1440||width===390)await page.screenshot({path:`../qa/brand-home-${width}.png`,fullPage:true});}
 await page.goto(base+'#/catalogue?category=gifts',{waitUntil:'networkidle'});await expect(page.locator('.brand-marquee')).toHaveCount(1);await expect(page.locator('.scroll-artwork')).toHaveCount(1);await page.screenshot({path:'../qa/brand-catalogue-mobile.png',fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base,{waitUntil:'networkidle'});assert.equal(await page.locator('.marquee-track').evaluate(el=>getComputedStyle(el).animationName),'none');assert.equal(await page.locator('.scroll-artwork [data-draw]').first().evaluate(el=>getComputedStyle(el).strokeDashoffset),'0px');
 assert.equal((await page.request.get(base+'favicon.ico')).status(),200);assert.equal((await page.request.get(base+'branding/icon-32.png')).status(),200);
 for(const file of ['public/branding/global-mark.webp','public/branding/global-wordmark.webp','public/branding/icon-32.png','public/products/christmas-collection.webp','public/products/church-collection.webp']){const meta=await sharp(file).metadata();assert.ok(meta.hasAlpha,`Missing transparency ${file}`);}
 assert.deepEqual(errors,[]);console.log('Brand checks passed: scroll draw/retract, marquee pause/resume, reduced motion, WhatsApp artwork, transparent logo/favicon and mobile/desktop overflow.');
}finally{await browser.close();}
