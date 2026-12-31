import {InstagramIcon,TikTokIcon,WhatsAppIcon} from '@/components/SocialIcons';
import {InfoLinks} from '@/components/InfoPage';
import {IG,TIKTOK,WHATSAPP_HOURS,WHATSAPP_NUMBERS,waLink} from '@/lib/shop';

export const metadata={
  title:'Contact',
  description:'Contacte BeautyByPND sur WhatsApp, Maroc +212 780 334 711 ou Espagne +34 631 27 63 15, de 9 h à 22 h, pour une question, une commande ou une précommande.'
};

export default function Contact(){
  return (
    <article className="mx-auto w-full max-w-2xl text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-rose">Service client</p>
      <h1 className="mt-3 font-serif text-4xl text-plum sm:text-5xl">Parle à BeautyByPND</h1>
      <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink/70">
        Une question sur un produit, une teinte, une précommande ou ta commande ?
        Écris-nous sur WhatsApp, nous te répondrons avec plaisir.
      </p>

      <div className="mx-auto mt-8 grid max-w-xl gap-3 text-left sm:grid-cols-2">
        {WHATSAPP_NUMBERS.map(w=>(
          <a
            key={w.number}
            href={waLink(w.number,'Bonjour BeautyByPND, j’ai une question.')}
            className="flex items-center gap-4 rounded-2xl border border-[#E8DFD2] bg-white px-5 py-4 transition hover:border-plum/50 hover:shadow-sm"
          >
            <WhatsAppIcon size={52}/>
            <span>
              <span className="block font-semibold text-plum">{w.label}</span>
              <span className="mt-1 block text-sm text-ink/70">{w.display}</span>
              <span className="block text-xs text-ink/55">{WHATSAPP_HOURS}</span>
            </span>
          </a>
        ))}
        <a
          href={IG}
          className="flex items-center gap-4 rounded-2xl border border-[#E8DFD2] bg-white px-5 py-4 transition hover:border-plum/50 hover:shadow-sm"
        >
          <InstagramIcon size={52}/>
          <span>
            <span className="block font-semibold text-plum">Instagram</span>
            <span className="mt-1 block text-sm text-ink/70">@beauty_bypndd</span>
            <span className="block text-xs text-ink/55">Nouveautés et inspirations</span>
          </span>
        </a>
        <a
          href={TIKTOK}
          className="flex items-center gap-4 rounded-2xl border border-[#E8DFD2] bg-white px-5 py-4 transition hover:border-plum/50 hover:shadow-sm"
        >
          <TikTokIcon size={52}/>
          <span>
            <span className="block font-semibold text-plum">TikTok</span>
            <span className="mt-1 block text-sm text-ink/70">@beauty_bypnd</span>
            <span className="block text-xs text-ink/55">Vidéos et nouveautés</span>
          </span>
        </a>
      </div>

      <div className="mx-auto mt-6 max-w-xl space-y-3 text-sm leading-relaxed text-ink/70">
        <p>
          <strong className="text-plum">Livraison :</strong> Fès en 24 h, autres villes en 24 à 48 h.
          Livraison gratuite dès 600 DH.
        </p>
        <p>
          Pour une commande déjà passée, envoie ton numéro de commande et ton numéro de téléphone
          afin que nous puissions la retrouver rapidement.
        </p>
        <p>Nous n’utilisons pas d’e-mail pour le service client. Pour une réponse rapide, privilégie WhatsApp.</p>
      </div>

      <div className="mt-8 flex justify-center">
        <InfoLinks/>
      </div>
    </article>
  );
}
