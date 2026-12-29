import Link from 'next/link';
import {InfoLinks,InfoPage,InfoSection} from '@/components/InfoPage';
import {PREORDER} from '@/lib/shop';

export const metadata={
  title:'Précommande',
  description:'Précommande BeautyByPND : passe ta commande sur le site, finalise-la sur WhatsApp et réserve ton produit avec une avance d’au moins 50 % du prix.'
};

export default function Precommande(){
  return (
    <InfoPage
      eyebrow="Précommandes"
      title="Précommande tes marques préférées"
      intro="Un produit n’est pas en stock ? Tu peux le précommander chez BeautyByPND et le recevoir dès son arrivée au Maroc."
    >
      <InfoSection title="Comment ça marche ?">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Passe ta précommande sur le site.</li>
          <li>Tu es ensuite dirigée vers WhatsApp pour finaliser ta réservation avec notre équipe.</li>
          <li>Nous te confirmons le prix total, le délai estimé et les conditions avant tout paiement.</li>
          <li>
            Tu règles une <strong>avance d’au moins 50 % du prix du produit</strong> pour valider la réservation.
          </li>
          <li>
            À l’arrivée du produit, nous te contactons pour organiser la livraison
            et le paiement du solde restant.
          </li>
        </ol>
      </InfoSection>

      <InfoSection title="Délai estimé">
        <p>
          Le délai habituel est de <strong>{PREORDER}</strong>. Il peut varier selon la marque,
          le fournisseur et le transport. Le délai estimé de ta précommande t’est confirmé sur WhatsApp
          avant le paiement de l’avance. Si un retard important survient, nous te tiendrons informée.
        </p>
      </InfoSection>

      <InfoSection title="Important">
        <p>
          Aucune avance ne doit être payée avant la confirmation par notre équipe du prix,
          du délai estimé et des conditions de la précommande, y compris les conditions d’annulation.
        </p>
        <p>
          Tu cherches un article précis sur SHEIN ? Utilise notre{' '}
          <Link href="/precommande-shein" className="font-medium text-plum underline underline-offset-4">
            précommande SHEIN
          </Link>{' '}
          pour obtenir ton prix final en dirhams.
        </p>
      </InfoSection>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/categorie/precommandes"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-plum px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:brightness-110"
        >
          Voir les précommandes
        </Link>
        <Link
          href="/precommande-shein"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-plum px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-plum transition hover:bg-plum hover:text-white"
        >
          Précommande SHEIN
        </Link>
      </div>

      <InfoLinks/>
    </InfoPage>
  );
}
