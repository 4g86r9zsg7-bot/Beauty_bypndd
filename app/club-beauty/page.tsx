import Link from 'next/link';
import {IG,WHATSAPP_HOURS} from '@/lib/shop';
import {WA} from '@/lib/supabase';

export const metadata={
  title:'Club BeautyByPND',
  description:'Rejoins le Club BeautyByPND sur WhatsApp et Instagram pour les nouveautés, retours en stock, conseils beauté et produits achetés en Europe livrés au Maroc.',
  alternates:{canonical:'/club-beauty'},
  openGraph:{title:'Club BeautyByPND',description:'Nouveautés, retours en stock et conseils beauté, seulement si tu le souhaites.',url:'/club-beauty',siteName:'BeautyByPND',locale:'fr_MA',type:'website'}
};
const wa=(text:string)=>`https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
export default function ClubBeauty(){
  const choices=[
    ['Nouveautés et retours en stock','Bonjour BeautyByPND, je veux recevoir les nouveautés et retours en stock. Mes marques préférées : '],
    ['Conseil personnalisé','Bonjour BeautyByPND, je voudrais un conseil personnalisé. Je cherche : '],
    ['Recommander un produit','Bonjour BeautyByPND, je voudrais recommander ce produit : '],
    ['Précommande Europe','Bonjour BeautyByPND, je cherche ce produit en précommande : ']
  ];
  return <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
    <nav className="text-xs text-ink/60"><Link href="/" className="underline">Accueil</Link> · Club BeautyByPND</nav>
    <header className="mt-6 rounded-3xl bg-[#FBF2F6] px-5 py-8 sm:px-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Reste proche de tes marques préférées</p>
      <h1 className="mt-2 font-serif text-4xl text-plum sm:text-5xl">Club BeautyByPND</h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-ink/75">Nouveautés achetées en Europe, retours en stock, conseils teinte ou parfum et aide pour recommander tes produits préférés. Tu choisis ce que tu veux recevoir sur WhatsApp, sans spam, et tu peux arrêter à tout moment en écrivant STOP.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={wa(choices[0][1])} className="rounded-full bg-plum px-6 py-3 text-sm font-semibold text-white">Rejoindre sur WhatsApp</a>
        <a href={IG} className="rounded-full border border-plum/30 bg-white px-6 py-3 text-sm font-semibold text-plum">Suivre sur Instagram</a>
      </div>
      <p className="mt-4 text-xs text-ink/55">Service client WhatsApp {WHATSAPP_HOURS}. Aucun message marketing n’est envoyé sans ta demande.</p>
    </header>
    <section className="mt-8 grid gap-4 sm:grid-cols-2">
      {choices.map(([title,text])=><article key={title} className="rounded-2xl border border-[#eadde2] bg-white p-5">
        <h2 className="font-serif text-2xl text-plum">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">Message prérempli, à compléter avec tes marques ou le produit recherché avant envoi.</p>
        <a href={wa(text)} className="mt-4 inline-block rounded-full bg-[#FBF2F6] px-4 py-2 text-sm font-semibold text-plum">Ouvrir WhatsApp</a>
      </article>)}
    </section>
    <section className="mt-8 rounded-3xl border border-[#eadde2] bg-white p-6">
      <h2 className="font-serif text-2xl text-plum">Découvrir avant de commander</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {[['Guides beauté','/guides'],['Avis clientes','/avis'],['Marques','/marques'],['Meilleures ventes','/categorie/meilleures-ventes'],['Authenticité','/authenticite']].map(([label,href])=>
          <Link key={href} href={href} className="rounded-full border border-[#eadde2] px-4 py-2 text-sm font-medium text-plum">{label}</Link>)}
      </div>
    </section>
  </main>;
}
