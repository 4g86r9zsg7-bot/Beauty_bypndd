import {canTrack} from '@/lib/consent';

export type AnalyticsItem={
  item_id:string;
  item_name:string;
  price:number;
  quantity:number;
  item_variant?:string;
  item_brand?:string;
  item_category?:string;
};

export function gaItem(input:{
  id:string;
  name:string;
  price:number;
  quantity?:number;
  variant?:string;
  brand?:string;
  category?:string;
}):AnalyticsItem{
  return {
    item_id:String(input.id),
    item_name:String(input.name||''),
    price:Math.max(0,Number(input.price)||0),
    quantity:Math.max(1,Number(input.quantity)||1),
    ...(input.variant?{item_variant:String(input.variant)}:{}),
    ...(input.brand?{item_brand:String(input.brand)}:{}),
    ...(input.category?{item_category:String(input.category)}:{})
  };
}

export function trackGaEvent(eventName:string,params:Record<string,unknown>={}){
  if(typeof window==='undefined'||!canTrack())return false;
  try{
    const w=window as any;
    w.dataLayer=w.dataLayer||[];
    if(typeof w.gtag!=='function'){
      w.gtag=function(){w.dataLayer.push(arguments);};
    }
    w.gtag('event',eventName,params);
    return true;
  }catch{
    return false;
  }
}

export async function hashedTransactionId(value:string){
  const clean=String(value||'').trim();
  if(!clean)return `order-${Date.now()}`;
  try{
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(clean));
    return 'order-'+[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,32);
  }catch{
    return `order-${Date.now()}`;
  }
}
