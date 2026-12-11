'use client';

import {useCallback,useEffect,useState} from 'react';
import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';

export default function ComptePage(){
  const [session,setSession]=useState<any>(null);
  const [mode,setMode]=useState<'login'|'signup'|'forgot'|'reset'>('login');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [confirmPassword,setConfirmPassword]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [orders,setOrders]=useState<any[]>([]);
  const [loadingOrders,setLoadingOrders]=useState(false);
  const [orderFilter,setOrderFilter]=useState<'all'|'active'|'done'>('all');

  const loadOrders=useCallback(async()=>{
    setLoadingOrders(true);
    const {data,error}=await supabase.rpc('get_my_account_orders');
    if(error)setError('Impossible de charger vos commandes pour le moment.');
    else setOrders(Array.isArray(data)?data:[]);
    setLoadingOrders(false);
  },[]);

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,next)=>{
      setSession(next);
      if(event==='PASSWORD_RECOVERY'){
        setMode('reset');
        setError('');
        setMessage('Choisissez votre nouveau mot de passe.');
      }
    });
    return ()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    if(session?.user)loadOrders();
    else setOrders([]);
  },[session,loadOrders]);

  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try{
      if(mode==='forgot'){
        const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{
          redirectTo:`${window.location.origin}/compte`
        });
        if(error)throw error;
        setMessage('Si cette adresse possède un compte, un lien de réinitialisation vient de lui être envoyé. Vérifiez aussi vos courriers indésirables.');
      }else if(mode==='reset'){
        if(password.length<6)throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
        if(password!==confirmPassword)throw new Error('Les deux mots de passe ne correspondent pas.');
        const {error}=await supabase.auth.updateUser({password});
        if(error)throw error;
        setPassword('');
        setConfirmPassword('');
        setMode('login');
        setMessage('Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter.');
        await supabase.auth.signOut();
      }else if(mode==='signup'){
        const {data,error}=await supabase.auth.signUp({email:email.trim(),password});
        if(error)throw error;
        if(data.session)setSession(data.session);
        else setMessage('Votre compte a été créé. Vérifiez votre boîte e-mail pour confirmer votre adresse, puis connectez-vous.');
      }else{
        const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(error)throw error;
        setSession(data.session);
        setMessage('Connexion réussie.');
      }
    }catch(err:any){
      setError(err?.message||'Une erreur est survenue.');
    }finally{
      setBusy(false);
    }
  };

  const filteredOrders=orders.filter(o=>{
    const status=String(o.status||'').toLowerCase();
    if(orderFilter==='active')return !['delivered','cancelled'].includes(status);
    if(orderFilter==='done')return ['delivered','cancelled'].includes(status);
    return true;
  });
  const orderSteps=[['pending','En attente'],['confirmed','Confirmée'],['preparing','Préparation'],['shipped','En livraison'],['delivered','Livrée']] as const;
  const statusLabels:Record<string,string>={pending:'En attente',confirmed:'Confirmée',preparing:'En préparation',shipped:'En livraison',delivered:'Livrée',cancelled:'Annulée'};

  const signOut=async()=>{
    await supabase.auth.signOut();
    setSession(null);
    setOrders([]);
    setMessage('Vous êtes déconnecté.');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <p className="text-xs uppercase tracking-[0.22em] text-rose">Beauty_bypndd</p>
      <h1 className="mt-2 font-serif text-4xl text-plum">Mon compte</h1>
      <p className="mt-2 text-sm text-ink/60">Retrouvez vos commandes et vos informations en toute simplicité.</p>

      {error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message&&<p role="status" className="mt-5 rounded-xl border border-rose/20 bg-blush/40 p-3 text-sm text-plum">{message}</p>}

      {!session||mode==='reset'?(
        <section className="mt-7 rounded-2xl border border-sand bg-white p-5 shadow-sm sm:p-7">
          {mode!=='forgot'&&mode!=='reset'&&<div className="flex gap-2 rounded-full bg-blush/40 p-1">
            <button type="button" onClick={()=>{setMode('login');setError('');setMessage('');}} className={`flex-1 rounded-full py-3 text-xs font-semibold uppercase tracking-wider ${mode==='login'?'bg-white text-plum shadow-sm':'text-ink/55'}`}>Connexion</button>
            <button type="button" onClick={()=>{setMode('signup');setError('');setMessage('');}} className={`flex-1 rounded-full py-3 text-xs font-semibold uppercase tracking-wider ${mode==='signup'?'bg-white text-plum shadow-sm':'text-ink/55'}`}>Créer un compte</button>
          </div>}
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm text-ink/75">Adresse e-mail
              <input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-sand px-4 py-3.5 outline-none focus:border-rose"/>
            </label>
            {mode!=='forgot'&&<label className="block text-sm text-ink/75">{mode==='reset'?'Nouveau mot de passe':'Mot de passe'}
              <input required minLength={6} type="password" autoComplete={mode==='signup'||mode==='reset'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-sand px-4 py-3.5 outline-none focus:border-rose"/>
            </label>}
            {mode==='reset' ? (
              <label className="block text-sm text-ink/75">Confirmer le nouveau mot de passe
                <input required minLength={6} type="password" autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-sand px-4 py-3.5 outline-none focus:border-rose"/>
              </label>
            ) : null}
            <button disabled={busy} className="w-full rounded-full bg-rose py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-md transition hover:bg-plum disabled:opacity-50">{busy?'Veuillez patienter…':mode==='signup'?'Créer mon compte':mode==='forgot'?'Envoyer le lien':mode==='reset'?'Enregistrer le mot de passe':'Me connecter'}</button>
          </form>
          {mode==='login'&&<button type="button" onClick={()=>{setMode('forgot');setError('');setMessage('');}} className="mt-4 w-full text-center text-xs text-rose underline">Mot de passe oublié ?</button>}
          {(mode==='forgot'||mode==='reset')&&<button type="button" onClick={()=>{setMode('login');setError('');setMessage('');}} className="mt-4 w-full text-center text-xs text-rose underline">Retour à la connexion</button>}
          <p className="mt-4 text-center text-xs leading-relaxed text-ink/50">Vos données et commandes restent accessibles uniquement après connexion à votre compte.</p>
        </section>
      ):(
        <section className="mt-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-white p-5">
            <div><p className="text-xs uppercase tracking-wider text-ink/50">Connecté avec</p><p className="mt-1 font-medium text-plum">{session.user.email}</p></div>
            <button type="button" onClick={signOut} className="rounded-full border border-sand px-4 py-2 text-xs font-semibold text-plum hover:bg-blush">Déconnexion</button>
          </div>
          <div className="rounded-2xl border border-sand bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-serif text-2xl text-plum">Mes commandes</h2><p className="mt-1 text-xs text-ink/50">{orders.length} commande{orders.length>1?'s':''} au total</p></div><button type="button" onClick={loadOrders} className="text-xs text-rose underline">Actualiser</button></div>
            {!loadingOrders&&orders.length>0&&<div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filtrer les commandes">
              {([['all','Toutes'],['active','En cours'],['done','Terminées']] as const).map(([value,label])=><button key={value} type="button" onClick={()=>setOrderFilter(value)} aria-pressed={orderFilter===value} className={`rounded-full px-4 py-2 text-xs font-semibold transition ${orderFilter===value?'bg-plum text-white':'border border-sand text-ink/65 hover:bg-blush'}`}>{label}{value==='all'?' ('+orders.length+')':value==='active'?' ('+orders.filter(o=>!['delivered','cancelled'].includes(String(o.status||'').toLowerCase())).length+')':' ('+orders.filter(o=>['delivered','cancelled'].includes(String(o.status||'').toLowerCase())).length+')'}</button>)}
            </div>}
            {loadingOrders?(
              <p className="py-8 text-center text-sm text-ink/55">Chargement de vos commandes…</p>
            ):orders.length===0?(
              <div className="py-8 text-center"><p className="text-sm text-ink/60">Aucune commande associée à ce compte pour le moment.</p><Link href="/" className="mt-4 inline-block rounded-full bg-rose px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white">Découvrir la boutique</Link></div>
            ):(
              <div className="mt-5 space-y-4">
                {filteredOrders.length===0?<p className="py-6 text-center text-sm text-ink/55">Aucune commande dans cette catégorie.</p>:filteredOrders.map(o=>(
                  <article key={o.id} className="rounded-xl border border-sand p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div><p className="text-xs text-ink/50">Commande #{o.number}</p><p className="mt-1 text-sm font-semibold text-plum">{new Date(o.created_at).toLocaleDateString('fr-FR')}</p></div>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${o.status==='cancelled'?'bg-red-50 text-red-700':o.status==='delivered'?'bg-green-50 text-green-700':'bg-blush text-plum'}`}>{statusLabels[String(o.status||'').toLowerCase()]||'En cours'}</span>
                    </div>
                    {o.status==='cancelled'?<p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">Cette commande a été annulée.</p>:<div className="mt-4">
                      <div className="grid grid-cols-5 gap-1">{orderSteps.map(([key,label],index)=>{const current=orderSteps.findIndex(([step])=>step===String(o.status||'pending').toLowerCase());const complete=current>=index;return <div key={key} className="min-w-0"><div className={`h-1.5 rounded-full ${complete?'bg-rose':'bg-sand'}`}/><p className={`mt-2 text-center text-[9px] leading-tight sm:text-[10px] ${complete?'font-semibold text-plum':'text-ink/40'}`}>{label}</p></div>})}</div>
                    </div>}
                    <div className="mt-3 space-y-1 text-xs text-ink/65">
                      {(Array.isArray(o.items)?o.items:[]).map((it:any,i:number)=>{
                        const mixed=o.items.some((x:any)=>x.preorder===true)&&o.items.some((x:any)=>x.preorder!==true);
                        const shipment=it.shipment_status||(it.preorder?'awaiting_arrival':'ready_to_ship');
                        const shipmentLabel=shipment==='awaiting_arrival'?'En attente d’arrivage':shipment==='ready_to_ship'?'Préparation de l’expédition':shipment==='shipped'?'Expédié séparément':'Livré';
                        return <p key={i}>{it.qty||1} × {it.name||it.title||'Article'}{it.variant? ` · ${it.variant}` : ''}{mixed&&<span className="ml-1 text-plum/70">— {shipmentLabel}</span>}</p>;
                      })}
                    </div>
                    <p className="mt-3 text-right font-semibold text-plum">{eur(o.total)}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
