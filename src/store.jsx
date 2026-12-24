import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { seedProducts, seedSpecials } from './data';
import {withProductMedia} from './media';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase=url&&key?createClient(url,key):null;
const Context=createContext(null);
export const useStore=()=>useContext(Context);
export function StoreProvider({children}){
 const [products,setProducts]=useState(()=>seedProducts.map(withProductMedia)),[specials,setSpecials]=useState(seedSpecials),[syncError,setSyncError]=useState(''),[now,setNow]=useState(Date.now());
 const [items,setItems]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('gc-quotation')||'[]');return Array.isArray(saved)?saved.filter(i=>typeof i.id==='string'&&typeof i.name==='string'&&Number.isInteger(i.quantity)&&i.quantity>0).slice(0,100):[];}catch{return [];}});
 useEffect(()=>{localStorage.setItem('gc-quotation',JSON.stringify(items));},[items]);
 const reload=useCallback(async()=>{if(!supabase)return;const [p,s]=await Promise.all([supabase.from('products').select('id,data').order('id'),supabase.from('specials').select('id,data').order('id')]);if(p.error||s.error){setSyncError('The latest catalogue is temporarily unavailable. You are viewing our published range.');return;}setProducts(p.data.map(row=>withProductMedia({...row.data,id:row.id})));setSpecials(s.data.map(row=>({...row.data,id:row.id})));setSyncError('');},[]);
 useEffect(()=>{reload();const timer=setInterval(()=>{setNow(Date.now());if(supabase)reload();},30000);const focus=()=>{setNow(Date.now());reload();};window.addEventListener('focus',focus);if(!supabase)return()=>{clearInterval(timer);window.removeEventListener('focus',focus);};const channel=supabase.channel('catalogue-updates').on('postgres_changes',{event:'UPDATE',schema:'public',table:'catalogue_revision'},reload).subscribe();const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>setTimeout(reload,0));return()=>{clearInterval(timer);window.removeEventListener('focus',focus);supabase.removeChannel(channel);subscription.unsubscribe();};},[reload]);
 const addItem=(product,quantity=1)=>{const validQuantity=Number.isFinite(Number(quantity))?Math.min(99999,Math.max(1,Math.floor(Number(quantity)))):1;setItems(current=>current.some(i=>i.id===product.id)?current.map(i=>i.id===product.id?{...i,quantity:Math.min(99999,i.quantity+validQuantity)}:i):[...current,{id:product.id,name:product.name,quantity:validQuantity}]);};
 const setQuantity=(id,quantity)=>{const value=Number(quantity);if(!Number.isInteger(value)||value<1||value>99999)return;setItems(current=>current.map(i=>i.id===id?{...i,quantity:value}:i));};
 const removeItem=id=>setItems(current=>current.filter(i=>i.id!==id));
 const ensureItem=useCallback((product,quantity=1)=>{const q=Math.max(1,Math.min(99999,Math.floor(Number(quantity)||1)));setItems(current=>current.some(i=>i.id===product.id)?current:[...current,{id:product.id,name:product.name,quantity:q}]);},[]);
 return <Context.Provider value={{products,specials,syncError,items,addItem,ensureItem,setQuantity,removeItem,reload,now}}>{children}</Context.Provider>;
}
