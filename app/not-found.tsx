import Link from 'next/link';
import {WHATSAPP_NUMBER,waLink} from '@/lib/shop';

export const metadata={title:'Page introuvable'};

export default function NotFound(){
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="text-[10px] uppercase tracking-[0.3em] text-[#A77B3C]">BeautyByPND</p>
      <h1 className="mt-3 font-serif text-4xl text-plum">Cette page n’existe plus</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/70">
        Le produit a peut-être été retiré ou l’adresse a changé. Retrouve nos meilleures ventes, ou demande-nous sur WhatsApp, on te répond de 9 h à 22 h.
      </p>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <Link href="/categorie/meilleures-ventes" className="rounded-full bg-plum py-4 text-sm font-semibold text-white transition hover:bg-deep">Voir les meilleures ventes</Link>
        <Link href="/" className="rounded-full border border-[#C6A15B] py-4 text-sm font-semibold text-plum transition hover:bg-[#FBF7F1]">Retour à l’accueil</Link>
      </div>
      <a href={waLink(WHATSAPP_NUMBER)} className="mt-5 inline-block text-sm font-semibold text-plum underline decoration-[#C6A15B] underline-offset-4">Demander sur WhatsApp</a>
    </div>
  );
}
