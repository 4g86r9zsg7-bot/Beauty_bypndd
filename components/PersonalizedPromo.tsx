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

  if(!ready||!matching.length)return null;
  const promo=matching[activeIndex%matching.length];
  const saving=promo.kind==='percent'?Number(promo.percent)+' % de réduction':Number(promo.amount)+' DH de réduction';
  const targetLabel=promo.target_label||'Tout le catalogue';
  const appliesToAll=!promo.target_type||promo.target_type==='all';
  const expiry=promo.expires_at
    ?new Intl.DateTimeFormat('fr-MA',{day:'numeric',month:'long'}).format(new Date(promo.expires_at))
    :null;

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

  return (
    <section className="mb-3 mt-1 w-full" aria-label="Codes promotionnels disponibles">
      <div className="relative mx-auto flex w-full max-w-[1500px] flex-col gap-2 rounded-lg border border-[#eadbd0] bg-[#fbf7f2] px-3 py-2.5 shadow-[0_2px_10px_rgba(75,48,35,0.035)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#98764a]">✦ Offre BeautyByPND</span>
            <strong className="font-serif text-base leading-tight text-[#49382f] sm:text-lg">{saving}</strong>
            <span className="text-[10px] text-[#746257]">{appliesToAll?'sur votre commande':'sur '+targetLabel}</span>
          </div>
          <p className="mt-0.5 text-[10px] leading-snug text-[#8a786b]">
            À saisir dans « Code promo » au panier.
            {expiry&&<> · Jusqu’au {expiry}</>}
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 rounded-md border border-[#e8d9cc] bg-white/85 p-1 sm:justify-start">
          <span className="px-2 font-mono text-xs font-bold tracking-[0.12em] text-[#49382f]">{promo.code}</span>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex min-h-8 items-center justify-center gap-1 rounded-md bg-[#49382f] px-3 text-[10px] font-semibold text-white transition hover:bg-[#654b3e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2"
            aria-label={copyState==='copied'?'Code promo copié':'Copier le code promo'}
          >
            {copyState==='copied'?'Copié !':copyState==='error'?'Réessayer':'Copier'}
            <span aria-hidden="true">{copyState==='copied'?'✓':'⧉'}</span>
          </button>
        </div>
      </div>
      {matching.length>1&&(
        <div className="mt-1.5 flex items-center justify-center gap-1.5" aria-label={`Code ${activeIndex+1} sur ${matching.length}`}>
          {matching.map((item:any,index:number)=>(
            <span key={item.code} className={`h-1 rounded-full transition-all ${index===activeIndex?'w-5 bg-[#C6A15B]':'w-1.5 bg-[#d9c5ce]'}`}/>
          ))}
        </div>
      )}
    </section>
  );
}
