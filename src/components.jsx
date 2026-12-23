import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Plus, Shirt, Flag, Gift, Signpost, Backpack, ShieldCheck, Printer, Sparkles, Check } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { asset,money } from './utils';
import { categories } from './data';
import { useStore } from './store';
import dimensions from './image-dimensions.json';
gsap.registerPlugin(ScrollTrigger);
export const icons={shirt:Shirt,flag:Flag,gift:Gift,sign:Signpost,bag:Backpack,shield:ShieldCheck,print:Printer,spark:Sparkles};
export function Visual({image,name,className='',eager=false}){
 if(!image)return <div className={`visual type-visual ${className}`} role="img" aria-label={`${name} — custom printing`}><Printer size={34}/><span>GLOBAL<br/><b>PRINT STUDIO</b></span><small>Made to your brief.</small></div>;
 const [x,y,w,h]=image.rect||[0,0,100,100];
 if(x===0&&y===0&&w===100&&h===100)return <div className={`visual ${className}`}><img className="full-product-image" src={asset(image.src)} alt={name} loading={eager?'eager':'lazy'} decoding="async"/></div>;
 const [iw,ih]=dimensions[image.src]||[1000,1000];
 return <div className={`visual ${className}`}><svg role="img" aria-label={name} viewBox={`${x*iw/100} ${y*ih/100} ${w*iw/100} ${h*ih/100}`} preserveAspectRatio="xMidYMid meet"><image href={asset(image.src)} width={iw} height={ih}/></svg></div>;
}
export function Arrow({children,to,className=''}){return <Link to={to} className={`text-link ${className}`}>{children}<ArrowUpRight size={19}/></Link>;}
export function Reveal({children,className=''}){const ref=useRef(null);const location=useLocation();useEffect(()=>{const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{const ctx=gsap.context(()=>{gsap.fromTo(ref.current,{y:28,autoAlpha:0},{y:0,autoAlpha:1,duration:.7,ease:'power2.out',scrollTrigger:{trigger:ref.current,start:'top 94%',once:true}});},ref);return()=>ctx.revert();});return()=>mm.revert();},[location.pathname,location.search]);return <div ref={ref} className={className}>{children}</div>;}
export function ProductCard({product}){const {addItem,items}=useStore();const selected=items.some(i=>i.id===product.id);return <article className="product-card"><Link className="product-photo" to={`/product/${product.id}`}><Visual image={product.image} name={product.name}/><span className="view-product">View product <ArrowUpRight size={17}/></span></Link><div className="product-copy"><span className="micro">{categories.find(c=>c.id===product.category)?.name}</span><Link to={`/product/${product.id}`}><h3>{product.name}</h3></Link><div className="product-bottom"><span>{product.price!=null&&<small>From </small>}{money(product.price)}</span><button className={`add-button ${selected?'selected':''}`} aria-label={`Add ${product.name} to quotation`} onClick={()=>addItem(product)}>{selected?<Check size={17}/>:<Plus size={17}/>}</button></div></div></article>;}
export function PageHead({eyebrow,title,children}){return <section className="page-head wrap"><p className="eyebrow"><span/>{eyebrow}</p><h1>{title}</h1>{children&&<div className="page-intro">{children}</div>}</section>;}
