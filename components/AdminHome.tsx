
'use client';

import {useMemo,useState} from 'react';
import Link from 'next/link';

type Order={
  id:string;
  number?:number|string;
  name?:string;
  total?:number|string;
  status:string;
  created_at:string;
  items?:any[];
  phone?:string;
  city?:string;
};

type Product={
  id:string;
  name:string;
  sold?:number;
  stock?:number;
  availability?:string;
  active?:boolean;
  variants?:any[];
};

type S={
  orders:number;
  pending:number;
  revenue:string;
  products:number;
  low:number;
  out:number;
  hiddenReviews:number;
  promos:number;
  orderRows?:Order[];
  productRows?:Product[];
};

type Card={
  key:string;
  label:string;
  desc:string;
  badge?:string;
  alert?:boolean;
  icon:string;
  tab?:string;
  href?:string;
};


const stockAlertInfo=(p:Product)=>{
  const variants=Array.isArray(p.variants)?p.variants:[];
  const objectVariants=variants.filter((v:any)=>v&&typeof v==='object');
  if(!objectVariants.length){
    const stock=Number(p.stock)||0;
    return {
      low:!!p.active&&!['preorder','arrival','soldout'].includes(p.availability||'')&&stock>0&&stock<=3,
      out:!!p.active&&p.availability==='soldout',
      lowVariants:[] as any[],
      outVariants:[] as any[]
    };
  }
  const lowVariants=objectVariants.filter((v:any)=>
    ['available','last'].includes(v.status||'available')&&Number(v.stock)>0&&Number(v.stock)<=3
  );
  const outVariants=objectVariants.filter((v:any)=>
    v.status==='soldout'||(Number(v.stock)<=0&&!['preorder','arrival'].includes(v.status||''))
  );
  const hasLegacyVariants=variants.some((v:any)=>typeof v==='string');
  return {
    low:!!p.active&&lowVariants.length>0,
    out:!!p.active&&(p.availability==='soldout'||(!hasLegacyVariants&&outVariants.length===objectVariants.length)),
    lowVariants,
    outVariants
  };
};

const money=(n:number)=>new Intl.NumberFormat('fr-MA',{
  style:'currency',
  currency:'MAD',
  maximumFractionDigits:0
}).format(n);

export default function AdminHome({stats:s,go,editProduct,openOrder}:{
  stats:S;
  go:(t:string)=>void;
  editProduct:(p:Product)=>void;
  openOrder:(o:Order)=>void;
}){
  const [period,setPeriod]=useState<'today'|'7'|'30'|'all'>('7');

  const orders=s.orderRows||[];
  const products=s.productRows||[];

  const delivered=orders.filter(o=>o.status==='delivered');
  const classicOrders=orders.filter(o=>!(o.items||[]).some(i=>i.preorder===true));
  const allPreorderOrders=orders.filter(o=>(o.items||[]).some(i=>i.preorder===true));
  const ongoing=orders.filter(o=>['confirmed','preparing','shipped'].includes(o.status));
  const pending=orders.filter(o=>o.status==='pending');
  const preorderOrders=orders.filter(o=>!['delivered','cancelled'].includes(o.status)&&(o.items||[]).some(i=>i.preorder));

  const periodOrders=useMemo(()=>{
    if(period==='today'){
      const from=new Date();
      from.setHours(0,0,0,0);
      return delivered.filter(o=>new Date(o.created_at)>=from);
    }
    if(period==='all'){
      const from=new Date();
      from.setDate(1);
      from.setHours(0,0,0,0);
      from.setMonth(from.getMonth()-11);
      return delivered.filter(o=>new Date(o.created_at)>=from);
    }
    const days=Number(period);
    const from=new Date();
    from.setHours(0,0,0,0);
    from.setDate(from.getDate()-days+1);
    return delivered.filter(o=>new Date(o.created_at)>=from);
  },[orders,period]);

  const periodRevenue=periodOrders.reduce((sum,o)=>sum+Number(o.total||0),0);
  const average=delivered.length
    ?delivered.reduce((sum,o)=>sum+Number(o.total||0),0)/delivered.length
    :0;

  const chart=useMemo(()=>{
    const count=period==='today'?1:period==='7'?7:period==='30'?30:12;
    return Array.from({length:count},(_,i)=>{
      const date=new Date();
      if(period==='today'){
        date.setHours(0,0,0,0);
      }else if(period==='all'){
        date.setDate(1);
        date.setMonth(date.getMonth()-(count-1-i));
      }else{
        date.setHours(0,0,0,0);
        date.setDate(date.getDate()-(count-1-i));
      }

      const total=periodOrders
        .filter(o=>{
          const d=new Date(o.created_at);
          return period==='all'
            ?d.getFullYear()===date.getFullYear()&&d.getMonth()===date.getMonth()
            :d.toDateString()===date.toDateString();
        })
        .reduce((sum,o)=>sum+Number(o.total||0),0);

      return {
        label:period==='all'
          ?date.toLocaleDateString('fr-FR',{month:'short',year:'2-digit'})
          :date.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}),
        total
      };
    });
  },[period,periodOrders]);

  const maxBar=Math.max(1,...chart.map(x=>x.total));

  const best=products
    .filter(p=>Number(p.sold||0)>0)
    .sort((a,b)=>Number(b.sold||0)-Number(a.sold||0))
    .slice(0,5);

  const low=products.filter(p=>stockAlertInfo(p).low);

  const out=products.filter(p=>stockAlertInfo(p).out);

  const recentOrders=[...orders]
    .sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime())
    .slice(0,5);

  const todayStart=new Date();todayStart.setHours(0,0,0,0);
  const todayOrders=orders.filter(o=>new Date(o.created_at)>=todayStart);
  const cancelled=orders.filter(o=>o.status==='cancelled');
  const urgentStock=[...out,...low.filter(p=>!out.some(x=>x.id===p.id))].sort((a,b)=>Number(b.sold||0)-Number(a.sold||0));

  const statusLabels:Record<string,string>={
    pending:'En attente',confirmed:'Confirmée',preparing:'En préparation',
    shipped:'Expédiée',delivered:'Livrée',cancelled:'Annulée'
  };

  const cards:Card[]=[
    {
      key:'orders',tab:'orders',label:'Commandes',
      desc:'Suivre, confirmer et livrer les commandes',
      badge:pending.length?`${pending.length} en attente`:`${s.orders} au total`,
      alert:pending.length>0,icon:'▤'
    },
    {
      key:'products',tab:'products',label:'Produits',
      desc:'Prix, stock, disponibilité et mise en avant',
      badge:`${s.products} produits${out.length?` · ${out.length} épuisés`:''}`,
      alert:low.length>0,icon:'◇'
    },
    {
      key:'new',tab:'new',label:'Ajouter un produit',
      desc:'Créer un produit avec ses variantes et photos',
      icon:'+'
    },
    {
      key:'offers',href:'/admin/offres',label:'Offres & Packs',
      desc:'Packs, 2+1 offert, dates et quantités',
      icon:'♧'
    },
    {
      key:'promos',tab:'promos',label:'Codes promo',
      desc:'Créer et suivre les codes de réduction',
      badge:`${s.promos} actif${s.promos>1?'s':''}`,
      icon:'%'
    },
    {
      key:'reviews',tab:'reviews',label:'Avis clientes',
      desc:'Valider les avis avant leur publication',
      badge:s.hiddenReviews?`${s.hiddenReviews} à valider`:undefined,
      alert:s.hiddenReviews>0,icon:'☆'
    },
    {
      key:'categories',href:'/admin/categories',
      label:'Catégories & marques',
      desc:'Ordre, images et logos des marques',
      icon:'▦'
    },
    {
      key:'banner',href:'/admin/banniere',
      label:'Bannière d’accueil',
      desc:'Changer l’image de la bannière',
      icon:'▧'
    },
    {
      key:'site',href:'/',
      label:'Voir le site',
      desc:'Ouvrir la boutique comme vos clientes',
      icon:'↗'
    }
  ];

  const cls="group flex items-start gap-4 rounded-2xl border border-sand bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-plum hover:shadow-md active:scale-[0.99]";

  const inner=(c:Card)=>(
    <>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blush text-2xl text-plum transition group-hover:bg-plum group-hover:text-white">
        {c.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-xl text-plum">{c.label}</span>
        <span className="mt-0.5 block text-xs text-ink/60">{c.desc}</span>
        {c.badge&&(
          <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] ${c.alert?'bg-rose text-white':'bg-sand text-ink/70'}`}>
            {c.badge}
          </span>
        )}
      </span>
      <span className="self-center text-plum/40" aria-hidden="true">›</span>
    </>
  );

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">
          BeautyByPND · Administration
        </p>
        <h1 className="mt-1 font-serif text-3xl text-plum">Tableau de bord</h1>
        <p className="mt-1 text-sm text-ink/60">
          Vue d’ensemble de votre boutique
        </p>
      </div>

      <section className="rounded-2xl border border-[#EAD9C2] bg-[#FBF7F1] p-4 sm:p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A77B3C]">Lancement</p>
        <h2 className="mt-1 font-serif text-xl text-plum">Aujourd’hui en un coup d’œil</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><p className="font-serif text-2xl text-plum">{todayOrders.length}</p><p className="text-[11px] text-ink/60">Commandes du jour</p></div>
          <div><p className="font-serif text-2xl text-plum">{delivered.length}</p><p className="text-[11px] text-ink/60">Livrées au total</p></div>
          <div><p className="font-serif text-2xl text-plum">{cancelled.length}</p><p className="text-[11px] text-ink/60">Annulées / refusées à distinguer</p></div>
          <div><p className="font-serif text-2xl text-plum">{money(average)}</p><p className="text-[11px] text-ink/60">Panier moyen livré</p></div>
        </div>
        {urgentStock.length>0&&<p className="mt-4 text-xs text-ink/70">Stock urgent trié par ventes : <b className="text-plum">{urgentStock.slice(0,3).map(p=>p.name).join(' · ')}</b>{urgentStock.length>3?` · +${urgentStock.length-3}`:''}</p>}
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-sand bg-white p-4">
          <p className="text-xs text-ink/60">Chiffre d’affaires livré</p>
          <p className="mt-2 font-serif text-2xl text-plum">{s.revenue}</p>
          <p className="mt-1 text-[11px] text-ink/50">Commandes livrées uniquement</p>
        </div>
        <div className="rounded-2xl border border-sand bg-white p-4">
          <p className="text-xs text-ink/60">Commandes livrées</p>
          <p className="mt-2 font-serif text-2xl text-plum">{delivered.length}</p>
          <p className="mt-1 text-[11px] text-ink/50">Terminées</p>
        </div>
        <div className="rounded-2xl border border-sand bg-white p-4">
          <p className="text-xs text-ink/60">Ventes en cours</p>
          <p className="mt-2 font-serif text-2xl text-plum">{ongoing.length}</p>
          <p className="mt-1 text-[11px] text-ink/50">Confirmées à livrer</p>
        </div>
        <div className={`rounded-2xl border p-4 ${pending.length?'border-rose/40 bg-blush/40':'border-sand bg-white'}`}>
          <p className="text-xs text-ink/60">À traiter</p>
          <p className="mt-2 font-serif text-2xl text-plum">{pending.length}</p>
          <p className="mt-1 text-[11px] text-ink/50">Commandes en attente</p>
        </div>
        <button type="button" onClick={()=>go('orders')} className="rounded-2xl border border-sand bg-white p-4 text-left transition hover:border-plum">
          <p className="text-xs text-ink/60">Commandes classiques</p>
          <p className="mt-2 font-serif text-2xl text-plum">{classicOrders.length}</p>
          <p className="mt-1 text-[11px] text-ink/50">Sans article en précommande</p>
        </button>
        <button type="button" onClick={()=>go('orders')} className="rounded-2xl border border-sand bg-white p-4 text-left transition hover:border-plum">
          <p className="text-xs text-ink/60">Précommandes</p>
          <p className="mt-2 font-serif text-2xl text-plum">{allPreorderOrders.length}</p>
          <p className="mt-1 text-[11px] text-ink/50">Commandes contenant un article en précommande</p>
        </button>
      </div>

      <section className="rounded-2xl border border-sand bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl text-plum">Chiffre d’affaires</h2>
            <p className="mt-1 text-xs text-ink/60">Commandes livrées uniquement</p>
          </div>
          <div className="flex rounded-full bg-blush p-1 text-xs">
            {([
              ['today',"Aujourd’hui"],
              ['7','7 jours'],

              ['30','30 jours'],
              ['all','12 mois']
            ] as const).map(([v,label])=>(
              <button
                key={v}
                type="button"
                onClick={()=>setPeriod(v)}
                className={`rounded-full px-3 py-2 transition ${period===v?'bg-plum text-white':'text-plum'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 font-serif text-3xl text-plum">{money(periodRevenue)}</p>
        <p className="mt-1 text-xs text-ink/50">
          {periodOrders.length} commande(s) livrée(s) sur cette période
        </p>

        <div className="mt-6 flex h-36 items-end gap-1.5">
          {chart.map((x,i)=>(
            <div key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <div className="flex h-full w-full items-end">
                <div
                  title={`${x.label} : ${money(x.total)}`}
                  className="w-full rounded-t-md bg-rose/80 transition-all"
                  style={{height:`${x.total?Math.max(5,x.total/maxBar*100):2}%`}}
                />
              </div>
              {(period!=='30'||i%5===0||i===chart.length-1)&&(
                <span className="whitespace-nowrap text-[9px] text-ink/50">{x.label}</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-sand pt-4">
          <p className="text-xs text-ink/60">Panier moyen depuis le début de l’activité</p>
          <p className="mt-1 font-semibold text-plum">{money(average)}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-sand bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-rose">Organisation</p>
            <h2 className="mt-1 font-serif text-xl text-plum">Centre des tâches</h2>
            <p className="mt-1 text-xs text-ink/60">Les commandes qui nécessitent une action, classées par priorité.</p>
          </div>
          <button type="button" onClick={()=>go('orders')} className="rounded-full border border-sand px-3 py-2 text-xs font-semibold text-plum hover:border-plum">
            Toutes les commandes
          </button>
        </div>

        {(()=>{
          const isPreorder=(o:Order)=>(o.items||[]).some(i=>i.preorder===true);
          const oldestFirst=(a:Order,b:Order)=>new Date(a.created_at).getTime()-new Date(b.created_at).getTime();
          const taskGroups=[
            {key:'pending',title:'À confirmer',hint:'Nouvelles commandes',orders:orders.filter(o=>o.status==='pending').sort(oldestFirst),tone:'rose'},
            {key:'prepare',title:'À préparer',hint:'Commandes classiques confirmées',orders:orders.filter(o=>o.status==='confirmed'&&!isPreorder(o)).sort(oldestFirst),tone:'plum'},
            {key:'dispatch',title:'À expédier',hint:'Préparation terminée',orders:orders.filter(o=>o.status==='preparing'&&!isPreorder(o)).sort(oldestFirst),tone:'plum'},
            {key:'delivery',title:'Livraison à finaliser',hint:'Commandes en livraison',orders:orders.filter(o=>o.status==='shipped'&&!isPreorder(o)).sort(oldestFirst),tone:'plum'},
            {key:'preorder',title:'Précommandes à suivre',hint:'Commandes actives contenant une précommande',orders:preorderOrders.filter(o=>o.status!=='pending').sort(oldestFirst),tone:'sand'}
          ];
          const totalTasks=taskGroups.reduce((sum,g)=>sum+g.orders.length,0);
          const ageLabel=(createdAt:string)=>{
            const time=new Date(createdAt).getTime();
            if(!Number.isFinite(time))return '';
            const hours=Math.max(0,Math.floor((Date.now()-time)/3600000));
            if(hours<1)return 'Reçue il y a moins d’1 h';
            if(hours<24)return 'Reçue il y a '+hours+' h';
            const days=Math.floor(hours/24);
            return 'Reçue il y a '+days+' j';
          };
          const isLate=(o:Order)=>Date.now()-new Date(o.created_at).getTime()>(o.status==='pending'?24:48)*3600000;
          const lateOrders=taskGroups.flatMap(group=>group.orders).filter(isLate).sort(oldestFirst);
          return (
            <>
              {lateOrders.length>0&&(
                <div className="mt-4 rounded-xl border border-rose/30 bg-blush/40 p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose">Priorité du jour</p>
                      <p className="mt-1 text-sm font-semibold text-plum">
                        {lateOrders.length} commande(s) à surveiller
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink/60">
                        En attente depuis plus de 24 h ou en cours depuis plus de 48 h
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-rose px-3 py-1 text-xs font-semibold text-white">
                      {lateOrders.length}
                    </span>
                  </div>
                  <div className="mt-3 divide-y divide-rose/10 rounded-lg border border-rose/15 bg-white">
                    {lateOrders.slice(0,3).map(o=>(
                      <button key={o.id} type="button" onClick={()=>openOrder(o)} className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-blush/20">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose text-sm font-semibold text-white">!</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-plum">
                            {o.number?'#'+o.number:'Commande'} · {o.name||'Cliente'}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-ink/55">
                            {statusLabels[o.status]||o.status} · {ageLabel(o.created_at)}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold text-plum">Ouvrir ›</span>
                      </button>
                    ))}
                  </div>
                  {lateOrders.length>3&&(
                    <button type="button" onClick={()=>go('orders')} className="mt-2 text-xs font-semibold text-plum underline">
                      Voir les {lateOrders.length} commandes à surveiller
                    </button>
                  )}
                </div>
              )}
              {(out.length>0||low.length>0)&&(
                <div className="mt-4 rounded-xl border border-sand bg-[#FCFAF8] p-3 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose">Stock</p>
                      <p className="mt-1 text-sm font-semibold text-plum">Réapprovisionnement prioritaire</p>
                      <p className="mt-0.5 text-[11px] text-ink/60">Produits épuisés et stocks bientôt à renouveler</p>
                    </div>
                    <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold text-plum">{out.length+low.length} produit(s)</span>
                  </div>
                  <div className="mt-3 divide-y divide-sand rounded-lg border border-sand bg-white">
                    {[...out,...low.filter(p=>!out.some(x=>x.id===p.id))].slice(0,4).map(p=>{
                      const info=stockAlertInfo(p);
                      const detail=info.out
                        ?(info.outVariants.length?'Variantes épuisées':'Stock épuisé')
                        :info.lowVariants.length
                          ?info.lowVariants.map((v:any)=>`${v.name||'Variante'} : ${Number(v.stock)||0}`).join(' · ')
                          :String(p.stock||0)+' restant(s)';
                      return (
                        <div key={p.id} className="flex items-center gap-3 p-3">
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${info.out?'bg-rose text-white':'bg-blush text-plum'}`}>
                            {info.out?'!':'↓'}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-plum">{p.name}</span>
                            <span className={`mt-0.5 block text-[11px] ${info.out?'text-rose':'text-ink/55'}`}>{detail}</span>
                          </span>
                          <button type="button" onClick={()=>editProduct(p)} className="shrink-0 rounded-full border border-sand px-3 py-1.5 text-xs font-semibold text-plum transition hover:border-plum">
                            Réapprovisionner
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {out.length+low.filter(p=>!out.some(x=>x.id===p.id)).length>4&&(
                    <button type="button" onClick={()=>go('products')} className="mt-2 text-xs font-semibold text-plum underline">
                      Voir toutes les alertes de stock
                    </button>
                  )}
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {taskGroups.map(group=>(
                  <div key={group.key} className="rounded-xl bg-blush/40 p-3">
                    <p className="text-xl font-semibold text-plum">{group.orders.length}</p>
                    <p className="text-[11px] font-medium text-ink/70">{group.title}</p>
                  </div>
                ))}
              </div>
              {totalTasks===0?(
                <p className="mt-4 rounded-xl border border-sand bg-[#FCFAF8] p-4 text-sm text-ink/65">Tout est à jour. Aucune commande ne nécessite d’action pour le moment.</p>
              ):(
                <div className="mt-4 space-y-4">
                  {taskGroups.filter(group=>group.orders.length>0).map(group=>(
                    <div key={group.key}>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-plum">{group.title}</h3>
                          <p className="text-[11px] text-ink/50">{group.hint}</p>
                        </div>
                        <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] text-ink/70">{group.orders.length}</span>
                      </div>
                      <div className="divide-y divide-sand rounded-xl border border-sand">
                        {group.orders.slice(0,3).map(o=>{
                          const late=isLate(o);
                          const preorder=isPreorder(o);
                          return (
                            <button key={o.id} type="button" onClick={()=>openOrder(o)} className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-blush/20">
                              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${late?'bg-rose text-white':'bg-blush text-plum'}`}>
                                {late?'!':'›'}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-2">
                                  <span className="truncate text-sm font-semibold text-plum">{o.number?'#'+o.number:'Commande'} · {o.name||'Cliente'}</span>
                                  {late&&<span className="rounded-full bg-rose/10 px-2 py-0.5 text-[10px] font-semibold text-rose">À surveiller</span>}
                                </span>
                                <span className="mt-0.5 block text-[11px] text-ink/55">{ageLabel(o.created_at)} · {preorder?'Précommande':'Classique'}</span>
                              </span>
                              <span className="shrink-0 text-right">
                                <span className="block text-sm font-semibold text-plum">{money(Number(o.total||0))}</span>
                                <span className="text-[10px] text-ink/45">Ouvrir</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {group.orders.length>3&&<button type="button" onClick={()=>go('orders')} className="mt-2 text-xs font-semibold text-plum underline">Voir les {group.orders.length} commandes</button>}
                    </div>
                  ))}
                </div>
              )}
            </>
          );
        })()}

        {(low.length>0||out.length>0)&&<div className="mt-5 space-y-2 border-t border-sand pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">Stocks à vérifier</p>
          {[...out,...low].slice(0,5).map(p=>{
            const info=stockAlertInfo(p);
            const details=info.lowVariants.length
              ?info.lowVariants.map((v:any)=>`${v.name||'Variante'} : ${Number(v.stock)||0} restant(s)`).join(' · ')
              :info.outVariants.length&&info.outVariants.length===((p.variants||[]).filter((v:any)=>v&&typeof v==='object').length)
              ?'Toutes les variantes sont épuisées'
              :String(p.stock||0)+' restant(s)';
            return <div key={p.id} className="flex items-center justify-between gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              <span className="text-xs text-rose">{info.out?'Épuisé':details}</span>
              <button type="button" onClick={()=>editProduct(p)} className="text-xs underline">Modifier</button>
            </div>;
          })}
        </div>}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-sand bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-plum">Alertes de stock</h2>
            <span className="rounded-full bg-blush px-3 py-1 text-xs text-plum">
              {low.length+out.length}
            </span>
          </div>
          {low.length===0&&out.length===0?(
            <p className="mt-4 text-sm text-ink/60">Aucune alerte de stock.</p>
          ):(
            <div className="mt-3 space-y-3">
              {low.slice(0,4).map(p=>{
                const info=stockAlertInfo(p);
                const detail=info.lowVariants.length
                  ?info.lowVariants.map((v:any)=>`${v.name||'Variante'} : ${Number(v.stock)||0}`).join(' · ')
                  :String(p.stock||0)+' restant(s)';
                return <div key={p.id} className="flex justify-between gap-2 text-sm">
                  <span className="truncate">{p.name}</span>
                  <span className="shrink-0 text-rose">{detail}</span>
                </div>;
              })}
              {out.slice(0,3).map(p=>(
                <div key={p.id} className="flex justify-between gap-2 text-sm">
                  <span className="truncate">{p.name}</span>
                  <span className="shrink-0 text-red-700">Épuisé{stockAlertInfo(p).outVariants.length?' · variantes':''}</span>
                </div>
              ))}
            </div>
          )}
          <button type="button" onClick={()=>go('products')} className="mt-4 text-xs font-semibold text-plum underline">
            Gérer les produits
          </button>
        </div>

        <div className="rounded-2xl border border-sand bg-white p-4">
          <h2 className="font-serif text-xl text-plum">Meilleures ventes</h2>
          {best.length===0?(
            <p className="mt-4 text-sm text-ink/60">Aucune vente enregistrée pour le moment.</p>
          ):(
            <div className="mt-3 space-y-3">
              {best.map((p,i)=>(
                <div key={p.id} className="flex items-center gap-3 text-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-xs text-plum">{i+1}</span>
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  <span className="shrink-0 font-semibold text-plum">{p.sold} vendus</span>
                </div>
              ))}
            </div>
          )}
          <button type="button" onClick={()=>go('products')} className="mt-4 text-xs font-semibold text-plum underline">
            Voir les produits
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-sand bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl text-plum">Dernières commandes</h2>
            <p className="mt-1 text-xs text-ink/60">Les 5 commandes les plus récentes</p>
          </div>
          <button type="button" onClick={()=>go('orders')} className="text-xs font-semibold text-plum underline">
            Tout voir
          </button>
        </div>
        {recentOrders.length===0?(
          <p className="mt-4 text-sm text-ink/60">Aucune commande pour le moment.</p>
        ):(
          <div className="mt-3 divide-y divide-sand">
            {recentOrders.map(o=>{
              const isPreorder=(o.items||[]).some(i=>i.preorder===true);
              return (
                <button key={o.id} type="button" onClick={()=>go('orders')} className="flex w-full items-center gap-3 py-3 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-plum">{o.name||'Cliente'}</span>
                    <span className="mt-0.5 block text-[11px] text-ink/50">
                      {o.number? `#${o.number} · `:''}{new Date(o.created_at).toLocaleDateString('fr-FR')} · {isPreorder?'Précommande':'Classique'}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-semibold text-plum">{money(Number(o.total||0))}</span>
                    <span className="mt-0.5 block text-[10px] text-ink/60">{statusLabels[o.status]||o.status}</span>
                  </span>
                  <span className="text-plum/40" aria-hidden="true">›</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div>
        <h2 className="mb-3 font-serif text-xl text-plum">Gestion de la boutique</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {cards.map(c=>c.href
            ?<Link key={c.key} href={c.href} className={cls}>{inner(c)}</Link>
            :<button key={c.key} type="button" onClick={()=>go(c.tab as string)} className={cls}>{inner(c)}</button>
          )}
        </div>
      </div>
    </div>
  );
}
