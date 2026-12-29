'use client';

import Link from 'next/link';
import {useEffect} from 'react';
import {useCart} from '@/lib/cart';
import {eur} from '@/lib/supabase';
import {FREE_SHIPPING_THRESHOLD} from '@/lib/shop';
import DeliveryEstimator from '@/components/DeliveryEstimator';

export default function CartDrawer(){
  const {lines,count,subtotal,drawerOpen,lastAdded,closeCart}=useCart();
  useEffect(()=>{
    if(!drawerOpen)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')closeCart();};
    window.addEventListener('keydown',onKey);
    return ()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',onKey);};
  },[drawerOpen,closeCart]);
  if(!drawerOpen)return null;
  const left=Math.max(0,FREE_SHIPPING_THRESHOLD-subtotal);
  const progress=Math.min(100,subtotal/FREE_SHIPPING_THRESHOLD*100);
  return (
    <div className="fixed inset-0 z-[900]" role="dialog" aria-modal="true" aria-label="Mini panier">
      <button type="button" aria-label="Fermer le mini panier" onClick={closeCart} className="absolute inset-0 bg-[#14040c]/55 backdrop-blur-[2px]"/>
      <aside className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:inset-x-auto sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[420px] sm:rounded-none">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-rose">Ajouté au panier</p>
            <h2 className="mt-1 font-serif text-2xl text-plum">Mon panier · {count} article{count>1?'s':''}</h2>
          </div>
          <button type="button" autoFocus onClick={closeCart} aria-label="Fermer" className="flex h-10 w-10 items-center justify-center rounded-full border border-plum/15 text-plum">×</button>
        </div>
        {lastAdded&&(
          <div className="mt-4 flex gap-3 rounded-2xl border border-sand bg-[#fbf7f5] p-3">
            {lastAdded.image&&<img src={lastAdded.image} alt="" className="h-16 w-14 rounded-xl object-cover"/>}
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-medium text-ink">{lastAdded.name}</p>
              {lastAdded.variant&&<p className="mt-1 text-xs text-plum">{lastAdded.variant}</p>}
              <p className="mt-1 text-sm font-semibold text-plum">{eur(lastAdded.price)}</p>
            </div>
          </div>
        )}
        <div className="mt-4 space-y-2">
          {lines.map((line:any,index:number)=>(
            <div key={`${line.id}-${line.variant||''}-${index}`} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-ink/70">{line.qty} × {line.name}{line.variant?` · ${line.variant}`:''}</span>
              <span className="shrink-0 font-medium text-ink">{eur(line.price*line.qty)}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-2xl bg-blush/35 p-4">
          <div className="flex justify-between text-sm"><span className="text-ink/65">Sous-total</span><b className="text-plum">{eur(subtotal)}</b></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white" aria-label="Progression vers la livraison gratuite">
            <div className="h-full rounded-full bg-rose transition-all" style={{width:`${progress}%`}}/>
          </div>
          <p className="mt-2 text-xs text-ink/65">{left>0?`Plus que ${eur(left)} pour la livraison gratuite dès ${FREE_SHIPPING_THRESHOLD} DH.`:'Bravo, ta livraison est gratuite.'} Calcul avant remises éventuelles ; le total exact est confirmé au panier.</p>
        </div>
        <div className="mt-4"><DeliveryEstimator compact/></div>
        <div className="mt-5 grid gap-2">
          <Link href="/panier" onClick={closeCart} className="flex min-h-12 items-center justify-center rounded-full bg-plum px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white">Commander maintenant</Link>
          <button type="button" onClick={closeCart} className="flex min-h-12 items-center justify-center rounded-full border border-plum/25 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-plum">Continuer mes achats</button>
        </div>
      </aside>
    </div>
  );
}
