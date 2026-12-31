import Link from 'next/link';
import {supabase,WA} from '@/lib/supabase';
import Stars from '@/components/Stars';
import {jsonLd} from '@/lib/jsonld';

export const revalidate=300;
export const metadata={
  title:'Avis clientes',
  description:'Découvre les avis publiés des clientes BeautyByPND, leur note moyenne et notre méthode de collecte après commande, avec livraison partout au Maroc.',
  alternates:{canonical:'/avis'},
  openGraph:{title:'Avis clientes | BeautyByPND',description:'Avis publiés, note moyenne et méthode de collecte BeautyByPND.',url:'/avis',siteName:'BeautyByPND',locale:'fr_MA',type:'website'}
};
function formatDate(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?'':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});}
export default async function AvisPage(){
  const {data}=await supabase.from('reviews')
    .select('id,customer_name,rating,comment,created_at,order_id,products(name,slug)')
    .eq('published',true).order('created_at',{ascending:false}).limit(200);
  const seen=new Set<string>();
  const reviews=[...(data||[])].filter((r:any)=>{
    const key=[r.customer_name,r.rating,String(r.comment||'').trim().toLowerCase(),r.products?.name].join('|');
    if(seen.has(key))return false;seen.add(key);return true;
  }).sort((a:any,b:any)=>(String(b.comment||'').trim()?1:0)-(String(a.comment||'').trim()?1:0)||new Date(b.created_at).getTime()-new Date(a.created_at).getTime());
  const count=reviews.length;
  const average=count?reviews.reduce((s:number,r:any)=>s+Number(r.rating||0),0)/count:0;
  const commented=reviews.filter((r:any)=>String(r.comment||'').trim()).length;
  const distribution=[5,4,3,2,1].map(star=>({star,count:reviews.filter((r:any)=>Number(r.rating)===star).length}));
  const schema={'@context':'https://schema.org','@type':'CollectionPage',name:'Avis clientes BeautyByPND',url:'https://beautybypnd.com/avis',
    breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:'https://beautybypnd.com'},{'@type':'ListItem',position:2,name:'Avis clientes',item:'https://beautybypnd.com/avis'}]}};
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/>
    <nav className="text-xs text-ink/60"><Link href="/" className="underline">Accueil</Link> · Avis clientes</nav>
    <header className="mt-6 rounded-3xl bg-[#FBF2F6] px-5 py-8 sm:px-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Transparence BeautyByPND</p>
      <h1 className="mt-2 font-serif text-4xl text-plum sm:text-5xl">Avis clientes</h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-ink/75">Voici les avis publiés sur BeautyByPND. Nous affichons la note moyenne, la répartition des notes et les commentaires tels qu’ils ont été transmis, sans inventer d’avis ni masquer les notes plus basses.</p>
      {count>0&&<div className="mt-6 flex flex-wrap items-center gap-5">
        <div><span className="font-serif text-5xl text-plum">{average.toFixed(1).replace('.',',')}/5</span><Stars v={average} size={18}/><p className="mt-1 text-xs text-ink/60">{count} avis publiés · {commented} avec commentaire</p></div>
        <div className="min-w-[220px] flex-1 space-y-1">{distribution.map(d=><div key={d.star} className="flex items-center gap-2 text-xs"><span className="w-8">{d.star} ★</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-white"><div className="h-full bg-[#C6A15B]" style={{width:`${count?d.count/count*100:0}%`}}/></div><span className="w-8 text-right">{d.count}</span></div>)}</div>
      </div>}
    </header>

    <section className="mt-8 grid gap-3 sm:grid-cols-3">
      {[['Collecte après commande','Les avis sont demandés après réception, via le lien de commande ou notre service client WhatsApp.'],
        ['Publication vérifiée','Chaque avis est contrôlé avant publication pour éviter les doublons et les contenus inappropriés.'],
        ['Achat vérifié','Le badge est affiché lorsque l’avis est rattaché à une commande BeautyByPND.']].map(([t,b])=>
        <article key={t} className="rounded-2xl border border-[#eadde2] bg-white p-5"><h2 className="font-serif text-xl text-plum">{t}</h2><p className="mt-2 text-sm leading-relaxed text-ink/70">{b}</p></article>)}
    </section>

    {count?<section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {reviews.map((r:any)=><article key={r.id} className="rounded-2xl border border-[#eadde2] bg-white p-5">
        <div className="flex items-center justify-between gap-2"><Stars v={Number(r.rating)||0} size={16}/>{r.order_id&&<span className="rounded-full bg-[#F5F0E7] px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-[#80632D]">Achat vérifié</span>}</div>
        <p className="mt-4 leading-relaxed text-ink/80">{String(r.comment||'').trim()?`“${r.comment}”`:'Note transmise sans commentaire.'}</p>
        <div className="mt-5 border-t border-[#f0e4e8] pt-3 text-xs">
          <p className="font-semibold text-plum">{r.customer_name||'Cliente BeautyByPND'}</p>
          {r.products?.slug?<Link href={`/produit/${r.products.slug}`} className="mt-1 block text-ink/60 underline underline-offset-4">{r.products.name}</Link>:r.products?.name&&<p className="mt-1 text-ink/60">{r.products.name}</p>}
          <time className="mt-1 block text-ink/45" dateTime={r.created_at}>{formatDate(r.created_at)}</time>
        </div>
      </article>)}
    </section>:<p className="mt-10">Aucun avis publié pour le moment.</p>}

    <section className="mt-12 rounded-3xl border border-[#eadde2] bg-white p-6">
      <h2 className="font-serif text-2xl text-plum">Avant de commander</h2>
      <p className="mt-2 leading-relaxed text-ink/70">Consulte les délais et frais de livraison, ainsi que les conditions de retour. Si tu hésites sur une teinte ou un produit, demande une photo réelle du stock sur WhatsApp.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {[['Authenticité','/authenticite'],['Livraison','/livraison'],['Retours','/retours'],['FAQ','/faq']].map(([label,href])=><Link key={href} href={href} className="rounded-full border border-[#eadde2] px-4 py-2 text-sm font-medium text-plum">{label}</Link>)}
        <a href={`https://wa.me/${WA}?text=${encodeURIComponent('Bonjour BeautyByPND, je voudrais un conseil avant de commander.')}`} className="rounded-full bg-plum px-4 py-2 text-sm font-semibold text-white">Demander conseil sur WhatsApp</a>
      </div>
    </section>
  </main>;
}
