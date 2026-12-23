import fs from 'node:fs/promises';
import sharp from 'sharp';
const groups={
 collections:{cols:2,rows:1,ids:['christmas-collection','church-collection']},
 flags:{cols:3,rows:1,ids:['telescopic-banner','curvehead-banner','sharkfin-banner']},
 banners:{cols:3,rows:3,ids:['roll-up-banner','gazebo','teardrop-banner','director-chair','table-cloth','a-frame-banner','banner-wall','pop-up-banner','patio-umbrella']},
 clothing:{cols:4,rows:3,ids:['custom-t-shirt','polo-shirt','hoodie','sweatshirt','branded-jacket','sleeveless-body-warmer','padded-jacket','fleece-jacket','bomber-jacket','sublimated-shirt','custom-bucket-hat','cap']},
 gifts:{cols:4,rows:3,ids:['mug','tumbler','pen','keyholder','wristband','lanyard','usb-drive','hand-umbrella','notebook','award','tote-bag','backpack']},
 signage:{cols:3,rows:3,ids:['pvc-banner','vehicle-magnetics','vehicle-branding','abs-board','chromadek-sign','perspex-sign','correx-board','canvas-print','stamp']},
 accessories:{cols:4,rows:3,ids:['shoulder-bag','waist-bag','drawstring-bag','safari-hat','straw-hat','scarves','ties','safety-vest','overalls','reflective-jacket','helmet','safety-goggles']},
 extras:{cols:4,rows:3,ids:['counter-table','brochure-stand','x-frame','lunch-case','lighter','usb-drive-white','bucket-hat','straw-hat-alt','sublimated-vest','gift-hamper','corporate-shirt','scarves-alt']},
 services:{cols:3,rows:3,ids:['work-gloves','embroidery','sublimation','screen-printing','dtf-print','large-format','helmet-alt','safety-goggles-alt','work-shirt']},
 church:{cols:3,rows:3,ids:['church-shirt','church-bucket','church-vest','church-cap','church-lanyard','church-wristband','church-pen','church-shirt-detail','church-wristband-detail']}
};
const images={};
for(const [group,{cols,rows,ids}] of Object.entries(groups)){
 const file=`public/products/${group}.png`;try{await fs.access(file);}catch{continue;}
 const {width,height}=await sharp(file).metadata();
 for(let i=0;i<ids.length;i++){const col=i%cols,row=Math.floor(i/cols),left=Math.round(col*width/cols),top=Math.round(row*height/rows),right=Math.round((col+1)*width/cols),bottom=Math.round((row+1)*height/rows);await sharp(file).extract({left,top,width:right-left,height:bottom-top}).webp({quality:88}).toFile(`public/products/${ids[i]}.webp`);images[ids[i]]={src:`products/${ids[i]}.webp`,rect:[0,0,100,100]};}
}
const dimensions={};for(const file of await fs.readdir('public/originals')){const {width,height}=await sharp(`public/originals/${file}`).metadata();dimensions[`originals/${file}`]=[width,height];}
await fs.writeFile('src/generated-images.json',JSON.stringify(images,null,2)+'\n');
await fs.writeFile('src/image-dimensions.json',JSON.stringify(dimensions,null,2)+'\n');
console.log(`Prepared ${Object.keys(images).length} packshots; retained ${Object.keys(dimensions).length} original references.`);
