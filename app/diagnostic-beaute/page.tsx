import Link from 'next/link';
export const metadata={title:'Diagnostic beauté | BeautyByPND',description:'Trouve ta routine beauté au Maroc : teint, parfum, corps, K-Beauty et cadeaux, avec produits achetés en Europe et paiement à la livraison.',alternates:{canonical:'/diagnostic-beaute'}};
const paths=[
 ['Teint naturel','Fond de teint, blush, poudre et finition lumineuse.','/guides/maquillage-teint-naturel','Voir le guide teint'],
 ['Routine K-Beauty','Nettoyant, sérum, crème et protection solaire, étape par étape.','/guides/routine-k-beauty-maroc','Voir la routine'],
 ['Parfum femme','Choisir selon budget, saison et intensité, sans se tromper.','/guides/choisir-parfum-femme-maroc','Choisir mon parfum'],
 ['Corps & bain','Mousse de douche, gommage, lait corporel et brume.','/guides/rituels-soin-corps-maison','Voir le rituel corps'],
 ['Petits prix Europe','Mercadona, Deliplus et Action : les trouvailles utiles.','/guides/produits-mercadona-action-maroc','Voir les trouvailles'],
 ['Idée cadeau','Coffrets et duos prêts à offrir, paiement à la livraison.','/categorie/coffrets-cadeaux','Voir les coffrets'],
];
export default function Page(){return <main className="mx-auto max-w-6xl px-4 py-10">
<p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-rose">Conseil BeautyByPND</p>
<h1 className="mt-3 font-serif text-4xl text-plum sm:text-5xl">Diagnostic beauté</h1>
<p className="mt-4 max-w-2xl leading-relaxed text-ink/70">Choisis ton besoin. On te dirige vers le guide, les marques et les produits disponibles en stock, achetés en Europe et livrés partout au Maroc avec paiement à la livraison.</p>
<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{paths.map(([t,d,h,c])=><Link key={t} href={h} className="rounded-3xl border border-[#E8DFD2] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#C6A15B]/70 hover:shadow-lg"><span className="text-[#C6A15B]">✦</span><h2 className="mt-3 font-serif text-2xl text-plum">{t}</h2><p className="mt-2 text-sm leading-relaxed text-ink/65">{d}</p><span className="mt-5 inline-block border-b border-[#C6A15B] pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-plum">{c} →</span></Link>)}</div>
<section className="mt-10 rounded-3xl bg-[#14040c] p-7 text-white sm:p-9"><p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">Preuves & confiance</p><h2 className="mt-3 font-serif text-3xl">Achetés en Europe, contrôlés avant envoi</h2><p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75">Nos produits sont achetés en Europe, acheminés au Maroc et contrôlés avant expédition. L’emballage peut comporter des mentions en espagnol, anglais ou autre langue européenne selon le pays d’achat. Retours sous conditions, avis clientes réels et aide WhatsApp de 9 h à 22 h.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/authenticite" className="rounded-full bg-[#C6A15B] px-6 py-3 text-sm font-semibold text-[#14040c]">Notre authenticité</Link><Link href="/avis" className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold">Avis clientes</Link><Link href="/club-beauty" className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold">Club BeautyByPND</Link></div></section>
</main>}
