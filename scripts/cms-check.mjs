// UI integration test using an intercepted Supabase API. No live project used.
// Start a Vite server on 5174 with the test URL/key shown in README.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {seedProducts,seedSpecials} from '../src/data.js';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
let products=seedProducts.slice(0,3).map(p=>({id:p.id,data:p})),specials=seedSpecials.slice(0,1).map(p=>({id:p.id,data:p}));
let staff=true,uploads=0;
const user={id:'11111111-1111-4111-8111-111111111111',email:'staff@example.com',aud:'authenticated',role:'authenticated',created_at:new Date().toISOString()};
await page.route('https://catalogue-test.supabase.co/**',async route=>{
 const req=route.request(),url=new URL(req.url()),method=req.method();const json=data=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 if(method==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
 if(url.pathname.includes('/auth/v1/token'))return json({access_token:'test-access-token',refresh_token:'test-refresh-token',expires_in:3600,token_type:'bearer',user});
 if(url.pathname.includes('/auth/v1/user'))return json(user);
 if(url.pathname.includes('/auth/v1/logout'))return json({});
 if(url.pathname.includes('/rest/v1/app_admins'))return json(staff?[{user_id:user.id}]:[]);
 if(url.pathname.includes('/storage/v1/object/catalogue-images/')){uploads++;return json({Key:'catalogue-images/test.webp'});}
 const table=url.pathname.endsWith('/products')?'products':url.pathname.endsWith('/specials')?'specials':null;
 if(table){let rows=table==='products'?products:specials;if(method==='GET')return json(rows);if(method==='POST'){const body=req.postDataJSON();for(const row of Array.isArray(body)?body:[body]){const i=rows.findIndex(p=>p.id===row.id);if(i>=0)rows[i]=row;else rows.push(row);}return route.fulfill({status:201,body:''});}if(method==='DELETE'){const id=url.searchParams.get('id').slice(3);rows=rows.filter(p=>p.id!==id);if(table==='products')products=rows;else specials=rows;return route.fulfill({status:204});}}
 return json([]);
});
if(page.routeWebSocket)await page.routeWebSocket('wss://catalogue-test.supabase.co/**',ws=>ws.close());
await page.goto('http://127.0.0.1:5174/global-conglomerate-/#/admin',{waitUntil:'networkidle'});
await page.getByLabel('Email',{exact:true}).fill('staff@example.com');await page.getByLabel('Password',{exact:true}).fill('mock-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page.getByRole('heading',{name:'Catalogue studio.'})).toBeVisible();
await page.getByRole('button',{name:'Add product',exact:true}).click();
await page.getByLabel('Product name',{exact:true}).fill('CMS test product');await page.getByLabel('Unique ID',{exact:true}).fill('cms-test');await page.getByLabel('Description',{exact:true}).fill('A temporary test product');await page.getByLabel('Product details (one per line)').fill('One detail\nAnother detail');await page.getByLabel('Guide price (BWP)').fill('42');await page.locator('input[type=file]').setInputFiles('public/products/mug.webp');await expect(page.getByText('Image uploaded. Save to publish it.')).toBeVisible();assert.equal(uploads,1);
await page.getByRole('button',{name:'Save & publish',exact:true}).first().click();await expect(page.getByText('Published. The catalogue will update across connected browsers.')).toBeVisible();assert.equal(products.find(p=>p.id==='cms-test').data.price,42);assert.ok(products.find(p=>p.id==='cms-test').data.image.src.startsWith('https://'));
await page.getByLabel('Published',{exact:true}).uncheck();await page.getByRole('button',{name:'Save & publish',exact:true}).first().click();await expect.poll(()=>products.find(p=>p.id==='cms-test').data.active).toBe(false);
await page.getByRole('button',{name:'Delete entry'}).click();await page.getByRole('button',{name:'Confirm delete'}).click();await expect.poll(()=>products.some(p=>p.id==='cms-test')).toBe(false);
await page.getByRole('button',{name:/Specials \(/}).click();await page.getByRole('button',{name:'Add special',exact:true}).click();await page.getByLabel('Special title',{exact:true}).fill('CMS test collection');await page.getByLabel('Unique ID',{exact:true}).fill('cms-collection');await page.getByLabel('Description',{exact:true}).fill('A temporary collection');await page.getByLabel('Starts at (local time)').fill('2026-12-01T08:00');await page.getByLabel('Ends at (local time)').fill('2027-01-01T08:00');await page.getByLabel('Branded T-shirt',{exact:true}).check();await page.getByRole('button',{name:'Save & publish',exact:true}).first().click();await expect.poll(()=>specials.some(s=>s.id==='cms-collection')).toBe(true);assert.deepEqual(specials.find(s=>s.id==='cms-collection').data.productIds,['custom-t-shirt']);assert.ok(specials.find(s=>s.id==='cms-collection').data.endsAt);
await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();staff=false;
await page.getByLabel('Email',{exact:true}).fill('staff@example.com');await page.getByLabel('Password',{exact:true}).fill('mock-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page.getByRole('heading',{name:'Staff permission required.'})).toBeVisible();
console.log('Mocked CMS UI: sign-in, staff gate, create/edit/hide/delete product, image upload, dated collection and sign-out passed. Live database RLS still requires the real project.');await browser.close();
