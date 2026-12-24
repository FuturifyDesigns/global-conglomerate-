import {useEffect,useMemo} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ClipboardList,Check,Trash2,ArrowUpRight} from 'lucide-react';
import {useStore} from './store';
import {categories} from './data';
import {PageHead,Visual,Arrow} from './components';
import {money} from './utils';
import RequestForm from './RequestForm';

export default function QuotationPage(){
 const {products,items,ensureItem,setQuantity,removeItem}=useStore();const [params]=useSearchParams();const id=params.get('product'),product=products.find(p=>p.id===id&&p.active),type=params.get('type')==='enquiry'?'enquiry':'quotation';
 useEffect(()=>{document.title=type==='enquiry'?'Enquire about this product | Global Conglomerate':'Request a quotation | Global Conglomerate';},[type]);
 useEffect(()=>{if(product&&type==='quotation')ensureItem(product,params.get('quantity')||1);},[product?.id,params.get('quantity'),type,ensureItem]);
 const selected=useMemo(()=>{
  if(type==='enquiry'){
   if(!product)return [];
   const quantity=Math.max(1,Math.min(99999,Math.floor(Number(params.get('quantity')||1))));
   return [{...product,quantity,categoryName:categories.find(c=>c.id===product.category)?.name||'Product',available:!!product.active}];
  }
  return items.map(item=>{const p=products.find(p=>p.id===item.id);return {...p,...item,image:p?.image,price:p?.price??null,categoryName:categories.find(c=>c.id===p?.category)?.name||'Product',available:!!p?.active};});
 },[type,product,params,items,products]);
 const enquiry=type==='enquiry';
 return <><PageHead eyebrow="YOUR NEXT PROJECT STARTS HERE" title={enquiry?<>Ask about<br/>this product.</>:<>Your products.<br/>Your next brand moment.</>}><p>{enquiry?'Tell us what you need to know. We’ll reply with options, availability and next steps.':'We’ve brought your selection into the request below. Adjust quantities, add your brief and send it straight to our team.'}</p></PageHead><section className="wrap quotation-layout enhanced-quotation"><div className="quote-items"><div className="quote-section-title"><h2>{enquiry?'Your enquiry':'Your selection'}</h2><span>{selected.length} {selected.length===1?'product':'products'}</span></div>{id&&!product&&<p className="notice">That product is no longer available. Please choose another product or tell us about your project.</p>}{selected.length?selected.map(item=><article className="quote-item" key={item.id}><Visual image={item.image} name={item.name}/><div className="quote-item-copy"><small className="micro">{item.categoryName}</small><Link to={`/product/${item.id}`}><h3>{item.name}</h3></Link><p className="quote-guide">{item.price!=null?'Guide price from ':''}<strong>{money(item.price)}</strong></p>{!enquiry&&<label>Quantity<input type="number" aria-label={`Quantity for ${item.name}`} min="1" max="99999" inputMode="numeric" value={item.quantity} onChange={e=>setQuantity(item.id,e.target.value)}/></label>}{!item.available&&<small className="field-error">This item is no longer available. Remove it before sending.</small>}</div>{!enquiry&&<button className="icon-button" aria-label={`Remove ${item.name}`} onClick={()=>removeItem(item.id)}><Trash2 size={18}/></button>}</article>):<div className="quote-empty"><ClipboardList size={35}/><h3>{enquiry?'Choose a product to enquire about.':'Your brief starts here.'}</h3><p>{enquiry?'Open a product and use Enquire about this product.':'Request a quotation from a product page, or send a request for a custom project using the form.'}</p></div>}<Arrow to="/catalogue">{selected.length?'Browse more products':'Explore the catalogue'}</Arrow><div className="quote-explainer"><Check size={21}/><p>{enquiry?'This enquiry does not add items to your quotation list. Request a quotation when you are ready to confirm quantities.':'Your request includes the products, images, quantities and guide prices shown here. Our team will confirm artwork, availability and final pricing with you.'}</p></div><div className="quote-help"><h3>Not sure which finish to choose?</h3><p>Tell us what the products are for. We can discuss print, embroidery and other options around your brief.</p><Link to="/contact">Talk to Global<ArrowUpRight size={17}/></Link></div></div><RequestForm items={selected} initialType={type} heading={enquiry?'Ask about your selection':'Make it your quotation'}/></section></>;
}
