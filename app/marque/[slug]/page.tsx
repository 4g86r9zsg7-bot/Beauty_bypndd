import Link from 'next/link';
import {notFound} from 'next/navigation';
import {supabase,WA} from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';
import {brandSlug,BRAND_INTROS,PRIORITY_BRAND_SLUGS} from '@/lib/brands';
import {jsonLd} from '@/lib/jsonld';

export const revalidate=300;
type Props={params:Promise<{slug:string}>};

async function getBrand(slug:string){
  const {data:brands}=await supabase.from('brands').select('id,name');
  return (brands||[]).find((b:any)=>brandSlug(b.name||'')===slug);
}
export async function generateMetadata({params}:Props){
  const {slug}=await params; const brand=await getBrand(slug);
  if(!brand)return {title:'Marque introuvable',robots:{index:false,follow:true}};
  const name=brand.name.trim();
  const description=BRAND_INTROS[slug]||`Découvre ${name} chez BeautyByPND : produits importés, livraison partout au Maroc et paiement à la livraison.`;
  return {
    title:`${name} au Maroc`,
    description,
    alternates:{canonical:`/marque/${slug}`},
    robots:{index:PRIORITY_BRAND_SLUGS.includes(slug),follow:true},
    openGraph:{title:`${name} au Maroc | BeautyByPND`,description,url:`/marque/${slug}`,siteName:'BeautyByPND',locale:'fr_MA',type:'website'},
    twitter:{card:'summary',title:`${name} au Maroc | BeautyByPND`,description}
  };
}
export default async function BrandPage({params}:Props){
  const {slug}=await params; const brand=await getBrand(slug);
  if(!brand)notFound();
  const {data}=await supabase.from('products')
    .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,featured,source_name,commercial_range,sold,created_at,brand_id,brands(name)')
    .eq('active',true).eq('brand_id',brand.id);
  const rank=(p:any)=>p.stock>0&&['available','last',null].includes(p.availability)?0:p.availability==='preorder'?1:p.availability==='arrival'?2:3;
  const products=[...(data||[])].sort((a:any,b:any)=>rank(a)-rank(b)||(b.sold||0)-(a.sold||0)||(b.price||0)-(a.price||0));
  const buyable=products.filter((p:any)=>rank(p)===0).length;
  const name=brand.name.trim();
  const intro=BRAND_INTROS[slug]||`Découvre notre sélection ${name} chez BeautyByPND, importée et livrée partout au Maroc avec paiement à la livraison.`;
  const schema={
    '@context':'https://schema.org','@type':'CollectionPage',name:`${name} au Maroc`,description:intro,
    url:`https://beautybypnd.com/marque/${slug}`,
    breadcrumb:{'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'Accueil',item:'https://beautybypnd.com'},
      {'@type':'ListItem',position:2,name:'Marques',item:'https://beautybypnd.com/marques'},
      {'@type':'ListItem',position:3,name,item:`https://beautybypnd.com/marque/${slug}`}
    ]},
    mainEntity:{'@type':'ItemList',numberOfItems:products.length,itemListElement:products.slice(0,24).map((p:any,i:number)=>({'@type':'ListItem',position:i+1,url:`https://beautybypnd.com/produit/${p.slug}`,name:p.name}))}
  };
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/>
    <nav className="text-xs text-ink/60"><Link href="/" className="underline">Accueil</Link> · <Link href="/marques" className="underline">Marques</Link> · {name}</nav>
    <header className="mt-6 rounded-3xl bg-[#FBF2F6] px-5 py-8 sm:px-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Marque chez BeautyByPND</p>
      <h1 className="mt-2 font-serif text-4xl text-plum sm:text-5xl">{name} au Maroc</h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-ink/75">{intro}</p>
      <p className="mt-4 text-sm font-medium text-plum">{buyable} produit{buyable>1?'s':''} disponible{buyable>1?'s':''} immédiatement · Fès en 24h · Autres villes en 24 à 48h · Paiement à la livraison</p>
    </header>
    {products.length?<section className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p:any)=><ProductCard key={p.id} p={p} imageFit="contain"/>)}
    </section>:<p className="mt-8">Aucun produit actif pour le moment.</p>}
    <section className="mt-12 rounded-3xl border border-[#eadde2] bg-white p-6">
      <h2 className="font-serif text-2xl text-plum">Tu cherches un produit {name} précis ?</h2>
      <p className="mt-2 text-ink/70">Écris-nous sur WhatsApp avec le nom ou une photo du produit. Nous te dirons s’il est disponible ou possible en précommande.</p>
      <a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Bonjour BeautyByPND, je cherche un produit ${name}.`)}`} className="mt-4 inline-block rounded-full bg-plum px-5 py-3 text-sm font-semibold text-white">Demander sur WhatsApp</a>
    </section>
  </main>;
}
