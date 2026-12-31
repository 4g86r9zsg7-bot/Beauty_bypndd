'use client';

import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {WA} from '@/lib/supabase';
import {WhatsAppIcon} from '@/components/SocialIcons';

export default function BackToTop(){
  const [visible,setVisible]=useState(false);
  const pathname=usePathname();

  useEffect(()=>{
    const update=()=>setVisible(window.scrollY>420);
    update();
    window.addEventListener('scroll',update,{passive:true});
    return ()=>window.removeEventListener('scroll',update);
  },[]);

  // Sur les fiches produits, les boutons fixes masquent les variantes et les actions d'achat.
  if(pathname.startsWith('/produit/'))return null;
  if(!visible)return null;

  const bar=pathname==='/panier';

  return (
    <>
    <a href={`https://wa.me/${WA}`} aria-label="WhatsApp Maroc" className={`fixed right-3 z-30 rounded-full shadow-lg sm:right-4 ${bar?'bottom-28 sm:bottom-4':'bottom-3 sm:bottom-4'}`}>
      <span className="block h-11 w-11 sm:h-14 sm:w-14 [&>svg]:h-full [&>svg]:w-full"><WhatsAppIcon size={56}/></span>
    </a>
    <button
      type="button"
      aria-label="Retour en haut de la page"
      title="Retour en haut"
      onClick={()=>{
        const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({top:0,behavior:reduceMotion?'auto':'smooth'});
      }}
      className={`${bar?'bottom-44 sm:bottom-24':'bottom-[4.25rem] sm:bottom-24'} fixed right-3.5 z-30 flex h-10 w-10 sm:right-5 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#c9a45c]/80 bg-[#3b1028] text-white shadow-[0_6px_20px_rgba(20,4,12,0.28)] transition-all duration-200 hover:border-[#e0bd79] hover:bg-[#54203d] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] focus-visible:ring-offset-2`}
    >
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m18 15-6-6-6 6"/>
        <path d="M12 9v11"/>
      </svg>
    </button>
    </>
  );
}
