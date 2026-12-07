'use client';

import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';
import AdminSubNav from '@/components/AdminSubNav';

type Order={
  id:string;number?:string|number|null;name?:string|null;phone?:string|null;
  address?:string|null;city?:string|null;status:string;total?:number|string|null;
  created_at:string;items?:any[]|null;delivery_fee?:number|string|null;
};
type Customer={key:string;name:string;phone:string;orders:Order[];lastOrder:string;total:number};

const STATUS:Record<string,string>={pending:'En attente',confirmed:'Confirmée',preparing:'En préparation',shipped:'En livraison',delivered:'Livrée',cancelled:'Annulée'};
const digits=(v:string)=>String(v||'').replace(/\\D/g,'');
const waNumber=(v:string)=>{const d=digits(v);return d.startsWith('0')?'212'+d.slice(1):d;};
const money=(v:any)=>eur(Number(v)||0);

export default function AdminCustomers(){
  const [loading,setLoading]=useState(true);
  const [authorized,setAuthorized]=useState<boolean|null>(null);
  const [orders,setOrders]=useState<Order[]>([]);
  const [query,setQuery]=useState('');
  const [selectedKey,setSelectedKey]=useState('');
  const [message,setMessage]=useState('');

  useEffect(()=>{void load();},[]);
  const load=async()=>{
    setLoading(true);
    const {data:{user},error:userError}=await supabase.auth.getUser();
    if(userError||!user){setAuthorized(false);setLoading(false);return;}
    const {data:admin,error:adminError}=await supabase.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();
    if(adminError||!admin){setAuthorized(false);setLoading(false);return;}
    setAuthorized(true);
    const {data,error}=await supabase.from('orders').select('id,number,name,phone,address,city,status,total,created_at,items,delivery_fee').order('created_at',{ascending:false});
    if(error)setMessage('Chargement des clients impossible : '+error.message);
    else setOrders((data||[]) as Order[]);
    setLoading(false);
  };

  const customers=useMemo(()=>{
    const groups=new Map<string,Order[]>();
    for(const order of orders){
      const phone=digits(order.phone||'');
      const key=phone?'phone:'+phone:'fallback:'+String(order.name||'').trim().toLocaleLowerCase('fr')+'|'+String(order.city||'').trim().toLocaleLowerCase('fr');
      if(key==='fallback:|')continue;
      groups.set(key,[...(groups.get(key)||[]),order]);
    }
    return Array.from(groups.entries()).map(([key,list])=>{
      const sorted=[...list].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime());
      const latest=sorted[0];
      return {key,name:String(latest.name||'Client sans nom'),phone:String(latest.phone||''),orders:sorted,lastOrder:latest.created_at,total:list.reduce((sum,o)=>sum+(Number(o.total)||0),0)};
    }).sort((a,b)=>new Date(b.lastOrder).getTime()-new Date(a.lastOrder).getTime());
  },[orders]);

  const filtered=useMemo(()=>{
    const q=query.trim().toLocaleLowerCase('fr');
    if(!q)return customers;
    return customers.filter(c=>[c.name,c.phone,...c.orders.map(o=>o.city||'')].join(' ').toLocaleLowerCase('fr').includes(q));
  },[customers,query]);
  const selected=customers.find(c=>c.key===selectedKey)||null;
  const date=(v:string)=>new Date(v).toLocaleDateString('fr-FR',{day:'2-digit',month:'short',year:'numeric'});
  const whatsapp=(phone:string)=>{
    const n=waNumber(phone);
    if(!n){setMessage('Numéro de téléphone manquant.');return;}
    window.open('https://wa.me/'+n,'_blank','noopener,noreferrer');
  };

  if(loading)return <main className="mx-auto max-w-6xl p-4 text-sm text-ink/60">Chargement des clients…</main>;
  if(!authorized)return <main className="mx-auto max-w-xl p-4"><h1 className="font-serif text-2xl text-plum">Accès administrateur requis</h1><p className="mt-2 text-sm text-ink/65">Connecte-toi avec un compte administrateur pour consulter les clients.</p><Link href="/admin" className="mt-4 inline-block rounded-full bg-plum px-4 py-2 text-sm text-white">Ouvrir l’administration</Link></main>;

  return <main className="mx-auto max-w-6xl space-y-5 px-4 pb-10">
    <AdminSubNav/>
    <header className="space-y-1"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-plum">Relation client</p><h1 className="font-serif text-3xl text-plum">Clients</h1><p className="text-sm text-ink/65">Retrouve les clientes à partir de leurs commandes et consulte leur historique.</p></header>
    {message&&<p role="status" className="rounded-xl border border-sand bg-white p-3 text-sm">{message}</p>}
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-sand bg-white p-4"><p className="text-2xl font-semibold text-plum">{customers.length}</p><p className="text-xs text-ink/60">Clients identifiés</p></div>
      <div className="rounded-2xl border border-sand bg-white p-4"><p className="text-2xl font-semibold text-plum">{orders.length}</p><p className="text-xs text-ink/60">Commandes enregistrées</p></div>
      <div className="col-span-2 rounded-2xl border border-sand bg-white p-4 sm:col-span-1"><p className="text-2xl font-semibold text-plum">{customers.filter(c=>c.orders.length>1).length}</p><p className="text-xs text-ink/60">Clients ayant commandé plusieurs fois</p></div>
    </section>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <section className="space-y-3">
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher nom, téléphone ou ville" className="w-full rounded-full border border-sand bg-white p-3 text-sm"/>
        <p className="text-xs text-ink/60">{filtered.length} client(s) · regroupement par numéro de téléphone</p>
        <div className="max-h-[68vh] space-y-2 overflow-y-auto pr-1">
          {filtered.map(c=><button key={c.key} type="button" onClick={()=>setSelectedKey(c.key)} className={'w-full rounded-2xl border p-4 text-left transition '+(selectedKey===c.key?'border-plum bg-blush/40':'border-sand bg-white')}>
            <div className="flex items-start justify-between gap-2"><span className="font-medium text-plum">{c.name}</span><span className="shrink-0 text-xs text-ink/60">{c.orders.length} cmd.</span></div>
            <p className="mt-1 text-xs text-ink/65">{c.phone||'Téléphone non renseigné'}</p>
            <p className="mt-2 flex justify-between gap-2 text-xs"><span className="text-ink/60">Dernière commande · {date(c.lastOrder)}</span><b>{money(c.total)}</b></p>
          </button>)}
          {!filtered.length&&<p className="rounded-xl border border-dashed border-sand p-6 text-center text-sm text-ink/60">Aucun client trouvé.</p>}
        </div>
      </section>
      <section className="min-w-0">
        {selected?<div className="space-y-4 rounded-2xl border border-sand bg-white p-4 sm:p-5">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-plum">Fiche client</p><h2 className="mt-1 font-serif text-2xl text-plum">{selected.name}</h2><p className="mt-1 text-sm text-ink/65">{selected.phone||'Téléphone non renseigné'}</p></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-blush/40 p-3"><p className="text-xl font-semibold text-plum">{selected.orders.length}</p><p className="text-[11px] text-ink/60">Commandes</p></div>
            <div className="rounded-xl bg-blush/40 p-3"><p className="text-xl font-semibold text-plum">{money(selected.total)}</p><p className="text-[11px] text-ink/60">Total commandé</p></div>
          </div>
          {selected.phone&&<button type="button" onClick={()=>whatsapp(selected.phone)} className="w-full rounded-full border border-green-700/40 px-4 py-3 text-sm font-medium text-green-800">Contacter sur WhatsApp</button>}
          <div className="space-y-3"><h3 className="font-medium text-plum">Historique des commandes</h3>
            {selected.orders.map(o=><article key={o.id} className="rounded-xl border border-sand p-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><b className="text-sm">Commande #{o.number??'—'}</b><span className="rounded-full bg-blush px-2.5 py-1 text-[11px]">{STATUS[o.status]||o.status}</span></div>
              <p className="mt-1 text-xs text-ink/60">{date(o.created_at)} · {money(o.total)}</p>
              <p className="mt-2 text-xs text-ink/70">{(o.items||[]).map(i=>(Number(i.qty)||1)+' × '+String(i.name||'Article')+(i.variant?' ('+i.variant+')':'')).join(' · ')||'Détail des articles indisponible'}</p>
              <p className="mt-2 text-xs text-ink/60">{[o.address,o.city].filter(Boolean).join(', ')||'Adresse non renseignée'}</p>
              <Link href="/admin?tab=orders" className="mt-2 inline-block text-xs font-medium text-plum underline">Ouvrir les commandes</Link>
            </article>)}
          </div>
        </div>:<div className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-sand p-8 text-center text-sm text-ink/60">Sélectionne un client pour consulter sa fiche et son historique.</div>}
      </section>
    </div>
    <p className="text-[11px] text-ink/50">Les fiches sont construites à partir des commandes existantes. Aucun compte client ni nouvelle donnée personnelle n’est créé.</p>
  </main>;
}
