'use client';

import type {ReactNode} from 'react';
import {useEffect,useState} from 'react';
import Link from 'next/link';

export default function HeroCarousel({
  src,
  newSrc,
  pleasureSrc,
  search
}:{
  src:string;
  newSrc:string;
  pleasureSrc:string;
  search:ReactNode;
}){
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const [interacting,setInteracting]=useState(false);

  useEffect(()=>{
    if(paused||interacting)return;
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduceMotion)return;
    const timer=setInterval(()=>setActive(current=>(current+1)%3),7000);
    return ()=>clearInterval(timer);
  },[paused,interacting]);

  const slides=[
    {
      eyebrow:'BEAUTY BY PND',
      title:'L’élégance au féminin, le luxe à petit prix.',
      subtitle:'Des essentiels beauté choisis avec soin, à retrouver en quelques instants.',
      button:'Explorer la beauté',
      href:'/categorie/tous',
      second:'Découvrir les nouveautés',
      secondHref:'/categorie/nouveautes',
      image:src
    },
    {
      eyebrow:'NOUVELLES ENVIES',
      title:'Les nouveautés à découvrir.',
      subtitle:'Parcourez les dernières références beauté, mode et accessoires.',
      button:'Voir les nouveautés',
      href:'/categorie/nouveautes',
      second:'Nos coups de cœur',
      secondHref:'/categorie/coups-de-coeur',
      image:newSrc
    },
    {
      eyebrow:'LA SÉLECTION BEAUTYBYPND',
      title:'Le plaisir des belles découvertes.',
      subtitle:'Des coffrets et offres sélectionnés pour vous.',
      button:'Découvrir les offres',
      href:'/offres',
      second:'Voir les promotions',
      secondHref:'/categorie/promotions',
      image:pleasureSrc
    }
  ];

  const slide=slides[active];

  return (
    <section
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-[#f7f1eb] text-[#351528]"
      aria-label="À la une de BeautyByPND"
      onMouseEnter={()=>setInteracting(true)}
      onMouseLeave={()=>setInteracting(false)}
      onFocusCapture={()=>setInteracting(true)}
      onBlurCapture={event=>{
        if(!event.currentTarget.contains(event.relatedTarget as Node|null))setPaused(false);
      }}
    >
      <div
        className="relative min-h-[410px] overflow-hidden sm:min-h-[460px] lg:min-h-[500px]"
        role="region"
        aria-roledescription="carrousel"
        aria-label="Sélection à la une"
      >
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(105deg,#f7f1eb_0%,#f7f1eb_44%,#eadbd2_100%)]"/>
          {slide.image&&(
            <img
              key={slide.image}
              src={slide.image}
              alt=""
              aria-hidden="true"
              fetchPriority={active===0?'high':'auto'}
              decoding="async"
              className="absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-75 sm:w-[72%] lg:w-[66%]"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#f7f1eb_0%,rgba(247,241,235,.98)_24%,rgba(247,241,235,.76)_48%,rgba(247,241,235,.08)_100%)]"/>
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(53,21,40,.12),transparent_35%)]"/>
        </div>

        <div className="relative mx-auto flex min-h-[410px] max-w-[1440px] items-center px-5 pb-20 pt-8 sm:min-h-[460px] sm:px-8 lg:min-h-[500px] lg:px-14">
          <div className="w-full max-w-[620px]">
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#8a6b45] sm:text-[11px]">
              {slide.eyebrow}
            </p>
            <span aria-hidden="true" className="mt-5 block h-px w-12 bg-[#b18a4a]"/>
            <h1 className="mt-5 max-w-[12ch] font-serif text-[2.7rem] leading-[.98] tracking-[-.035em] text-[#351528] sm:text-6xl lg:text-7xl">
              {slide.title}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#584a50] sm:mt-5 sm:text-base">
              {slide.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-8">
              <Link
                href={slide.href}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#54283f] px-6 text-[11px] font-semibold uppercase tracking-[.12em] text-white transition-colors hover:bg-[#351528] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18a4a] focus-visible:ring-offset-2"
              >
                {slide.button}
                <span aria-hidden="true" className="ml-3 text-base">→</span>
              </Link>
              <Link
                href={slide.secondHref}
                className="inline-flex min-h-11 items-center text-xs font-medium text-[#54283f] underline decoration-[#b18a4a]/70 underline-offset-4 transition-colors hover:text-[#8a6b45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18a4a]"
              >
                {slide.second}
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-3 sm:bottom-5">
          <button
            type="button"
            aria-label="Bannière précédente"
            onClick={()=>setActive(current=>(current+2)%3)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#54283f]/25 bg-[#fffaf5]/80 text-lg text-[#54283f] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18a4a]"
          >‹</button>
          <div className="flex items-center gap-2" aria-label={`Bannière ${active+1} sur 3`}>
            {slides.map((_,index)=>(
              <button
                key={index}
                type="button"
                aria-label={`Afficher la bannière ${index+1}`}
                aria-current={active===index?'true':undefined}
                onClick={()=>setActive(index)}
                className={`h-2 rounded-full transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6b45] focus-visible:ring-offset-2 ${active===index?'w-7 bg-[#54283f]':'w-2 bg-[#54283f]/35 hover:bg-[#54283f]/65'}`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Bannière suivante"
            onClick={()=>setActive(current=>(current+1)%3)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#54283f]/25 bg-[#fffaf5]/80 text-lg text-[#54283f] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18a4a]"
          >›</button>
          <button
            type="button"
            aria-label={paused?'Relancer le défilement des bannières':'Mettre le défilement des bannières en pause'}
            aria-pressed={paused}
            onClick={()=>setPaused(value=>!value)}
            className="ml-1 flex h-10 w-10 items-center justify-center rounded-full border border-[#54283f]/25 bg-[#fffaf5]/80 text-xs text-[#54283f] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18a4a]"
          >{paused?'▶':'Ⅱ'}</button>
        </div>
      </div>
      <div className="relative z-30 mx-auto -mt-2 w-full max-w-3xl px-4 pb-5 sm:px-8 sm:pb-7">
        {search}
      </div>
    </section>
  );
}
