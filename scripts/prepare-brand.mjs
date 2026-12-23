import fs from 'node:fs/promises';
import sharp from 'sharp';
const source='public/branding/global-logo-source.png';
const {data,info}=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
function bounds(test){let left=info.width,top=info.height,right=0,bottom=0;for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const i=(y*info.width+x)*4;if(test(data[i],data[i+1],data[i+2],data[i+3])){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}}if(right<=left)throw new Error('Logo component could not be located');return {left:Math.max(0,left-3),top:Math.max(0,top-3),width:Math.min(info.width-left+3,right-left+7),height:Math.min(info.height-top+3,bottom-top+7)};}
const emblem=bounds((r,g,b,a)=>a>150&&r>150&&g<100&&b<140);
const wordmark=bounds((r,g,b,a)=>a>150&&b>70&&b>r*1.4&&g>r*1.3);
await sharp(source).trim().webp({lossless:true}).toFile('public/branding/global-logo.webp');
await sharp(source).extract(emblem).resize(256,256,{fit:'contain',background:'#00000000'}).webp({lossless:true}).toFile('public/branding/global-mark.webp');
await sharp(source).extract(wordmark).resize({width:450}).webp({lossless:true}).toFile('public/branding/global-wordmark.webp');
for(const size of [32,48,180,512]){await sharp(source).extract(emblem).resize(size,size,{fit:'contain',background:'#00000000'}).png().toFile(`public/branding/icon-${size}.png`);}
const png=await fs.readFile('public/branding/icon-48.png');const ico=Buffer.alloc(22);ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4);ico[6]=48;ico[7]=48;ico.writeUInt16LE(1,10);ico.writeUInt16LE(32,12);ico.writeUInt32LE(png.length,14);ico.writeUInt32LE(22,18);await fs.writeFile('public/favicon.ico',Buffer.concat([ico,png]));
console.log('Exported transparent logo, header components and matching favicon sizes.');
