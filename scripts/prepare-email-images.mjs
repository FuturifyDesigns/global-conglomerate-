import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const logoOut='public/branding/email-logo.png';
await sharp('public/branding/global-logo-source.png')
  .trim()
  .resize({width:420,withoutEnlargement:true})
  .flatten({background:'#ffffff'})
  .png({compressionLevel:9})
  .toFile(logoOut);

const productDir='public/media/products';
const emailDir='public/media/email';
await fs.mkdir(emailDir,{recursive:true});
const files=(await fs.readdir(productDir)).filter(name=>name.endsWith('.webp'));
for(const file of files){
  const id=path.basename(file,'.webp');
  await sharp(path.join(productDir,file))
    .resize(320,320,{fit:'contain',background:'#ffffff'})
    .flatten({background:'#ffffff'})
    .jpeg({quality:90,mozjpeg:true})
    .toFile(path.join(emailDir,`${id}.jpg`));
}
console.log(`Prepared email logo and ${files.length} product images.`);
