'use client';

import {useCallback,useState} from 'react';
import ProductImage from '@/components/ProductImage';

export default function ProductCardGallery({
  images,
  name,
  imageClass,
  sold=false,
}:{images:string[];name:string;imageClass:string;sold?:boolean}){
  const photos=Array.from(new Set((Array.isArray(images)?images:[]).filter((x):x is string=>typeof x==='string'&&x.trim().length>0)));
  const [active,setActive]=useState(0);
  const [hovered,setHovered]=useState(false);
  const [touchStart,setTouchStart]=useState<number|null>(null);
  const change=useCallback((direction:number)=>{
    if(photos.length<2)return;
    setActive(current=>(current+direction+photos.length)%photos.length);
  },[photos.length]);
  const swipeEnd=(end:number)=>{
    if(touchStart===null)return;
    const delta=end-touchStart;
    if(Math.abs(delta)>35)change(delta<0?1:-1);
    setTouchStart(null);
  };
  return (
    <div
      className="absolute inset-0 touch-pan-y"
      onMouseEnter={()=>{setHovered(true);if(photos.length>1)setActive(1);}}
      onMouseLeave={()=>{setHovered(false);setActive(0);}}
      onTouchStart={e=>setTouchStart(e.touches[0]?.clientX??null)}
      onTouchEnd={e=>swipeEnd(e.changedTouches[0]?.clientX??0)}
      onKeyDown={e=>{
        if(e.key==='ArrowRight'){e.preventDefault();change(1);}
        if(e.key==='ArrowLeft'){e.preventDefault();change(-1);}
      }}
      tabIndex={photos.length>1?0:undefined}
      aria-label={photos.length>1? `Photos de ${name}. Faites glisser pour voir les autres photos.`:name}
    >
      {photos.length?(
        <div key={photos[active]} className="absolute inset-0">
          <ProductImage src={photos[active]} alt={active===0?name:''} className={`absolute inset-0 h-full w-full ${imageClass} ${sold?'opacity-60':''}`}/>
        </div>
      ):(
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FBF7F1] via-[#F4EBDD] to-white px-4 text-center">
          <span className="font-serif text-5xl text-[#C6A15B]">B</span>
          <span className="text-[10px] uppercase tracking-[0.25em] text-plum/60">BeautyByPND</span>
        </div>
      )}
      {photos.length>1&&(
        <>
          <div className={`pointer-events-none absolute inset-y-0 left-0 right-0 z-20 flex items-center justify-between px-2 transition-opacity ${hovered?'opacity-100':'opacity-0'}`}>
            <button type="button" aria-label="Photo précédente" onClick={e=>{e.preventDefault();e.stopPropagation();change(-1);}} className="pointer-events-auto grid h-8 w-8 place-items-center rounded-full bg-white/90 text-plum shadow-sm hover:bg-white">‹</button>
            <button type="button" aria-label="Photo suivante" onClick={e=>{e.preventDefault();e.stopPropagation();change(1);}} className="pointer-events-auto grid h-8 w-8 place-items-center rounded-full bg-white/90 text-plum shadow-sm hover:bg-white">›</button>
          </div>
          <div className="pointer-events-none absolute bottom-2 left-0 right-0 z-20 flex justify-center gap-1.5">
            {photos.map((_,index)=>(
              <button key={index} type="button" aria-label={`Afficher la photo ${index+1}`} aria-current={index===active} onClick={e=>{e.preventDefault();e.stopPropagation();setActive(index);}} className={`pointer-events-auto h-1.5 rounded-full shadow-sm transition-all ${index===active?'w-4 bg-white':'w-1.5 bg-white/65'}`}/>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
