import {validateEnquiry,normaliseCustomer,renderRequestHTML,formatRequestText,requestSubject,PUBLIC_SITE,ENQUIRY_EMAIL,localISODate} from './email.js';
import media from './media.ts';

const projectURL=Deno.env.get('SUPABASE_URL')!;
const serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const emailKey=Deno.env.get('BREVO_API_KEY')||Deno.env.get('RESEND_API_KEY');
const enquiryTo=Deno.env.get('ENQUIRY_TO')||'globalconglomerate25@gmail.com';
const origins=(Deno.env.get('ALLOWED_ORIGINS')||'https://globalconglomerate.co.bw,https://www.globalconglomerate.co.bw,https://futurifydesigns.github.io,http://127.0.0.1:5173').split(',').map(s=>s.trim());
const categories={clothing:'Branded clothing',banners:'Banners & displays',gifts:'Corporate gifts',signage:'Signage & vehicles',bags:'Bags & accessories',ppe:'Workwear & PPE',print:'Print & stationery',branding:'Branding services'};
async function rest(path:string,options:RequestInit={}){const response=await fetch(`${projectURL}/rest/v1/${path}`,{...options,headers:{apikey:serviceKey,Authorization:`Bearer ${serviceKey}`,'Content-Type':'application/json',Prefer:'return=representation',...(options.headers||{})}});const text=await response.text();if(!response.ok)throw new Error(`Database request failed (${response.status})`);return text?JSON.parse(text):null;}
async function isStaff(request:Request){const auth=request.headers.get('Authorization');if(!auth?.startsWith('Bearer '))return false;const response=await fetch(`${projectURL}/auth/v1/user`,{headers:{apikey:serviceKey,Authorization:auth}});if(!response.ok)return false;const user=await response.json();if(!user.id)return false;const rows=await rest(`app_admins?user_id=eq.${encodeURIComponent(user.id)}&select=user_id`);return rows.length===1;}
function parseFrom(value:string){const match=value.match(/^(.*)<([^>]+)>$/);return match?{name:match[1].trim().replace(/^"|"$/g,''),email:match[2].trim()}:{name:'Global Conglomerate',email:value.trim()};}
async function sendWithBrevo(row:any,from:string){const sender=parseFrom(from);const response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':Deno.env.get('BREVO_API_KEY')!,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({sender,to:[{email:enquiryTo,name:'Global Conglomerate'}],...(row.customer.email?{replyTo:{email:row.customer.email,name:row.customer.name}}:{}),subject:requestSubject(row),htmlContent:renderRequestHTML(row),textContent:formatRequestText(row)})});if(!response.ok)throw new Error(`Brevo returned ${response.status}`);const result=await response.json();return result.messageId||result.messageIds?.[0]||row.id;}
async function sendWithResend(row:any,from:string){const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${Deno.env.get('RESEND_API_KEY')}`,'Content-Type':'application/json','Idempotency-Key':`global-enquiry-${row.id}`},body:JSON.stringify({from,to:[enquiryTo],...(row.customer.email?{reply_to:row.customer.email}:{}),subject:requestSubject(row),html:renderRequestHTML(row),text:formatRequestText(row)})});if(!response.ok)throw new Error(`Email service returned ${response.status}`);const result=await response.json();return result.id;}
async function deliver(row:any){if(!emailKey)return false;const claimed=await rest(`enquiries?id=eq.${row.id}&status=eq.email_pending`,{method:'PATCH',body:JSON.stringify({status:'sending',last_email_attempt:new Date().toISOString(),email_error:null})});if(!claimed.length)return false;try{const preferred=Deno.env.get('ENQUIRY_FROM')||`Global Conglomerate <${ENQUIRY_EMAIL}>`;let emailId;try{emailId=Deno.env.get('BREVO_API_KEY')?await sendWithBrevo(row,preferred):await sendWithResend(row,preferred);}catch(primary){if(!Deno.env.get('BREVO_API_KEY'))throw primary;emailId=await sendWithBrevo(row,'Global Conglomerate <globalconglomerate25@gmail.com>');}await rest(`enquiries?id=eq.${row.id}`,{method:'PATCH',body:JSON.stringify({status:'emailed',email_id:emailId,email_error:null})});return true;}catch(error){await rest(`enquiries?id=eq.${row.id}`,{method:'PATCH',body:JSON.stringify({status:'email_pending',email_error:String(error.message).slice(0,250)})});return false;}}
Deno.serve(async request=>{
 const origin=request.headers.get('Origin')||'';
 const cors={'Access-Control-Allow-Origin':origins.includes(origin)?origin:origins[0],'Vary':'Origin','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 const reply=(body:any,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json'}});
 if(!origins.includes(origin))return reply({error:'Origin not allowed.'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(request.method!=='POST')return reply({error:'Method not allowed.'},405);
 try{
  const raw=await request.text();if(raw.length>64000)return reply({error:'Request is too large.'},413);
  let body:any;try{body=JSON.parse(raw);}catch{return reply({error:'Invalid request.'},400);}
  if(body.action==='deliver_pending'){
   if(!await isStaff(request))return reply({error:'Staff access required.'},403);
   if(!emailKey)return reply({error:'Email delivery is not configured yet. Add BREVO_API_KEY and verify your sender domain.',configured:false},503);
   const pending=await rest('enquiries?status=eq.email_pending&order=created_at.asc&limit=20');let sent=0;for(const row of pending)if(await deliver(row))sent++;
   return reply({sent,remaining:pending.length-sent});
  }
  if(body.website||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id||'')||!['quotation','enquiry'].includes(body.type))return reply({error:'Invalid request.'},400);
  const customer=normaliseCustomer(body.customer||{}),rawItems=Array.isArray(body.items)?body.items:[];
  const errors=validateEnquiry(customer,rawItems);if(Object.keys(errors).length)return reply({error:'Please check the form.',fields:errors},400);
  if(rawItems.some((i:any)=>!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i.id||'')))return reply({error:'Invalid product selection.'},400);
  const existing=await rest(`enquiries?id=eq.${body.id}&select=id,reference,status`);if(existing.length)return reply({saved:true,reference:existing[0].reference,emailed:existing[0].status==='emailed'});
  const address=request.headers.get('cf-connecting-ip')||request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(address));const source=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(!await rest('rpc/gc_consume_enquiry_limit',{method:'POST',body:JSON.stringify({p_source:source})}))return reply({error:'Too many requests. Please try again later or contact us on WhatsApp.'},429);
  const ids=[...new Set(rawItems.map((i:any)=>i.id))];const rows=ids.length?await rest(`products?select=id,data&id=in.(${ids.join(',')})`):[];
  if(rows.length!==ids.length||rows.some((r:any)=>!r.data.active))return reply({error:'A selected product is no longer available. Please review your list.'},400);
  const items=rawItems.map((item:any)=>{const p=rows.find((r:any)=>r.id===item.id).data;let image=p.image;const local=!image?.src||/^(products|originals)\//.test(image.src);if(local)image=(media as any).products[p.id]||(media as any).replacements[image?.src]||image;return {id:p.id,name:p.name,category:p.category,categoryName:(categories as any)[p.category],price:p.price,quantity:Number(item.quantity),image};});
  const row={id:body.id,reference:`GC-${localISODate().replaceAll('-','')}-${body.id.replaceAll('-','').slice(0,10).toUpperCase()}`,type:body.type,customer,items,status:'email_pending',created_at:new Date().toISOString()};
  await rest('enquiries',{method:'POST',body:JSON.stringify(row)});const emailed=await deliver(row);
  return reply({saved:true,reference:row.reference,emailed});
 }catch(error){console.error('Enquiry processing failed:',String(error.message));return reply({error:'We could not save your request. Please try again or contact us on WhatsApp.'},500);}
});
