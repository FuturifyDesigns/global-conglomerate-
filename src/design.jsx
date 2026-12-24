import {useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {Printer,Shirt,Gift,Flag,MapPin,Layers3,MessagesSquare,ClipboardList,Compass,Palette,Network,Sparkles,PackageCheck,PartyPopper,Workflow,Fingerprint,PenTool,Signpost,Backpack,ShieldCheck} from 'lucide-react';
import gsap from 'gsap';
import {asset} from './utils';
import {pageMedia} from './media';

export const categoryIcons={clothing:Shirt,banners:Flag,gifts:Gift,signage:Signpost,bags:Backpack,ppe:ShieldCheck,print:Printer,branding:Palette};
export function headingIcon(text=''){
 const value=String(text).toLowerCase();
 if(/gaborone|botswana|local roots/.test(value))return MapPin;
 if(/conversation|talk|contact/.test(value))return MessagesSquare;
 if(/quotation|request|project starts/.test(value))return ClipboardList;
 if(/occasion|moment|seasonal|christmas|crossover/.test(value))return PartyPopper;
 if(/about|story|roots|global team/.test(value))return Network;
 if(/from your idea|process/.test(value))return Workflow;
 if(/details|identity/.test(value))return Fingerprint;
 if(/find your|browse/.test(value))return Compass;
 if(/clothing|wear/.test(value))return Shirt;
 if(/gift/.test(value))return Gift;
 if(/banner|display/.test(value))return Flag;
 if(/print|stationery/.test(value))return Printer;
 if(/collection/.test(value))return Layers3;
 if(/make something|bring.*life/.test(value))return PenTool;
 return Sparkles;
}
function plain(children){if(typeof children==='string')return children;if(Array.isArray(children))return children.map(plain).join(' ');return children?.props?.children?plain(children.props.children):'';}
export function Eyebrow({children,icon:IconProp,className=''}){const Icon=IconProp||headingIcon(plain(children));return <p className={`eyebrow ${className}`}><Icon className="eyebrow-icon" size={16} strokeWidth={1.8} aria-hidden="true"/>{children}</p>;}

function useTilt(){const ref=useRef(null),motion=useRef(null);useEffect(()=>{const node=ref.current;const query=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');if(!node||!query.matches)return;const ctx=gsap.context(()=>{gsap.set(node,{transformPerspective:1100,transformStyle:'preserve-3d'});motion.current={x:gsap.quickTo(node,'rotationX',{duration:.42,ease:'power3.out'}),y:gsap.quickTo(node,'rotationY',{duration:.42,ease:'power3.out'})};},node);return()=>{motion.current=null;ctx.revert();};},[]);function move(e){if(!motion.current||e.pointerType==='touch')return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;motion.current.x(-y*9);motion.current.y(x*11);ref.current.style.setProperty('--shine-x',`${(x+.5)*100}%`);ref.current.style.setProperty('--shine-y',`${(y+.5)*100}%`);}function reset(){motion.current?.x(0);motion.current?.y(0);}return {ref,onPointerMove:move,onPointerLeave:reset,onBlur:reset};}
export function HoverTilt({children,className=''}){const props=useTilt();return <div className={`tilt-card ${className}`} {...props}>{children}</div>;}
export function TiltLink({children,className='',to}){const props=useTilt();return <Link to={to} className={`tilt-card ${className}`} {...props}>{children}</Link>;}
export function HeroImage({page}){const image=pageMedia[page];return image?<div className="editorial-hero-image" aria-hidden="true"><img src={asset(image.src)} alt="" fetchPriority="high" decoding="async"/></div>:null;}
