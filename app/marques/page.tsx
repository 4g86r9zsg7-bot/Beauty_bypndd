import Link from 'next/link';
import {supabase} from '@/lib/supabase';
import {brandSlug,PRIORITY_BRAND_SLUGS} from '@/lib/brands';
export const revalidate=300;
export const metadata={
  title:'Nos marques au Maroc',
  description:'Découvre les marques disponibles chez BeautyByPND : Rituals, KIKO MILANO, NYX, ZARA, Mercadona, Action, Shein et bien d’autres, avec livraison partout au Maroc.',
  alternates:{canonical:'/marques'}
};
export default async function BrandsPage(){
  const [{data:brands},{data:products}]=await Promise.all([
    supabase.from('brands').select('id,name'),
    supabase.from('products').select('brand_id,stock,availability').eq('active',true)
  ]);
  const counts=new Map<string,{total:number,buyable:number}>();
  for(const p of products||[]){
    const c=counts.get(p.brand_id)||{total:0,buyable:0}; c.total++;
    if(p.stock>0&&['available','last',null].includes(p.availability))c.buyable++;
    counts.set(p.brand_id,c);
  }
  const rows=(brands||[]).map((b:any)=>({...b,slug:brandSlug(b.name||''),...(counts.get(b.id)||{total:0,buyable:0})}))
    .filter((b:any)=>b.total>0)
    .sort((a:any,b:any)=>{
      const pa=PRIORITY_BRAND_SLUGS.indexOf(a.slug),pb=PRIORITY_BRAND_SLUGS.indexOf(b.slug);
      if(pa!==-1||pb!==-1)return (pa===-1?999:pa)-(pb===-1?999:pb);
      return b.buyable-a.buyable||a.name.localeCompare(b.name);
    });
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">BeautyByPND</p>
    <h1 className="mt-2 font-serif text-4xl text-plum sm:text-5xl">Nos marques au Maroc</h1>
    <p className="mt-4 max-w-3xl leading-relaxed text-ink/75">Retrouve tes marques préférées achetées en Europe, avec les produits disponibles immédiatement affichés en premier sur chaque page marque. Livraison à Fès en 24h, dans les autres villes en 24 à 48h, paiement à la livraison.</p>
    <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {rows.map((b:any)=><Link key={b.id} href={`/marque/${b.slug}`} className="rounded-2xl border border-[#eadde2] bg-white p-5 transition hover:border-[#C6A15B]/70 hover:shadow-sm">
        <span className="font-serif text-lg text-plum">{b.name.trim()}</span>
        <span className="mt-2 block text-xs text-ink/60">{b.buyable} disponible{b.buyable>1?'s':''} · {b.total} produit{b.total>1?'s':''}</span>
      </Link>)}
    </section>
  </main>;
}
