'use client';

import {useEffect,useMemo,useState} from 'react';

const STORAGE_KEY='beautybypndd_recently_viewed';

export default function PersonalizedPromo({codes}:{codes:any[]}){
  const [history,setHistory]=useState<any[]>([]);
  const [ready,setReady]=useState(false);
  const [activeIndex,setActiveIndex]=useState(0);
  const [detailsOpen,setDetailsOpen]=useState(false);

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
      // Afficher aussi les codes ciblés même si le visiteur n'a pas encore consulté leurs produits.
      .sort((a:any,b:any)=>b._personalScore-a._personalScore)
      .slice(0,4);
  },[codes,history,ready]);

  useEffect(()=>{
    setActiveIndex(0);
    setDetailsOpen(false);
    if(matching.length<2)return;
    const timer=window.setInterval(()=>{
      setActiveIndex(current=>(current+1)%matching.length);
    },6500);
    return ()=>window.clearInterval(timer);
  },[matching]);

  if(!ready||!matching.length)return null;
  const promo=matching[activeIndex%matching.length];
  const saving=promo.kind==='percent'?'-'+Number(promo.percent)+' %':'-'+Number(promo.amount)+' DH';
  const targetLabel=promo.target_label||'Valable sur tout le catalogue';
  const expiry=promo.expires_at?new Date(promo.expires_at):null;
  const expiryLabel=expiry&&!Number.isNaN(expiry.getTime())
    ?expiry.toLocaleDateString('fr-MA',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Casablanca'})
    :null;

  return (
    <section className="promo-ticker relative mb-0 mt-0 overflow-hidden border-y border-[#E8DFD2] bg-gradient-to-r from-[#FFFEFC] via-[#F7F2E9] to-[#FFFEFC]" aria-label="Codes promotionnels disponibles">
      <div className="promo-ticker-track py-2" aria-live="polite">
        {[0,1].map(copy=>(
          <span key={copy} className="promo-ticker-message" aria-hidden={copy===1}>
            <span className="promo-ticker-kicker">Offre privilège</span>
            <span className="promo-ticker-separator" aria-hidden="true">✦</span>
            <span>Code <strong className="promo-ticker-code">{promo.code}</strong></span>
            <strong className="promo-ticker-saving">{saving}</strong>
            <span>à saisir dans votre panier</span>
            <span className="promo-ticker-separator" aria-hidden="true">✦</span>
          </span>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2 px-3 pb-2 text-[10px] text-[#6b294d] sm:text-[11px]">
        <span className="truncate">{targetLabel}</span>
        <span aria-hidden="true" className="text-[#C6A15B]">·</span>
        <button
          type="button"
          onClick={()=>setDetailsOpen(open=>!open)}
          aria-expanded={detailsOpen}
          className="shrink-0 font-semibold underline decoration-[#C6A15B] underline-offset-2 hover:text-[#9b5275]"
        >
          {detailsOpen?'Masquer les conditions':'Détails du code'}
        </button>
      </div>
      {detailsOpen&&(
        <div className="border-t border-[#E8DFD2] bg-white/90 px-4 py-3 text-center text-xs text-[#4b1c35]">
          <p className="font-semibold">Code {promo.code} · {saving}</p>
          <p className="mt-1">Application : {targetLabel}.</p>
          {expiryLabel&&<p className="mt-1">Valable jusqu’au {expiryLabel} inclus.</p>}
          {Number(promo.min_subtotal)>0&&<p className="mt-1">Minimum d’achat éligible : {Number(promo.min_subtotal).toLocaleString('fr-MA')} DH.</p>}
          {promo.first_order_only&&<p className="mt-1">Réservé aux clientes qui n’ont encore jamais passé commande.</p>}
          {Array.isArray(promo.excluded_labels)&&promo.excluded_labels.length>0&&<p className="mt-1">Produits exclus : {promo.excluded_labels.join(', ')}.</p>}
          <p className="mt-1 text-[10px] text-[#75636d]">Saisissez ce code dans votre panier. La réduction s’applique uniquement si les conditions du code sont respectées.</p>
        </div>
      )}
    </section>
  );
}
