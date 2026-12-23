import fs from 'node:fs/promises';
import {seedProducts,seedSpecials} from '../src/data.js';
const quote=value=>`'${JSON.stringify(value).replaceAll("'","''")}'::jsonb`;
const rows=(table,items)=>`insert into public.${table} (id,data) values\n${items.map(p=>`('${p.id}',${quote(p)})`).join(',\n')}\non conflict (id) do nothing;\n`;
await fs.mkdir('supabase',{recursive:true});
await fs.writeFile('supabase/seed.sql','-- Initial catalogue from supplied Global Conglomerate files.\n-- Existing entries are preserved.\n'+rows('products',seedProducts)+'\n'+rows('specials',seedSpecials));
console.log(`Seed: ${seedProducts.length} products, ${seedSpecials.length} collections.`);
