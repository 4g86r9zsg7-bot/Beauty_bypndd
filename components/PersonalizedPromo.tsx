'use client';

import {useEffect,useMemo,useState} from 'react';

const STORAGE_KEY='beautybypndd_recently_viewed';

export default function PersonalizedPromo({codes}:{codes:any[]}){
  const [history,setHistory]=useState<any[]>([]);
  const [ready,setReady]=useState(false);
  const [activeIndex,setActiveIndex]=useState(0);
  const [copyState,setCopyState]=useState<'idle'|'copied'|'error'>('idle');

  useEffect(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
      setHistory(Array.isArray(saved)?saved.slice(0,8):[]);
    }catch{
      setHistory([]);
    }
    setReady(true);
  },[]);

  const matching=useMemo(()=>{
    if(!ready||!Array.isArray(codes))return [];
    const score=(promo:any)=>{
      const target=promo.target_type||'all';
      if(target==='all')return 1;
      const index=history.findIndex((item:any)=>{
        if(!item)return false;
        if(target==='product')return item.id===promo.target_id;
        if(target==='variant'){
          return item.id===promo.target_id&&
            Array.isArray(item.variants)&&
            item.variants.some((v:any)=>String(typeof v==='string'?v:v?.name||'').trim().toLowerCase()===String(promo.target_variant||'').trim().toLowerCase());
        }
        if(target==='brand')return item.brand_id===promo.target_id;
        if(target==='category')return item.category_id===promo.target_id;
        return false;
      });
      if(index<0)return 0;
      const weight=target==='product'?100:target==='variant'?110:target==='brand'?70:50;
      return weight+(history.length-index);
    };
    return [...codes]
      .map((promo:any)=>({...promo,_personalScore:score(promo)}))
      .filter((promo:any)=>promo._personalScore>0)
      .sort((a:any,b:any)=>b._personalScore-a._personalScore)
      .slice(0,4);
  },[codes,history,ready]);

  useEffect(()=>{
    setActiveIndex(0);
    if(matching.length<2)return;
    const timer=window.setInterval(()=>{
      setActiveIndex(current=>(current+1)%matching.length);
    },6500);
    return ()=>window.clearInterval(timer);
  },[matching]);

  useEffect(()=>{
    setCopyState('idle');
  },[activeIndex]);

  const copyCode=async()=>{
    if(!promo?.code)return;
    try{
      await navigator.clipboard.writeText(String(promo.code));
      setCopyState('copied');
      window.setTimeout(()=>setCopyState('idle'),2200);
    }catch{
      setCopyState('error');
    }
  };

  if(!ready||!matching.length)return null;
  const promo=matching[activeIndex%matching.length];
  const saving=promo.kind==='percent'?'-'+Number(promo.percent)+' %':'-'+Number(promo.amount)+' DH';
  const targetLabel=promo.target_label||'Valable sur tout le catalogue';
  const expiry=promo.expires_at
    ?new Intl.DateTimeFormat('fr-MA',{day:'numeric',month:'long'}).format(new Date(promo.expires_at))
    :null;

  return (
    <section className="mb-3 mt-1 w-full" aria-label="Codes promotionnels disponibles">
      <div className="relative w-full overflow-hidden border-y border-[#ead8df] bg-gradient-to-r from-[#fffafc] via-[#f8edf2] to-[#fffafc] shadow-[0_3px_14px_rgba(75,28,53,0.045)]">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#d9bd83] via-[#C6A15B] to-[#d9bd83]" aria-hidden="true"/>
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6 lg:px-10">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#98783b] sm:text-[9px]">Offre privilège</span>
              <span aria-hidden="true" className="text-[9px] text-[#C6A15B]">✦</span>
              <span className="hidden truncate text-[10px] text-ink/50 sm:inline">{targetLabel}</span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
              <strong className="font-serif text-xl leading-none text-plum sm:text-2xl">{saving}</strong>
              <span className="text-[10px] text-ink/65 sm:text-xs">sur votre commande</span>
              {expiry&&<span className="text-[9px] text-ink/50 sm:text-[10px]">· Jusqu’au {expiry}</span>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#e7d5dc] bg-white/75 p-1">
            <span className="px-2 py-1.5 font-mono text-[10px] font-bold tracking-[0.1em] text-plum sm:px-3 sm:text-xs">{promo.code}</span>
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-md bg-plum px-3 py-1.5 text-[9px] font-semibold text-white transition hover:bg-[#60334b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2 sm:min-h-9 sm:px-4 sm:text-[10px]"
              aria-label={copyState==='copied'?'Code promo copié':'Copier le code promo'}
            >
              {copyState==='copied'?'Copié !':copyState==='error'?'Réessayer':'Copier'}
              <span aria-hidden="true">{copyState==='copied'?'✓':'⧉'}</span>
            </button>
          </div>
        </div>
      </div>
      {matching.length>1&&(
        <div className="mt-2 flex items-center justify-center gap-1.5" aria-label={`Code ${activeIndex+1} sur ${matching.length}`}>
          {matching.map((item:any,index:number)=>(
            <span key={item.code} className={`h-1 rounded-full transition-all ${index===activeIndex?'w-5 bg-[#C6A15B]':'w-1.5 bg-[#d9c5ce]'}`}/>
          ))}
        </div>
      )}
    </section>
  );
}
