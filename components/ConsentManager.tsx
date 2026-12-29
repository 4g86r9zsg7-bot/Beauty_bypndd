'use client';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {CONSENT_EVENT,OPEN_CONSENT_EVENT,getConsent,isProductionHost,setConsent,type ConsentChoice} from '@/lib/consent';

let pixelsLoaded=false;
function loadPixels(){
  if(pixelsLoaded||typeof window==='undefined')return;
  pixelsLoaded=true;
  const w=window as any;
  // Meta Pixel
  if(!w.fbq){
    const n:any=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!w._fbq)w._fbq=n;
    n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
    const t=document.createElement('script');t.async=true;t.src='https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(t);
  }
  w.fbq('consent','grant');
  w.fbq('init','1521918709857430');
  w.fbq('trackSingle','1521918709857430','PageView');
  // TikTok Pixel
  if(!w.ttq){
    const ttq:any=w.ttq=[];
    ttq.methods=['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie','holdConsent','revokeConsent','grantConsent'];
    ttq.setAndDefer=function(t:any,e:string){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
    for(const method of ttq.methods)ttq.setAndDefer(ttq,method);
    ttq.load=function(id:string){
      ttq._i=ttq._i||{};ttq._i[id]=[];ttq._t=ttq._t||{};ttq._t[id]=+new Date;
      const s=document.createElement('script');s.async=true;s.src=`https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${id}&lib=ttq`;
      document.head.appendChild(s);
    };
    w.TiktokAnalyticsObject='ttq';
  }
  w.ttq.grantConsent?.();
  w.ttq.enableCookie?.();
  w.ttq.load('DCOFMBRC77UEVIM7U6B0');
  w.ttq.page();
}
function revokePixels(){
  const w=window as any;
  try{w.fbq?.('consent','revoke');}catch{}
  try{w.ttq?.revokeConsent?.();w.ttq?.disableCookie?.();}catch{}
  try{w.gtag?.('consent','update',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});}catch{}
}

export default function ConsentManager(){
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    if(!isProductionHost())return;
    const choice=getConsent();
    if(choice==='accepted')loadPixels();
    else if(!choice)setVisible(true);
    const onOpen=()=>setVisible(true);
    window.addEventListener(OPEN_CONSENT_EVENT,onOpen);
    return ()=>window.removeEventListener(OPEN_CONSENT_EVENT,onOpen);
  },[]);
  const choose=(choice:ConsentChoice)=>{
    setConsent(choice);
    setVisible(false);
    if(choice==='accepted')loadPixels();
    else revokePixels();
  };
  if(!visible)return null;
  return (
    <div role="dialog" aria-label="Consentement cookies" className="fixed inset-x-3 bottom-3 z-[950] mx-auto max-w-xl rounded-3xl border border-plum/15 bg-white p-5 shadow-2xl sm:inset-x-6 sm:bottom-6">
      <p className="font-serif text-xl text-plum">Cookies et mesure d’audience</p>
      <p className="mt-2 text-sm leading-relaxed text-ink/70">
        Nous utilisons Google Analytics, Meta et TikTok pour mesurer les visites, les ajouts au panier et les commandes, seulement si tu acceptes. Refuser ne bloque pas tes achats.
        {' '}<Link href="/confidentialite" className="font-medium text-plum underline underline-offset-4">En savoir plus</Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={()=>choose('refused')} className="min-h-11 rounded-full border border-plum/30 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-plum">Refuser</button>
        <button type="button" onClick={()=>choose('accepted')} className="min-h-11 rounded-full bg-plum px-4 text-xs font-semibold uppercase tracking-[0.12em] text-white">Accepter</button>
      </div>
    </div>
  );
}
