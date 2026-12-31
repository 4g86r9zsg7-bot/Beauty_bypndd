import type {Metadata} from 'next';
import Link from 'next/link';
import {InfoLinks,InfoPage,InfoSection} from '@/components/InfoPage';

export const metadata:Metadata={
  title:'Mentions légales',
  description:'Mentions légales de BeautyByPND, boutique beauté en ligne au Maroc : activité, contact WhatsApp, Instagram, TikTok et propriété intellectuelle.',
  alternates:{canonical:'/mentions-legales'}
};

export default function MentionsLegales(){
  return (
    <InfoPage
      eyebrow="Mentions légales"
      title="Mentions légales"
      intro="Informations légales relatives au site beautybypnd.com, boutique beauté en ligne livrant partout au Maroc avec paiement à la livraison."
    >
      <InfoSection title="La boutique">
        <p>
          BeautyByPND est une boutique beauté en ligne qui propose des produits
          authentiques importés d’Europe, livrés partout au Maroc avec paiement
          à la livraison. La commande se fait sur beautybypnd.com ou par
          WhatsApp.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>WhatsApp Maroc : +212 780 334 711</li>
          <li>WhatsApp Espagne : +34 631 27 63 15</li>
          <li>Instagram : @beauty_bypndd</li>
          <li>TikTok : @beauty_bypnd</li>
        </ul>
        <p>
          Pour toute question sur un produit, une commande ou une précommande,
          écris-nous sur WhatsApp aux horaires indiqués sur la page{' '}
          <Link href="/contact" className="font-medium text-plum underline underline-offset-4">Contact</Link>.
        </p>
      </InfoSection>

      <InfoSection title="Activité">
        <p>
          BeautyByPND est une boutique en ligne de produits de beauté et de
          lifestyle sélectionnés et importés, notamment d’Europe, livrés depuis
          Fès partout au Maroc. Les conditions de vente, de livraison, de
          paiement à la livraison, de retour et de précommande sont détaillées
          dans nos{' '}
          <Link href="/cgv" className="font-medium text-plum underline underline-offset-4">conditions générales de vente</Link>.
        </p>
      </InfoSection>

      <InfoSection title="Marques et propriété intellectuelle">
        <p>
          Les marques, noms de produits et visuels des fabricants cités sur le
          site appartiennent à leurs propriétaires respectifs. BeautyByPND n’est
          pas le revendeur officiel de ces marques, sauf mention contraire ; leur
          citation sert uniquement à identifier les produits proposés. Le nom
          BeautyByPND, les textes et la présentation du site ne peuvent pas être
          reproduits sans autorisation préalable.
        </p>
      </InfoSection>

      <InfoSection title="Données personnelles et cookies">
        <p>
          Les informations transmises lors d’une commande servent à son
          traitement, sa livraison et son suivi. L’utilisation des cookies de
          mesure d’audience, soumis à ton consentement, est détaillée sur la
          page{' '}
          <Link href="/confidentialite" className="font-medium text-plum underline underline-offset-4">Confidentialité</Link>.
        </p>
      </InfoSection>

      <InfoLinks/>
    </InfoPage>
  );
}
