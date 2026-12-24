import {useLayoutEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {Pause,Play,Shirt,Gift,Flag,Printer,Backpack,ShieldCheck} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export function BrandStar({size=17}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M4.2 19.8 19.8 4.2"/></svg>;}

export function ScrollArtwork(){
 const ref=useRef(null),location=useLocation();
 useLayoutEffect(()=>{
  let active=true,frame;const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   const context=gsap.context(()=>{
    const paths=gsap.utils.toArray('[data-draw]',ref.current);
    paths.forEach(path=>{const length=path.getTotalLength();path.style.strokeDasharray=String(length);path.style.strokeDashoffset=String(length);});
    const timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:document.documentElement,start:0,end:()=>Math.max(1,ScrollTrigger.maxScroll(window)),scrub:.6,invalidateOnRefresh:true}});
    timeline.to(paths,{strokeDashoffset:0,duration:1,stagger:.035},0);
    timeline.fromTo('[data-art-node]',{scale:.4,opacity:0,transformOrigin:'center'},{scale:1,opacity:1,duration:.3,stagger:.07},.1);
    timeline.fromTo('[data-art-orbit]',{rotation:-14,transformOrigin:'center'},{rotation:16,duration:1},0);
   },ref);
   return()=>context.revert();
  });
  const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(active)ScrollTrigger.refresh();});};
  const observer=new ResizeObserver(refresh);const main=document.querySelector('main');if(main)observer.observe(main);
  document.fonts.ready.then(refresh);window.addEventListener('load',refresh);refresh();
  return()=>{active=false;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('load',refresh);mm.revert();};
 },[location.pathname,location.search]);
 return <div ref={ref} className="scroll-artwork" aria-hidden="true"><svg viewBox="0 0 1600 1000" preserveAspectRatio="none" focusable="false">
  <defs><linearGradient id="brand-blue-wash" x1="0" x2="1"><stop stopColor="#00a5d9" stopOpacity=".02"/><stop offset="1" stopColor="#007eb5" stopOpacity=".065"/></linearGradient><linearGradient id="brand-red-wash" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ef2636" stopOpacity=".055"/><stop offset="1" stopColor="#ef2636" stopOpacity="0"/></linearGradient></defs>
  <path d="M1680-160C1120 90 1740 440 1280 740S1660 1100 1750 1120" stroke="url(#brand-blue-wash)" strokeWidth="210" fill="none"/>
  <path d="M-90-40C280 140-100 340 140 590S-150 930 10 1100" stroke="url(#brand-red-wash)" strokeWidth="140" fill="none"/>
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
   <path data-draw className="art-blue" d="M1470-80C1130 160 1620 330 1370 520S1450 820 1190 1100"/>
   <path data-draw className="art-blue art-fine" d="M1515-80C1175 160 1665 330 1415 520S1495 820 1235 1100"/>
   <path data-draw className="art-red" d="M-100 20C260 150-100 350 145 570S-100 840 90 1100"/>
   <path data-draw className="art-red art-fine" d="M-130 20C230 150-130 350 115 570S-130 840 60 1100"/>
   <path data-draw className="art-blue art-connector" d="M10 770 105 675 200 675 300 575 1270 575 1390 455 1600 455"/>
   <path data-draw className="art-red art-connector" d="M0 220 115 220 195 300 1310 300 1405 205 1600 205"/>
   <g data-art-orbit className="art-orbit" transform="translate(1400 160)"><circle r="112"/><circle r="89"/><path d="M-150 0h300M0-150v300M-105-105 105 105M-105 105 105-105"/></g>
   <g className="art-diamonds"><path data-draw d="m60 870 70-70 70 70-70 70Z"/><path data-draw d="m130 940 70-70 70 70-70 70Z"/><path data-draw d="m1470 720 55-55 55 55-55 55Z"/></g>
  </g>
  <g className="art-nodes"><circle data-art-node cx="105" cy="675" r="5"/><circle data-art-node cx="300" cy="575" r="4"/><circle data-art-node cx="1390" cy="455" r="6"/><circle data-art-node cx="195" cy="300" r="4"/><circle data-art-node cx="1405" cy="205" r="5"/></g>
 </svg></div>;
}

const range=[['Branded clothing',Shirt],['Corporate gifts',Gift],['Banners & displays',Flag],['Signage & print',Printer],['Bags & accessories',Backpack],['Workwear & PPE',ShieldCheck]];
export function BrandMarquee(){const [paused,setPaused]=useState(false);return <section className="brand-marquee" aria-label="Our product range" data-paused={paused}><div className="marquee-window"><div className="marquee-track">{[0,1].map(copy=><div key={copy} className="marquee-group" aria-hidden={copy===1?true:undefined}>{range.map(([label,Icon])=><span key={label}><Icon size={22} strokeWidth={1.5} aria-hidden="true"/>{label}</span>)}</div>)}</div></div><button className="marquee-toggle" aria-label={paused?'Resume product marquee':'Pause product marquee'} aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={13}/>:<Pause size={13}/>}</button></section>;}
