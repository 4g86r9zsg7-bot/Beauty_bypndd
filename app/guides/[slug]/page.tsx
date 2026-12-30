import Link from 'next/link';
import {notFound} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';
import {GUIDES,guideBySlug} from '@/lib/guides';
import {brandSlug} from '@/lib/brands';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return GUIDES.map(g=>({slug:g.slug}))}
export async function generateMetadata({params}:Props){const {slug}=await params;const g=guideBySlug(slug);if(!g)return{title:'Guide introuvable',robots:{index:false}};
return{title:g.title,description:g.description,alternates:{canonical:`/guides/${slug}`},openGraph:{title:`${g.title} | BeautyByPND`,description:g.description,url:`/guides/${slug}`,siteName:'BeautyByPND',locale:'fr_MA',type:'article'},twitter:{card:'summary',title:g.title,description:g.description}};}
export default async function GuidePage({params}:Props){const {slug}=await params;const g=guideBySlug(slug);if(!g)notFound();
const [{data:brands},{data:products}]=await Promise.all([supabase.from('brands').select('id,name'),supabase.from('products').select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,source_name,commercial_range,sold,brand_id,brands(name)').eq('active',true).gt('stock',0).limit(400)]);
const brandIds=new Set((brands||[]).filter((b:any)=>g.brandSlugs.includes(brandSlug(b.name||''))).map((b:any)=>b.id));
const picked=[...(products||[])].filter((p:any)=>brandIds.has(p.brand_id)||g.keywords.some(k=>String(p.name||'').toLowerCase().includes(k)))
.sort((a:any,b:any)=>(b.sold||0)-(a.sold||0)||(b.price||0)-(a.price||0)).slice(0,8);
const schema=[{'@context':'https://schema.org','@type':'Article',headline:g.title,description:g.description,url:`https://beautybypnd.com/guides/${slug}`,author:{'@type':'Organization',name:'BeautyByPND'},publisher:{'@type':'Organization',name:'BeautyByPND'}},
{'@context':'https://schema.org','@type':'FAQPage',mainEntity:g.faq.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))},
{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:'https://beautybypnd.com'},{'@type':'ListItem',position:2,name:'Guides',item:'https://beautybypnd.com/guides'},{'@type':'ListItem',position:3,name:g.title,item:`https://beautybypnd.com/guides/${slug}`}]}];
return <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
<nav className="text-xs text-ink/60"><Link href="/" className="underline">Accueil</Link> · <Link href="/guides" className="underline">Guides</Link></nav>
<h1 className="mt-5 font-serif text-4xl leading-tight text-plum sm:text-5xl">{g.title}</h1>
<p className="mt-5 text-lg leading-relaxed text-ink/75">{g.intro}</p>
<div className="mt-8 space-y-7">{g.sections.map(s=><section key={s.title}><h2 className="font-serif text-2xl text-plum">{s.title}</h2><p className="mt-2 leading-relaxed text-ink/75">{s.body}</p></section>)}</div>
{picked.length>0&&<section className="mt-12"><h2 className="font-serif text-3xl text-plum">Produits disponibles à découvrir</h2>
<div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{picked.map((p:any)=><ProductCard key={p.id} p={p} imageFit="contain"/>)}</div></section>}
<section className="mt-12"><h2 className="font-serif text-3xl text-plum">Questions fréquentes</h2>
<div className="mt-4 divide-y divide-[#E8DFD2] rounded-2xl border border-[#E8DFD2] bg-white">{g.faq.map(f=><details key={f.q} className="px-5 py-4"><summary className="cursor-pointer font-medium text-plum">{f.q}</summary><p className="mt-2 text-sm leading-relaxed text-ink/75">{f.a}</p></details>)}</div></section>
<p className="mt-8 text-sm text-ink/65">Livraison à Fès en 24h, autres villes en 24 à 48h, paiement à la livraison et livraison gratuite dès 600 DH.</p>
</main>}
