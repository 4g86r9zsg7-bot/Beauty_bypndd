import Link from 'next/link';
import {notFound} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';
import {GUIDES,guideBySlug} from '@/lib/guides';
import {brandSlug} from '@/lib/brands';
import {jsonLd} from '@/lib/jsonld';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return GUIDES.map(g=>({slug:g.slug}))}
export async function generateMetadata({params}:Props){const {slug}=await params;const g=guideBySlug(slug);if(!g)return{title:'Guide introuvable',robots:{index:false}};
return{title:g.title,description:g.description,alternates:{canonical:`/guides/${slug}`},openGraph:{title:`${g.title} | BeautyByPND`,description:g.description,url:`/guides/${slug}`,siteName:'BeautyByPND',locale:'fr_MA',type:'article',images:[{url:'/opengraph-image',alt:g.title}]},twitter:{card:'summary_large_image',title:g.title,description:g.description,images:['/opengraph-image']}};}
export default async function GuidePage({params}:Props){const {slug}=await params;const g=guideBySlug(slug);if(!g)notFound();
const [{data:brands},{data:categories},{data:products}]=await Promise.all([supabase.from('brands').select('id,name'),supabase.from('categories').select('id,slug'),supabase.from('products').select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,source_name,commercial_range,sold,brand_id,category_id,brands(name)').eq('active',true).gt('stock',0).limit(500)]);
const brandIds=new Set((brands||[]).filter((b:any)=>g.brandSlugs.includes(brandSlug(b.name||''))).map((b:any)=>b.id));
const categoryIds=new Set((categories||[]).filter((c:any)=>g.categorySlugs.includes(c.slug)).map((c:any)=>c.id));
const picked=[...(products||[])].filter((p:any)=>{
  const name=String(p.name||'').toLowerCase();
  const relevantCategory=categoryIds.has(p.category_id);
  const relevantBrand=brandIds.has(p.brand_id);
  const relevantKeyword=g.keywords.some(k=>name.includes(k));
  const excluded=(g.excludeKeywords||[]).some(k=>name.includes(k));
  const buyable=['available','last',null].includes(p.availability);
  return buyable&&relevantCategory&&!excluded&&(g.requireBrand?relevantBrand&&relevantKeyword:relevantBrand||relevantKeyword);
})
.sort((a:any,b:any)=>(b.sold||0)-(a.sold||0)||(b.price||0)-(a.price||0)).slice(0,8);
const schema=[{'@context':'https://schema.org','@type':'Article',headline:g.title,description:g.description,url:`https://beautybypnd.com/guides/${slug}`,mainEntityOfPage:`https://beautybypnd.com/guides/${slug}`,inLanguage:'fr-MA',author:{'@type':'Organization',name:'BeautyByPND'},publisher:{'@type':'Organization',name:'BeautyByPND'}},
{'@context':'https://schema.org','@type':'FAQPage',mainEntity:g.faq.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))},
{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:'https://beautybypnd.com'},{'@type':'ListItem',position:2,name:'Guides',item:'https://beautybypnd.com/guides'},{'@type':'ListItem',position:3,name:g.title,item:`https://beautybypnd.com/guides/${slug}`}]}];
return <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
<script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/>
<nav className="text-xs text-ink/60"><Link href="/" className="underline">Accueil</Link> · <Link href="/guides" className="underline">Guides</Link></nav>
<h1 className="mt-5 font-serif text-4xl leading-tight text-plum sm:text-5xl">{g.title}</h1>
<p className="mt-5 text-lg leading-relaxed text-ink/75">{g.intro}</p>
<nav aria-label="Liens utiles" className="mt-7 flex flex-wrap gap-2">{g.links.map(link=><Link key={link.href} href={link.href} className="rounded-full border border-[#eadde2] bg-white px-4 py-2 text-sm font-medium text-plum transition hover:border-[#C6A15B]/70 focus:outline-none focus:ring-2 focus:ring-rose/50">{link.label}</Link>)}</nav>
<div className="mt-8 space-y-7">{g.sections.map(s=><section key={s.title}><h2 className="font-serif text-2xl text-plum">{s.title}</h2><p className="mt-2 leading-relaxed text-ink/75">{s.body}</p></section>)}</div>
{picked.length>0&&<section className="mt-12"><h2 className="font-serif text-3xl text-plum">Produits disponibles à découvrir</h2>
<div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{picked.map((p:any)=><ProductCard key={p.id} p={p} imageFit="contain"/>)}</div></section>}
<section className="mt-12"><h2 className="font-serif text-3xl text-plum">Questions fréquentes</h2>
<div className="mt-4 divide-y divide-[#E8DFD2] rounded-2xl border border-[#E8DFD2] bg-white">{g.faq.map(f=><details key={f.q} className="px-5 py-4"><summary className="cursor-pointer rounded font-medium text-plum focus:outline-none focus:ring-2 focus:ring-rose/50">{f.q}</summary><p className="mt-2 text-sm leading-relaxed text-ink/75">{f.a}</p></details>)}</div></section>
<section className="mt-12"><h2 className="font-serif text-3xl text-plum">À lire aussi</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{GUIDES.filter(other=>other.slug!==g.slug).slice(0,4).map(other=><Link key={other.slug} href={`/guides/${other.slug}`} className="rounded-2xl border border-[#eadde2] bg-white p-4 font-medium text-plum transition hover:border-[#C6A15B]/70">{other.title}</Link>)}</div></section>
<p className="mt-8 text-sm text-ink/65">Livraison à Fès en 24h, autres villes en 24 à 48h, paiement à la livraison et livraison gratuite dès 600 DH.</p>
</main>}
