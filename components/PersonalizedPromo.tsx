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
    <section className="mx-auto mb-4 mt-1 w-full max-w-[1500px] px-4 sm:px-6 lg:px-10" aria-label="Codes promotionnels disponibles">
      <div className="relative overflow-hidden rounded-2xl border border-[#ead8df] bg-gradient-to-r from-[#fffafc] via-[#fbf1f5] to-[#fffafc] px-4 py-4 shadow-[0_5px_18px_rgba(75,28,53,0.055)] sm:px-6">
        <span aria-hidden="true" className="pointer-events-none absolute -right-5 -top-10 font-serif text-8xl text-[#C6A15B]/10">✧</span>
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#98783b]">Offre privilège</span>
              <span aria-hidden="true" className="text-[10px] text-[#C6A15B]">✦</span>
              <span className="text-[10px] text-ink/55">{targetLabel}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-serif text-xl text-plum sm:text-2xl">Profitez de</span>
              <strong className="text-xl font-semibold tracking-wide text-[#98783b] sm:text-2xl">{saving}</strong>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[10px] text-ink/60">
              <span>Code à saisir dans votre panier</span>
              {expiry&&<><span aria-hidden="true">·</span><span>Valable jusqu’au {expiry}</span></>}
            </div>
          </div>
          <div className="relative flex shrink-0 items-center gap-2 self-start sm:self-center">
            <span className="rounded-lg border border-dashed border-[#c9a7b5] bg-white/80 px-3 py-2 font-mono text-sm font-bold tracking-[0.16em] text-plum">{promo.code}</span>
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-plum px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition hover:bg-[#60334b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2"
              aria-label={copyState==='copied'?'Code promo copié':'Copier le code promo'}
            >
              {copyState==='copied'?'Copié !':copyState==='error'?'Réessayer':'Copier'}
              {copyState==='copied'?'✓':'⧉'}
            </button>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {copyState==='copied'?'Code promo copié dans le presse-papiers.':copyState==='error'?'La copie automatique est indisponible. Vous pouvez sélectionner le code pour le copier.':''}
        </p>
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
