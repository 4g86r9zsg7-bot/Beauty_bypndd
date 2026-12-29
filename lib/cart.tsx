'use client';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {gaItem,trackGaEvent} from '@/lib/analytics';
export type Line={id:string;name:string;price:number;qty:number;image?:string;variant?:string;max?:number|null;pre?:boolean;offer?:string};
const C=createContext<any>(null);
export const useCart=()=>useContext(C);
const cap=(q:number,m?:number|null)=>m!=null?Math.min(Math.max(q,0),Math.max(m,0)):Math.max(q,0);
export function CartProvider({children}:{children:React.ReactNode}){
 const [lines,setLines]=useState<Line[]>([]);
 const [hydrated,setHydrated]=useState(false);
 const [drawerOpen,setDrawerOpen]=useState(false);
 const [lastAdded,setLastAdded]=useState<Line|null>(null);
 const lastAddRef=useRef<{key:string;at:number}|null>(null);
 useEffect(()=>{
  try{
   const saved=localStorage.getItem('cart');
   const parsed=saved?JSON.parse(saved):[];
   setLines(Array.isArray(parsed)?parsed:[]);
  }catch{
   setLines([]);
  }finally{
   setHydrated(true);
  }
 },[]);
 useEffect(()=>{
  if(!hydrated)return;
  try{
   localStorage.setItem('cart',JSON.stringify(lines));
  }catch{}
 },[lines,hydrated]);
 const add=(raw:Line,opts?:{silent?:boolean})=>{
  const l={...raw,variant:raw.variant||''};
  if(l.max!=null&&l.max<=0&&!l.pre)return;
  const key=`${l.id}|${l.variant}|${l.offer||''}`;
  const now=Date.now();
  if(!opts?.silent&&lastAddRef.current?.key===key&&now-lastAddRef.current.at<600)return;
  lastAddRef.current={key,at:now};
  trackGaEvent('add_to_cart',{currency:'MAD',value:Math.max(0,Number(l.price)||0)*Math.max(1,Number(l.qty)||1),items:[gaItem({id:l.offer||l.id,name:l.name,price:l.price,quantity:l.qty,variant:l.variant})]});
  setLines(a=>{
   const k=a.find(x=>x.id===l.id&&(x.variant||'')===l.variant&&(x.offer||'')===(l.offer||''));
   if(k){
    const m=l.max??k.max;
    return a.map(x=>x===k?{...x,variant:l.variant,max:m,pre:l.pre,qty:cap(x.qty+l.qty,m)}:x).filter(x=>x.qty>0);
   }
   const qty=cap(l.qty,l.max);
   return qty>0?[...a,{...l,qty}]:a;
  });
  if(!opts?.silent){setLastAdded(l);setDrawerOpen(true);}
 };
 const openCart=()=>setDrawerOpen(true);
 const closeCart=()=>setDrawerOpen(false);
 const setQty=(i:number,q:number)=>setLines(a=>a.map((x,j)=>j===i?{...x,qty:cap(Math.max(1,q),x.max)}:x).filter(x=>x.qty>0));
 const remove=(i:number)=>setLines(a=>a.filter((_,j)=>j!==i));
 const clear=()=>setLines([]);
 const count=lines.reduce((s,l)=>s+l.qty,0),subtotal=lines.reduce((s,l)=>s+l.qty*l.price,0);
 return <C.Provider value={{lines,add,setQty,remove,clear,count,subtotal,drawerOpen,lastAdded,openCart,closeCart}}>{children}</C.Provider>}
