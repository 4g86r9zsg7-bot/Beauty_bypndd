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
  const saving=promo.kind==='percent'?Number(promo.percent)+' % de réduction':' '+Number(promo.amount)+' DH de réduction';
  const targetLabel=promo.target_label||'Valable sur tout le catalogue';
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
    <section className="mb-4 mt-2 w-full" aria-label="Codes promotionnels disponibles">
      <div className="relative mx-auto w-full max-w-[1500px] overflow-hidden rounded-xl border border-[#eadbd0] bg-[#fbf7f2] shadow-[0_4px_18px_rgba(75,48,35,0.045)]">
        <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(250px,0.72fr)] sm:items-center sm:gap-6 sm:p-5 lg:px-7">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#98764a]">
              <span aria-hidden="true">✦</span>
              Votre avantage BeautyByPND
            </div>
            <h2 className="font-serif text-xl leading-tight text-[#49382f] sm:text-2xl">
              Un petit privilège pour votre commande.
            </h2>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[#746257] sm:text-sm">
              {appliesToAll
                ? <>Utilisez ce code pour profiter de <strong className="font-semibold text-[#49382f]">{saving}</strong> sur vos achats éligibles.</>
                : <>Ce code vous permet de profiter de <strong className="font-semibold text-[#49382f]">{saving}</strong> sur : <strong className="font-semibold text-[#49382f]">{targetLabel}</strong>.</>}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#8a786b]">
              <span>{appliesToAll?'Offre valable sur tout le catalogue':targetLabel}</span>
              {expiry&&<span>· Offre valable jusqu’au {expiry}</span>}
            </div>
          </div>

          <div className="rounded-lg border border-[#e8d9cc] bg-white/85 p-3 sm:p-4">
            <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#98764a]">Votre code promo</div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="min-w-0 break-all font-mono text-lg font-bold tracking-[0.12em] text-[#49382f] sm:text-xl">{promo.code}</span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#49382f] px-3 text-[10px] font-semibold text-white transition hover:bg-[#654b3e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2"
                aria-label={copyState==='copied'?'Code promo copié':'Copier le code promo'}
              >
                {copyState==='copied'?'Copié !':copyState==='error'?'Réessayer':'Copier le code'}
                <span aria-hidden="true">{copyState==='copied'?'✓':'⧉'}</span>
              </button>
            </div>
            <div className="mt-3 border-t border-[#eee4dc] pt-2.5 text-[10px] leading-relaxed text-[#746257]">
              À saisir dans le champ <strong className="font-semibold text-[#49382f]">« Code promo »</strong> de votre panier avant de valider la commande.
            </div>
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
