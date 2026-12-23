import {asset} from './utils';
export default function BrandLogo({inverse=false}){return <span className={`brand-lockup${inverse?' inverse':''}`}><img className="logo-emblem" src={asset('branding/global-mark.webp')} alt="" width="48" height="48"/><img className="logo-wordmark" src={asset('branding/global-wordmark.webp')} alt="Global Conglomerate" width="148" height="55"/></span>;}
