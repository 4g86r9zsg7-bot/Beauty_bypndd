'use client';

import {useEffect,useMemo,useState} from 'react';
import ProductCard from '@/components/ProductCard';

const norm=(s:any)=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const inStock=(p:any)=>Number(p?.stock||0)>0&&(p.availability==null||['available','last'].includes(p.availability));
const score=(p:any)=>(p.is_bestseller?4:0)+(p.featured?3:0)+(p.is_new?2:0)+(Number(p.old_price)>Number(p.price)?1:0);
// Prix effectif : minimum des variantes disponibles, sinon prix produit.
const effectivePrice=(p:any)=>{
  const variants=Array.isArray(p.variants)?p.variants:[];
  const available=variants.filter((v:any)=>Number(v?.stock??1)>0&&v?.available!==false&&!['soldout','out_of_stock'].includes(String(v?.status||'').toLowerCase()));
  const prices=(available.length?available:variants).map((v:any)=>Number(v?.price??p.price)).filter((n:number)=>Number.isFinite(n)&&n>0);
  return prices.length?Math.min(...prices):Number(p.price)||0;
};

function Grid({items}:{items:any[]}){
  if(!items.length)return <p className="mt-4 text-sm text-ink/60">Aucun produit en stock dans cette sélection pour le moment.</p>;
  return (
    <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((p:any)=><ProductCard key={p.id} p={p} presentation="home"/>)}
    </div>
  );
}

export function GiftBudgets({pool}:{pool:any[]}){
  const bands=[
    {id:'moins-200',label:'Moins de 200 DH',test:(n:number)=>n<200},
    {id:'200-400',label:'200 à 400 DH',test:(n:number)=>n>=200&&n<=400},
    {id:'400-plus',label:'400 DH et plus',test:(n:number)=>n>400},
  ];
  const [band,setBand]=useState(bands[0].id);
  const items=useMemo(()=>{
    const b=bands.find(x=>x.id===band)||bands[0];
    return pool.filter(p=>inStock(p)&&b.test(effectivePrice(p)))
      .sort((a:any,c:any)=>score(c)-score(a)||effectivePrice(a)-effectivePrice(c))
      .slice(0,4);
  },[pool,band]);
  return (
    <section aria-label="Idées cadeaux par budget" className="mx-auto mt-10 w-full max-w-6xl px-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">À offrir</p>
      <h2 className="mt-2 font-serif text-3xl text-plum">Idées cadeaux par budget</h2>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Budget cadeau">
        {bands.map(b=>(
          <button key={b.id} type="button" role="tab" aria-selected={band===b.id} onClick={()=>setBand(b.id)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${band===b.id?'border-plum bg-plum text-white':'border-[#E8DFD2] bg-white text-plum hover:border-rose'}`}>
            {b.label}
          </button>
        ))}
      </div>
      <Grid items={items}/>
    </section>
  );
}

const QUESTIONS=[
  {id:'besoin',title:'Ton besoin principal ?',options:[['peau','Ma peau'],['cheveux','Mes cheveux'],['deux','Peau et cheveux']]},
  {id:'peau',title:'Ta peau est plutôt…',options:[['seche','Sèche ou déshydratée'],['mixte','Mixte à grasse'],['sensible','Sensible']]},
  {id:'cheveux',title:'Tes cheveux sont plutôt…',options:[['secs','Secs ou abîmés'],['gras','Vite gras'],['normaux','Normaux']]},
] as const;

export function RoutineQuiz({pool}:{pool:any[]}){
  const [answers,setAnswers]=useState<Record<string,string>>({});
  const step=QUESTIONS.findIndex(q=>!answers[q.id]);
  const done=step===-1;
  const items=useMemo(()=>{
    if(!done)return [];
    const wantSkin=answers.besoin!=='cheveux';
    const wantHair=answers.besoin!=='peau';
    const skinWords:Record<string,string[]>={seche:['hydrat','creme','huile','masque','serum'],mixte:['gel','nettoyant','spf','solaire','mousse'],sensible:['doux','apais','sensible','cica','aloe']};
    const hairWords:Record<string,string[]>={secs:['huile','masque','argan','keratine','repar'],gras:['shampooing','purif','mousse'],normaux:['shampooing','apres','soin']};
    const match=(p:any)=>{
      const text=norm(`${p.name} ${p.brands?.name||''} ${p.categorySlug||''}`);
      let relevance=0;
      if(wantSkin&&(String(p.categorySlug||'').startsWith('soins-visage')||skinWords[answers.peau]?.some(w=>text.includes(w))))relevance+=5;
      if(wantHair&&(String(p.categorySlug||'').startsWith('cheveux')||hairWords[answers.cheveux]?.some(w=>text.includes(w))))relevance+=5;
      return relevance?relevance+score(p):0;
    };
    return pool.filter(inStock).map(p=>({p,s:match(p)})).filter(x=>x.s>0)
      .sort((a,b)=>b.s-a.s).slice(0,4).map(x=>x.p);
  },[pool,answers,done]);
  return (
    <section aria-label="Quiz routine" className="mx-auto mt-10 w-full max-w-6xl px-4">
      <div className="rounded-3xl bg-[#FBF2F6] px-5 py-7 sm:px-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Quiz routine · 3 questions</p>
        <h2 className="mt-2 font-serif text-3xl text-plum">Trouve ta routine</h2>
        {!done?(
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">Question {step+1} / 3</p>
            <p className="mt-2 text-lg font-semibold text-plum">{QUESTIONS[step].title}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {QUESTIONS[step].options.map(([value,label])=>(
                <button key={value} type="button" onClick={()=>setAnswers(a=>({...a,[QUESTIONS[step].id]:value}))}
                  className="rounded-full border border-[#E8DFD2] bg-white px-5 py-2.5 text-sm font-semibold text-plum transition hover:border-rose hover:text-rose">
                  {label}
                </button>
              ))}
            </div>
          </div>
        ):(
          <div className="mt-5">
            <p className="text-sm text-ink/70">Voici une sélection en stock selon tes réponses. Vérifie toujours la fiche et l’emballage avant de commander.</p>
            <Grid items={items}/>
            <button type="button" onClick={()=>setAnswers({})} className="mt-5 rounded-full border border-plum px-5 py-2.5 text-sm font-semibold text-plum transition hover:bg-plum hover:text-white">
              Refaire le quiz
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export function RecentlyViewedHome(){
  const [recent,setRecent]=useState<any[]>([]);
  useEffect(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem('beautybypndd_recently_viewed')||'[]');
      if(Array.isArray(saved))setRecent(saved.filter((p:any)=>p&&p.id&&p.slug&&p.name).slice(0,4));
    }catch{setRecent([]);}
  },[]);
  if(!recent.length)return null;
  return (
    <section aria-label="Vus récemment" className="mx-auto mt-8 w-full max-w-6xl px-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Ton historique</p>
      <h2 className="mt-2 font-serif text-3xl text-plum">Vus récemment</h2>
      <Grid items={recent}/>
    </section>
  );
}
