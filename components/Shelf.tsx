'use client';

import {useId,useRef} from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';

type Tone={band:string;kicker:string;center?:boolean;btn:string;line:string};
const OUT='border-[#d9cbbd] text-[#54283f] hover:border-[#54283f] hover:bg-[#54283f] hover:text-white';
const TONES:Record<string,Tone>={
  nouveautes:{band:'',kicker:'Tout juste arrivé',btn:OUT,line:'bg-[#b18a4a']},
  immediat:{band:'bg-[#f7f2ec]',kicker:'Livraison en 24 à 48 h',btn:OUT,line:'bg-[#b18a4a']},
  coeur:{band:'',kicker:'Notre sélection',center:true,btn:OUT,line:'bg-[#b18a4a']},
  ventes:{band:'bg-[#fbf8f3]',kicker:'Les plus aimés',btn:OUT,line:'bg-[#b18a4a']},
  promo:{band:'bg-[#f7f2ec]',kicker:'Offres à saisir',btn:'border-[#b18a4a] bg-[#54283f] text-white hover:bg-[#351528]',line:'bg-[#b18a4a']},
  arrivages:{band:'border-y border-[#e9dfd4]',kicker:'Bientôt disponible',btn:OUT,line:'bg-[#b18a4a']},
  precommandes:{band:'bg-[#fbf8f3]',kicker:'Réservez dès maintenant',btn:OUT,line:'bg-[#b18a4a']},
  cadeaux:{band:'bg-[#f7f2ec]',kicker:'Pour offrir',center:true,btn:OUT,line:'bg-[#b18a4a']},
  anciens:{band:'bg-[#fbf8f3]',kicker:'Des références à redécouvrir',btn:OUT,line:'bg-[#b18a4a']},
};

export default function Shelf({tone,title,href,items}:{tone:string;title:string;href:string;items:any[]}){
  const t=TONES[tone]||TONES.nouveautes;
  const scroller=useRef<HTMLDivElement>(null);
  const shelfId=useId();

  const go=(dir:number)=>{
    const el=scroller.current;
    if(!el)return;
    const card=el.querySelector<HTMLElement>('[data-shelf-card]');
    const step=card?card.offsetWidth+12:el.clientWidth*0.8;
    el.scrollBy({left:dir*step,behavior:'smooth'});
  };

  const arrow='flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d9cbbd] bg-[#fffdf9] text-xl leading-none text-plum transition hover:border-plum hover:bg-plum hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18a4a] focus-visible:ring-offset-2';

  return (
    <section aria-labelledby={shelfId+'-title'} className={'relative left-1/2 mt-7 w-screen -translate-x-1/2 py-7 sm:py-9 '+t.band}>
      <div className="mx-auto max-w-6xl px-4">
        <div className={'flex flex-col gap-4 '+(t.center?'items-center text-center':'sm:flex-row sm:items-end sm:justify-between')}>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[.22em] text-[#8a6b45]">{t.kicker}</p>
            <h2 id={shelfId+'-title'} className="mt-2 font-serif text-2xl text-[#351528] sm:text-3xl">{title}</h2>
            <span className={'mt-3 block h-px w-14 '+t.line+(t.center?' mx-auto':'')}/>
          </div>
          <div className="flex items-center gap-2">
            {items.length>1&&<>
              <button type="button" aria-label={'Faire défiler les produits de '+title+' vers la gauche'} aria-controls={shelfId} onClick={()=>go(-1)} className={arrow}>‹</button>
              <button type="button" aria-label={'Faire défiler les produits de '+title+' vers la droite'} aria-controls={shelfId} onClick={()=>go(1)} className={arrow}>›</button>
            </>}
            <Link href={href} className={'rounded-full border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] transition '+t.btn}>Voir tout</Link>
          </div>
        </div>
        <div
          id={shelfId}
          ref={scroller}
          role="group"
          aria-label={'Produits : '+title}
          tabIndex={0}
          className="-mx-4 mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth scroll-pl-4 px-4 pb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/60 md:mx-0 md:scroll-pl-0 md:gap-x-5 md:px-0 [scrollbar-width:thin] [scrollbar-color:#b78b9d_transparent]"
        >
          {items.map((p:any)=><div data-shelf-card key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[42%] md:w-[calc(25%-15px)]"><ProductCard p={p}/></div>)}
        </div>
        <p className="mt-1 text-center text-[10px] text-ink/55">Faites glisser les produits ou utilisez les flèches pour parcourir la sélection.</p>
      </div>
    </section>
  );
}
