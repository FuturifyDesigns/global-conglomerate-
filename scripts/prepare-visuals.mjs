import fs from 'node:fs/promises';
import sharp from 'sharp';
const groups={
flags:[3,1,'telescopic-banner curvehead-banner sharkfin-banner'],
banners:[3,3,'roll-up-banner gazebo teardrop-banner director-chair table-cloth a-frame-banner banner-wall pop-up-banner patio-umbrella'],
clothing:[4,3,'custom-t-shirt polo-shirt hoodie sweatshirt branded-jacket sleeveless-body-warmer padded-jacket fleece-jacket bomber-jacket sublimated-shirt custom-bucket-hat cap'],
gifts:[4,3,'mug tumbler pen keyholder wristband lanyard usb-drive hand-umbrella notebook award tote-bag backpack'],
signage:[3,3,'pvc-banner vehicle-magnetics vehicle-branding abs-board chromadek-sign perspex-sign correx-board canvas-print stamp'],
accessories:[4,3,'shoulder-bag waist-bag drawstring-bag safari-hat straw-hat scarves ties safety-vest overalls reflective-jacket helmet safety-goggles'],
extras:[4,3,'counter-table brochure-stand x-frame lunch-case lighter usb-drive-white bucket-hat straw-hat-alt sublimated-vest gift-hamper corporate-shirt scarves-alt'],
services:[3,3,'work-gloves embroidery sublimation screen-printing dtf-print large-format helmet-alt safety-goggles-alt work-shirt'],
church:[3,3,'church-shirt church-bucket church-vest church-cap church-lanyard church-wristband church-pen church-shirt-detail church-wristband-detail'],
'print-one':[4,3,'water-bottle vinyl-transfer business-cards flyers brochures posters letterheads saddle-stitch-books glue-bound-books wiro-comb-bound-books header-cards office-books'],
'print-two':[4,3,'pads envelopes foiling company-folders calendars diaries vouchers product-wobblers catalogues menus continuous-stationery door-mirror-hangers'],
'print-three':[2,1,'labels-stickers name-badges']};
const manifest={products:{},replacements:{},pages:{},about:{}};
await fs.mkdir('public/media/products',{recursive:true});await fs.mkdir('public/media/pages',{recursive:true});
for(const [name,[cols,rows,list]] of Object.entries(groups)){
 let file=`public/media/sources/cutout-${name}.png`;try{await fs.access(file);}catch{file=`public/media/sources/${name}-alpha.png`;try{await fs.access(file);}catch{file=`public/media/sources/${name}.png`;}}
 const {width,height}=await sharp(file).metadata();
 for(const [i,id] of list.split(' ').entries()){
  const left=Math.round(i%cols*width/cols),right=Math.round((i%cols+1)*width/cols),top=Math.round(Math.floor(i/cols)*height/rows),bottom=Math.round((Math.floor(i/cols)+1)*height/rows);
  const cell=await sharp(file).extract({left,top,width:right-left,height:bottom-top}).toBuffer(); const buffer=await sharp(cell).trim().resize(560,560,{fit:'contain',background:{r:255,g:255,b:255,alpha:0}}).extend({top:40,bottom:40,left:40,right:40,background:{r:255,g:255,b:255,alpha:0}}).webp({quality:88,alphaQuality:100}).toBuffer();
  await fs.writeFile(`public/media/products/${id}.webp`,buffer);const image={src:`media/products/${id}.webp`,rect:[0,0,100,100]};manifest.products[id]=image;manifest.replacements[`products/${id}.webp`]=image;
 }
}
await sharp('public/media/sources/mug-alpha.png').trim().resize(560,560,{fit:'contain',background:{r:255,g:255,b:255,alpha:0}}).extend({top:40,bottom:40,left:40,right:40,background:{r:255,g:255,b:255,alpha:0}}).webp({quality:92,alphaQuality:100}).toFile('public/media/products/mug.webp');
for(const page of ['catalogue','specials','about','contact','quotation']){await sharp(`public/media/sources/hero-${page}.png`).resize({width:1800,withoutEnlargement:true}).webp({quality:84}).toFile(`public/media/pages/${page}.webp`);manifest.pages[page]={src:`media/pages/${page}.webp`,rect:[0,0,100,100]};}
await fs.writeFile('src/visual-assets.json',JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile('supabase/functions/send-enquiry/media.ts','export default '+JSON.stringify(manifest)+';\n');
console.log(`Prepared ${Object.keys(manifest.products).length} transparent packshots and 5 page images.`);
