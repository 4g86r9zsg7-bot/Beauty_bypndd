'use client';

import {useEffect,useRef,useState} from 'react';
import OfferBuy from '@/components/OfferBuy';
import {OfferDetails} from '@/components/OfferExtras';

type Slide={
  id:string;
  title:string;
  description?:string|null;
  price:number;
  value:number;
  saving:number;
  pct:number;
  rest:number|null;
  image:string|null;
  photos:{url:string;name:string}[];
  detailItems:{id:string;name:string;image:string|null;qty:number;variant:string|null;priceLabel:string}[];
};

const dh=(n:number)=>`${new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(Number(n))} DH`;

export default function HomeFormulesSlideshow({packs}:{packs:Slide[]}){
  const trackRef=useRef<HTMLDivElement>(null);
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);

  const goTo=(i:number)=>{
    const el=trackRef.current;
    if(!el)return;
    const next=(i+packs.length)%packs.length;
    el.scrollTo({left:next*el.clientWidth,behavior:'smooth'});
    setIndex(next);
  };

  useEffect(()=>{
    if(paused||packs.length<2)return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const t=setInterval(()=>goTo(index+1),4200);
    return ()=>clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[index,paused,packs.length]);

  const onScroll=()=>{
    const el=trackRef.current;
    if(!el||!el.clientWidth)return;
    const i=Math.round(el.scrollLeft/el.clientWidth);
    if(i!==index&&i>=0&&i<packs.length)setIndex(i);
  };

  return (
    <div
      onMouseEnter={()=>setPaused(true)}
      onMouseLeave={()=>setPaused(false)}
      onTouchStart={()=>setPaused(true)}
      onTouchEnd={()=>setTimeout(()=>setPaused(false),3500)}
      onFocus={()=>setPaused(true)}
      onBlur={()=>setPaused(false)}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        aria-label="Diaporama des formules du moment"
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {packs.map((o,i)=>(
          <article key={o.id} aria-label={`${i+1} sur ${packs.length} : ${o.title}`} className="w-full shrink-0 snap-center px-0.5">
            <div className="overflow-hidden rounded-3xl border border-[#f0dce4] bg-white shadow-[0_6px_20px_rgba(122,31,74,.07)]">
              <div className="relative aspect-[16/10] overflow-hidden bg-[#FBF2F6] sm:aspect-[16/8]">
                {o.image?(
                  <img src={o.image} alt={o.title} loading={i===0?'eager':'lazy'} decoding="async" className="h-full w-full object-cover"/>
                ):(
                  <div className="flex h-full items-center justify-center gap-2 px-6">
                    {o.photos.slice(0,3).map((p,j)=>(
                      <img key={j} src={p.url} alt={p.name} loading="lazy" decoding="async" className="max-h-[86%] min-w-0 flex-1 object-contain mix-blend-multiply"/>
                    ))}
                  </div>
                )}
                {o.pct>0&&(
                  <span className="absolute left-3 top-3 rounded-full bg-[#963e66] px-3 py-1.5 text-[11px] font-bold leading-none text-white shadow-md">
                    -{o.pct}% · tu économises {dh(o.saving)}
                  </span>
                )}
                <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-plum shadow-sm">
                  {i+1}/{packs.length}
                </span>
              </div>

              <div className="px-4 pb-4 pt-3">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="min-w-0 truncate font-serif text-lg leading-snug text-plum">{o.title}</h3>
                  <p className="shrink-0 whitespace-nowrap">
                    <span className="font-serif text-xl font-semibold text-rose">{dh(o.price)}</span>{' '}
                    <s className="text-xs text-ink/45">{dh(o.value)}</s>
                  </p>
                </div>
                <div className="mt-2.5 grid grid-cols-[1fr_auto] items-center gap-2">
                  <div className="[&>div]:mt-0 [&_button]:py-3">
                    <OfferBuy o={{id:o.id,title:o.title,price:o.price,image:o.image||o.photos[0]?.url||null,max:o.rest}}/>
                  </div>
                  <div className="[&>button]:mt-0 [&>button]:px-4 [&>button]:py-3 [&>button]:text-[10px]">
                    <OfferDetails title={o.title} description={o.description} items={o.detailItems}/>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {packs.length>1&&(
        <div className="mt-3 flex items-center justify-center gap-1.5" aria-label="Choisir une formule">
          {packs.map((o,i)=>(
            <button
              key={o.id}
              type="button"
              aria-label={`Voir ${o.title}`}
              aria-current={i===index}
              onClick={()=>goTo(i)}
              className={`h-2 rounded-full transition-all ${i===index?'w-6 bg-[#963e66]':'w-2 bg-[#e3c3d1]'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
