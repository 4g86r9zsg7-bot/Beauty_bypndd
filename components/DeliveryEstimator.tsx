'use client';

import {useState} from 'react';
import {FREE_SHIPPING_THRESHOLD} from '@/lib/shop';

export default function DeliveryEstimator({compact=false}:{compact?:boolean}){
  const [zone,setZone]=useState<'fes'|'other'>('fes');
  return (
    <div className={`rounded-2xl border border-plum/15 bg-[#fbf7f5] ${compact?'p-3':'p-4'}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-plum">Estimer ma livraison</p>
        <div className="flex rounded-full border border-plum/20 bg-white p-1 text-[11px] font-medium">
          <button type="button" onClick={()=>setZone('fes')} aria-pressed={zone==='fes'} className={`rounded-full px-3 py-1.5 ${zone==='fes'?'bg-plum text-white':'text-plum'}`}>Fès</button>
          <button type="button" onClick={()=>setZone('other')} aria-pressed={zone==='other'} className={`rounded-full px-3 py-1.5 ${zone==='other'?'bg-plum text-white':'text-plum'}`}>Autre ville</button>
        </div>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-ink/65">
        {zone==='fes'?'Livraison estimée en 24 h à Fès.':'Livraison estimée en 24 à 48 h dans les autres villes.'}
        {' '}Frais généralement de 20 à 35 DH selon la ville, calculés exactement au panier. Livraison gratuite dès {FREE_SHIPPING_THRESHOLD} DH. Paiement à la livraison.
      </p>
    </div>
  );
}
