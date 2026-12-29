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

  useEffect(()=>{
    if(paused)return;

    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduceMotion)return;

    const timer=setInterval(()=>{
      setActive(current=>(current+1)%3);
    },7000);

    return ()=>clearInterval(timer);
  },[paused]);

  const slides=[
    {
      eyebrow:'Produits achetés en Europe',
      title:'Tes marques beauté préférées, livrées partout au Maroc',
      subtitle:'Maquillage, parfums et soins achetés en Europe et sélectionnés pour toi. À Fès, reçois ta commande en 24 h. Dans les autres villes, compte 24 à 48 h. Et tu paies uniquement à la réception de ton colis.',
      button:'Voir les meilleures ventes',
      href:'/categorie/meilleures-ventes',
      second:'Découvrir les nouveautés',
      secondHref:'/categorie/nouveautes',
      trust:'Paiement à la livraison · Livraison gratuite dès 600 DH · Aide sur WhatsApp de 9 h à 22 h',
      image:src
    },
    {
      eyebrow:'Les dernières tendances',
      title:'Nouveautés',
      subtitle:'Découvrez nos dernières sélections beauté, mode et accessoires.',
      button:'Découvrir les nouveautés',
      href:'/categorie/nouveautes',
      second:'Nos coups de cœur',
      secondHref:'/categorie/coups-de-coeur',
      trust:'Paiement à la livraison · Fès en 24 h · Autres villes en 24 à 48 h',
      image:newSrc
    },
    {
      eyebrow:'Des offres à ne pas manquer',
      title:'Faites-vous plaisir',
      subtitle:'Découvrez nos packs et nos offres exclusives à prix avantageux.',
      button:'Découvrir les offres',
      href:'/offres',
      second:'Voir les promotions',
      secondHref:'/categorie/promotions',
      trust:'Livraison gratuite dès 600 DH · Paiement à la réception',
      image:pleasureSrc
    }
  ];

  const slide=slides[active];

  return (
    <section
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-visible bg-[#14040c] text-white"
      aria-label="À la une de BeautyByPND"
      onMouseEnter={()=>setPaused(true)}
      onMouseLeave={()=>setPaused(false)}
      onFocusCapture={()=>setPaused(true)}
      onBlurCapture={event=>{
        if(!event.currentTarget.contains(event.relatedTarget as Node|null)){
          setPaused(false);
        }
      }}
    >
      <div
        className="relative min-h-[420px] overflow-hidden sm:min-h-[440px] md:min-h-[490px]"
        role="region"
        aria-roledescription="carrousel"
        aria-label="Sélection à la une"
      >
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:active===2
                ?'radial-gradient(60% 70% at 78% 35%,rgba(198,161,91,.22),transparent 62%),linear-gradient(118deg,#14040c 0%,#3B0F27 45%,#2a0a1b 100%)'
                :'radial-gradient(60% 70% at 78% 35%,rgba(238,111,176,.24),transparent 62%),linear-gradient(118deg,#14040c 0%,#3B0F27 45%,#2a0a1b 100%)'
            }}
          />
          {slide.image?(
            <img
              key={slide.image}
              src={slide.image}
              alt=""
              aria-hidden="true"
              fetchPriority={active===0?'high':'auto'}
              decoding="async"
              className="absolute bottom-0 left-0 h-[185px] w-full object-cover object-center opacity-75 mix-blend-lighten transition-opacity duration-700 motion-reduce:transition-none sm:h-[200px] md:bottom-auto md:left-auto md:right-0 md:top-0 md:h-full md:w-[59%] md:object-center"
            />
          ):(
            <div className="absolute bottom-0 right-0 hidden h-full w-[59%] items-center justify-center md:flex">
              <span className="font-serif text-7xl italic text-[#EE6FB0]/50">
                {active===1?'Nouveautés':'Offres exclusives'}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#14040c]/95 via-[#240817]/70 to-[#240817]/15 md:to-transparent"/>
          <div className="absolute inset-x-0 bottom-0 h-[235px] bg-gradient-to-t from-[#14040c]/55 via-[#14040c]/15 to-transparent md:hidden"/>
          <div className="absolute inset-y-0 left-0 hidden w-1 bg-gradient-to-b from-[#EE6FB0]/0 via-[#EE6FB0]/70 to-[#C6A15B]/0 md:block"/>
        </div>

        <div className="relative mx-auto flex min-h-[420px] max-w-[1500px] items-start px-5 pb-24 pt-8 sm:min-h-[440px] sm:px-6 sm:pt-10 md:min-h-[490px] md:items-center md:pb-20 md:pt-12 lg:px-10">
          <div className="w-full md:max-w-[54%]">
            <span className="inline-flex max-w-full items-center rounded-full border border-[#EE6FB0]/45 bg-white/[0.08] px-4 py-2 text-[9px] uppercase tracking-[0.2em] text-white/90 backdrop-blur-sm sm:text-[10px] sm:tracking-[0.26em]">
              {slide.eyebrow}
            </span>

            <p className="mt-5 text-[9px] uppercase tracking-[0.22em] text-[#F3C5D8] sm:mt-6 sm:text-[10px] sm:tracking-[0.3em]">
              Beauté · Parfums · Mode
            </p>

            <h1 className="mt-3 max-w-2xl break-words font-serif text-[2.1rem] leading-[1.05] sm:text-5xl md:text-6xl lg:text-7xl">
              {slide.title}
            </h1>

            <div className="mt-4 h-px w-24 bg-gradient-to-r from-[#C6A15B] via-[#EE6FB0] to-transparent sm:w-36"/>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85 sm:mt-5 sm:text-base">
              {slide.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap gap-3 sm:mt-7">
              <Link
                href={slide.href}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#EE6FB0] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#2a0a1b] shadow-[0_0_26px_rgba(238,111,176,.25)] transition hover:brightness-110 active:scale-95 sm:px-7 sm:text-[10px] sm:tracking-[0.14em]"
              >
                {slide.button} →
              </Link>

              <Link
                href={slide.secondHref}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/45 bg-[#14040c]/30 px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-sm transition hover:border-[#EE6FB0] hover:bg-white/10 active:scale-95 sm:px-7 sm:text-[10px] sm:tracking-[0.14em]"
              >
                {slide.second}
              </Link>
            </div>

            <p className="mt-4 max-w-md text-[11px] font-medium leading-relaxed text-white/75">
              {slide.trust}
            </p>
          </div>
        </div>

        <div className="absolute bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-4 md:bottom-6">
          <button
            type="button"
            aria-label="Bannière précédente"
            onClick={()=>setActive(current=>(current+2)%3)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-black/20 text-lg text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE6FB0]"
          >‹</button>

          <div className="flex items-center gap-2" aria-label={`Bannière ${active+1} sur 3`}>
            {slides.map((_,index)=>(
              <button
                key={index}
                type="button"
                aria-label={`Afficher la bannière ${index+1}`}
                aria-current={active===index?'true':undefined}
                onClick={()=>setActive(index)}
                className={`h-2 rounded-full transition-all duration-300 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE6FB0] ${
                  active===index?'w-8 bg-[#EE6FB0]':'w-2 bg-white/55 hover:bg-white'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Bannière suivante"
            onClick={()=>setActive(current=>(current+1)%3)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-black/20 text-lg text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE6FB0]"
          >›</button>
        </div>
      </div>

      <div className="relative mx-auto -mt-1 w-full max-w-2xl px-4 pb-5 sm:px-5 md:pb-6">
        {search}
      </div>
    </section>
  );
}
