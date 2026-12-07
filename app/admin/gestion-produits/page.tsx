'use client';

import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';

type Product={id:string;name:string;price:number|string|null;old_price:number|string|null;active:boolean|null;featured:boolean|null;brands?:{name?:string|null}|null};

export default function BulkProductManager(){
  const [loading,setLoading]=useState(true);
  const [authorized,setAuthorized]=useState<boolean|null>(null);
  const [products,setProducts]=useState<Product[]>([]);
  const [selected,setSelected]=useState<string[]>([]);
  const [query,setQuery]=useState('');
  const [visibilityFilter,setVisibilityFilter]=useState('all');
  const [changePrice,setChangePrice]=useState(false);
  const [price,setPrice]=useState('');
  const [changeOldPrice,setChangeOldPrice]=useState(false);
  const [oldPrice,setOldPrice]=useState('');
  const [clearOldPrice,setClearOldPrice]=useState(false);
  const [visibility,setVisibility]=useState('keep');
  const [featured,setFeatured]=useState('keep');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');

  const load=async()=>{
    setLoading(true);
    const {data:{user},error:userError}=await supabase.auth.getUser();
    if(userError||!user){setAuthorized(false);setLoading(false);return;}
    const {data:admin,error:adminError}=await supabase.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();
    if(adminError||!admin){setAuthorized(false);setLoading(false);return;}
    setAuthorized(true);
    const {data,error}=await supabase.from('products').select('id,name,price,old_price,active,featured,brands(name)').order('created_at',{ascending:false});
    if(error)setMessage('Chargement des produits impossible : '+error.message);
    else setProducts((data||[]) as Product[]);
    setLoading(false);
  };
  useEffect(()=>{void load();},[]);

  const filtered=useMemo(()=>products.filter(p=>{
    const q=query.toLocaleLowerCase('fr');
    const matchesQuery=!q||String(p.name||'').toLocaleLowerCase('fr').includes(q)||String(p.brands?.name||'').toLocaleLowerCase('fr').includes(q);
    const matchesVisibility=visibilityFilter==='all'||(visibilityFilter==='visible'&&p.active!==false)||(visibilityFilter==='hidden'&&p.active===false);
    return matchesQuery&&matchesVisibility;
  }),[products,query,visibilityFilter]);

  const toggle=(id:string)=>setSelected(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id]);
  const selectVisible=()=>setSelected(current=>{
    const ids=filtered.map(p=>p.id);
    return ids.every(id=>current.includes(id))?current.filter(id=>!ids.includes(id)):[...new Set([...current,...ids])];
  });

  const apply=async()=>{
    if(busy||!selected.length)return;
    const patch:any={};
    if(changePrice){
      const value=Number(String(price).replace(',','.'));
      if(price.trim()===''||!Number.isFinite(value)||value<0){setMessage('Saisis un prix valide, égal ou supérieur à 0 DH.');return;}
      patch.price=value;
    }
    if(changeOldPrice){
      const value=Number(String(oldPrice).replace(',','.'));
      if(clearOldPrice)patch.old_price=null;
      else if(oldPrice.trim()===''||!Number.isFinite(value)||value<0){setMessage('Saisis un ancien prix valide ou coche sa suppression.');return;}
      else patch.old_price=value;
    }
    if(!Object.keys(patch).length&&visibility==='keep'&&featured==='keep'){setMessage('Choisis au moins une modification à appliquer.');return;}
    const targets=products.filter(p=>selected.includes(p.id));
    for(const p of targets){
      const nextPrice=Object.prototype.hasOwnProperty.call(patch,'price')?patch.price:Number(p.price||0);
      const nextOld=Object.prototype.hasOwnProperty.call(patch,'old_price')?patch.old_price:p.old_price;
      if(nextOld!==null&&nextOld!==undefined&&Number(nextOld)>0&&Number(nextOld)<=nextPrice){setMessage('Ancien prix invalide pour « '+p.name+' » : il doit être supérieur au prix de vente.');return;}
    }
    const changes:any={...patch};
    if(visibility==='show')changes.active=true;
    if(visibility==='hide')changes.active=false;
    if(featured==='yes')changes.featured=true;
    if(featured==='no')changes.featured=false;
    const summary=[
      Object.prototype.hasOwnProperty.call(changes,'price')?'Prix : '+eur(changes.price):'',
      Object.prototype.hasOwnProperty.call(changes,'old_price')?'Ancien prix : '+(changes.old_price===null?'supprimé':eur(changes.old_price)):'',
      visibility==='show'?'Produits visibles':visibility==='hide'?'Produits masqués':'',
      featured==='yes'?'Mis en avant':featured==='no'?'Retirés de la mise en avant':''
    ].filter(Boolean).join(' · ');
    if(!confirm('Appliquer à '+targets.length+' produit(s) ?\n\n'+summary))return;
    setBusy(true);setMessage('');
    let updated=0;let failed=0;
    const {data:{user}}=await supabase.auth.getUser();
    for(const p of targets){
      const {error}=await supabase.from('products').update(changes).eq('id',p.id);
      if(error){failed++;continue;}
      updated++;
      if(user)await supabase.from('admin_activity_logs').insert({admin_user_id:user.id,action:'Modification groupée des produits',entity_type:'produit',entity_id:p.id,entity_label:p.name||'Produit',details:changes});
    }
    setBusy(false);setSelected([]);
    setChangePrice(false);setPrice('');setChangeOldPrice(false);setOldPrice('');setClearOldPrice(false);setVisibility('keep');setFeatured('keep');
    setMessage('Mise à jour terminée : '+updated+' produit(s) modifié(s), '+failed+' échec(s).');
    await load();
  };

  if(loading)return <main className="mx-auto max-w-5xl p-4 text-sm text-ink/60">Chargement des produits…</main>;
  if(!authorized)return <main className="mx-auto max-w-xl p-4"><h1 className="font-serif text-2xl text-plum">Accès administrateur requis</h1><p className="mt-2 text-sm text-ink/65">Connecte-toi avec un compte administrateur pour gérer les produits.</p><Link href="/admin" className="mt-4 inline-block rounded-full bg-plum px-4 py-2 text-sm text-white">Ouvrir l’administration</Link></main>;

  return <main className="mx-auto max-w-5xl space-y-5 px-4 pb-10">
    <header className="space-y-1"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-plum">Catalogue</p><h1 className="font-serif text-3xl text-plum">Gestion groupée des produits</h1><p className="text-sm text-ink/65">Modifie les prix, les promotions et la visibilité de plusieurs produits en une seule opération. La gestion groupée des stocks reste dans l’onglet Produits.</p></header>
    {message&&<p role="status" className="rounded-xl border border-sand bg-white p-3 text-sm">{message}</p>}
    <section className="grid gap-3 rounded-2xl border border-sand bg-white p-4 sm:grid-cols-[1fr_auto]">
      <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un produit ou une marque…" className="min-w-0 rounded-xl border border-sand p-3 text-sm"/>
      <select value={visibilityFilter} onChange={e=>setVisibilityFilter(e.target.value)} className="rounded-xl border border-sand p-3 text-sm"><option value="all">Tous les produits</option><option value="visible">Visibles</option><option value="hidden">Masqués / brouillons</option></select>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:col-span-2"><span>{filtered.length} produit(s) affiché(s) · {selected.length} sélectionné(s)</span><div className="flex gap-3"><button type="button" onClick={selectVisible} className="underline">Tout sélectionner / désélectionner</button><button type="button" onClick={()=>setSelected([])} className="underline">Effacer la sélection</button></div></div>
    </section>
    <section className="space-y-2">
      {filtered.map(p=><label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-sand bg-white p-3 text-sm">
        <input type="checkbox" checked={selected.includes(p.id)} onChange={()=>toggle(p.id)} className="h-4 w-4 accent-plum"/>
        <span className="min-w-0 flex-1"><span className="block font-medium">{p.name}</span><span className="text-xs text-ink/55">{p.brands?.name||'Sans marque'} · {eur(Number(p.price)||0)} · {p.active===false?'Masqué':'Visible'}{p.old_price?' · Ancien prix '+eur(Number(p.old_price)):''}</span></span>
        <span className={p.active===false?'rounded-full bg-amber-100 px-2 py-1 text-[10px] text-amber-800':'rounded-full bg-green-50 px-2 py-1 text-[10px] text-green-800'}>{p.active===false?'Masqué':'En ligne'}</span>
      </label>)}
      {filtered.length===0&&<p className="rounded-xl border border-sand bg-white p-4 text-sm text-ink/60">Aucun produit ne correspond à cette recherche.</p>}
    </section>
    {selected.length>0&&<section className="sticky bottom-3 space-y-3 rounded-2xl border border-plum/25 bg-white p-4 shadow-lg">
      <div className="flex items-center justify-between gap-2"><h2 className="font-semibold text-plum">Actions sur {selected.length} produit(s)</h2><button type="button" onClick={()=>setSelected([])} className="text-xs underline">Annuler la sélection</button></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-sand p-3"><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={changePrice} onChange={e=>setChangePrice(e.target.checked)}/> Modifier le prix de vente</label>{changePrice&&<label className="block text-xs">Nouveau prix (DH)<input type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} placeholder="Ex. 199" className="mt-1 w-full rounded-lg border border-sand p-2 text-sm"/></label>}</div>
        <div className="space-y-2 rounded-xl border border-sand p-3"><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={changeOldPrice} onChange={e=>setChangeOldPrice(e.target.checked)}/> Modifier l’ancien prix / promotion</label>{changeOldPrice&&<><label className="block text-xs">Ancien prix (DH)<input type="number" min="0" step="0.01" disabled={clearOldPrice} value={oldPrice} onChange={e=>setOldPrice(e.target.value)} placeholder="Ex. 249" className="mt-1 w-full rounded-lg border border-sand p-2 text-sm disabled:bg-sand/40"/></label><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={clearOldPrice} onChange={e=>setClearOldPrice(e.target.checked)}/> Supprimer l’ancien prix</label></>}</div>
        <label className="grid gap-1 rounded-xl border border-sand p-3 text-sm">Visibilité<select value={visibility} onChange={e=>setVisibility(e.target.value)} className="rounded-lg border border-sand p-2 text-sm"><option value="keep">Ne pas modifier</option><option value="show">Publier / afficher</option><option value="hide">Masquer / mettre en brouillon</option></select></label>
        <label className="grid gap-1 rounded-xl border border-sand p-3 text-sm">Mise en avant<select value={featured} onChange={e=>setFeatured(e.target.value)} className="rounded-lg border border-sand p-2 text-sm"><option value="keep">Ne pas modifier</option><option value="yes">Mettre en avant</option><option value="no">Retirer de la mise en avant</option></select></label>
      </div>
      <p className="text-xs text-ink/55">Les champs laissés sur « Ne pas modifier » restent inchangés. Chaque produit est mis à jour séparément et les opérations sont ajoutées à l’historique admin.</p>
      <button type="button" disabled={busy} onClick={()=>void apply()} className="w-full rounded-full bg-plum px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?'Mise à jour en cours…':'Appliquer aux produits sélectionnés'}</button>
    </section>}
  </main>;
}
