import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {seedProducts,seedSpecials,categories} from '../src/data.js';
import {visibleSpecials,filterProducts,quoteMessage} from '../src/utils.js';
test('catalogue identities, categories, images and collection references are valid',()=>{
 const ids=new Set();for(const p of seedProducts){assert.ok(!ids.has(p.id),`Duplicate ${p.id}`);ids.add(p.id);assert.ok(categories.some(c=>c.id===p.category));assert.ok(p.name&&p.description&&p.specs.length);assert.ok(p.price===null||p.price>=0);if(p.image)assert.ok(fs.existsSync('public/'+p.image.src),p.image.src);}
 for(const s of seedSpecials)for(const id of s.productIds)assert.ok(ids.has(id),`Missing special product ${id}`);
});
test('search respects category, publication and special membership',()=>{const fixture=[{...seedProducts[0],active:false},{...seedProducts[1],active:true}];assert.deepEqual(filterProducts(fixture,{search:'polo'}).map(p=>p.id),['polo-shirt']);assert.equal(filterProducts(fixture,{category:'gifts'}).length,0);assert.equal(filterProducts(fixture,{collectionIds:['custom-t-shirt']}).length,0);assert.deepEqual(filterProducts([{...seedProducts[1],specs:undefined,active:true}],{search:'polo'}).map(p=>p.id),['polo-shirt']);});
test('special scheduling includes boundaries and excludes expired and hidden entries',()=>{const now=new Date('2026-12-23T12:00:00Z');const fixture=[{id:'live',active:true,startsAt:now.toISOString(),endsAt:now.toISOString()},{id:'hidden',active:false},{id:'future',active:true,startsAt:'2027-01-01'},{id:'expired',active:true,endsAt:'2026-12-22'},{id:'open',active:true}];assert.deepEqual(visibleSpecials(fixture,now).map(s=>s.id),['live','open']);});
test('quotation message keeps product quantities, contact details and requirements',()=>{const message=quoteMessage([{name:'Gazebo',quantity:2},{name:'Polo shirt',quantity:40}],{name:'Test Client',email:'client@example.com',phone:'74169179',company:'Acme',deadline:'2027-01-15',message:'Blue; front embroidery'});assert.match(message,/Gazebo — quantity: 2/);assert.match(message,/Polo shirt — quantity: 40/);assert.match(message,/client@example.com/);assert.match(message,/Blue; front embroidery/);assert.match(decodeURIComponent(encodeURIComponent(message)),/Test Client/);});
