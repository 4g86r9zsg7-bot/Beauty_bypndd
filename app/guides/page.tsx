import Link from 'next/link';
import {GUIDES} from '@/lib/guides';
export const metadata={title:'Guides beauté',description:'Guides BeautyByPND : K-Beauty, parfum, maquillage, soin du corps et essentiels Mercadona/Action au Maroc.',alternates:{canonical:'/guides'}};
export default function Guides(){return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
<p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Conseils BeautyByPND</p>
<h1 className="mt-2 font-serif text-4xl text-plum sm:text-5xl">Guides beauté</h1>
<p className="mt-4 max-w-3xl leading-relaxed text-ink/75">Des guides courts et pratiques pour choisir tes produits, construire ta routine et acheter plus sereinement au Maroc.</p>
<section className="mt-8 grid gap-4 md:grid-cols-2">{GUIDES.map(g=><Link key={g.slug} href={`/guides/${g.slug}`} className="rounded-3xl border border-[#eadde2] bg-white p-6 transition hover:border-[#C6A15B]/70 hover:shadow-sm">
<h2 className="font-serif text-2xl text-plum">{g.title}</h2><p className="mt-3 leading-relaxed text-ink/70">{g.description}</p><span className="mt-4 inline-block text-sm font-semibold text-rose">Lire le guide →</span></Link>)}</section>
</main>}
