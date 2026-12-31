import type {Metadata} from 'next';
import Link from 'next/link';
import {InfoLinks,InfoPage,InfoSection} from '@/components/InfoPage';

export const metadata:Metadata={
  title:'Conditions générales de vente',
  description:'Conditions générales de vente BeautyByPND : commande, prix en dirhams, paiement à la livraison, livraison au Maroc, retours et précommandes.',
  alternates:{canonical:'/cgv'}
};

export default function Cgv(){
  return (
    <InfoPage
      eyebrow="Conditions de vente"
      title="Conditions générales de vente"
      intro="Les présentes conditions régissent les ventes réalisées sur beautybypnd.com et finalisées, le cas échéant, par WhatsApp. En validant une commande, tu acceptes ces conditions."
    >
      <InfoSection title="1. Vendeur">
        <p>
          BeautyByPND est une boutique beauté en ligne qui propose des produits
          authentiques importés d’Europe, livrés partout au Maroc. Tu peux
          commander sur beautybypnd.com ou par WhatsApp : Maroc
          +212 780 334 711 et Espagne +34 631 27 63 15, aux horaires indiqués
          sur la page{' '}
          <Link href="/contact" className="font-medium text-plum underline underline-offset-4">Contact</Link>.
          Retrouve aussi la boutique sur Instagram @beauty_bypndd et TikTok
          @beauty_bypnd.
        </p>
      </InfoSection>

      <InfoSection title="2. Produits">
        <p>
          BeautyByPND propose des produits de beauté et de lifestyle sélectionnés et
          importés, notamment d’Europe. Les photographies et descriptions sont
          fournies à titre indicatif ; de légères différences de teinte peuvent
          exister selon l’écran utilisé. BeautyByPND n’est pas le revendeur officiel
          des marques citées, sauf mention contraire. Pour la composition exacte,
          les précautions et le mode d’emploi, réfère-toi à l’emballage du produit.
        </p>
        <p>
          Les produits sont proposés dans la limite des stocks disponibles. Si un
          produit commandé s’avère indisponible, nous te contactons pour te proposer
          un report, un remplacement ou l’annulation de l’article concerné, sans frais.
        </p>
      </InfoSection>

      <InfoSection title="3. Prix">
        <p>
          Les prix sont indiqués en dirhams marocains (MAD), toutes taxes comprises
          lorsqu’elles s’appliquent. Les frais de livraison sont indiqués avant la
          validation de la commande et s’ajoutent au prix des produits, sauf
          livraison offerte. Le prix applicable est celui affiché au moment de la
          validation de la commande.
        </p>
      </InfoSection>

      <InfoSection title="4. Commande">
        <p>
          La commande se fait sur le site, sans création de compte obligatoire, en
          indiquant nom, téléphone, adresse et ville de livraison. Un récapitulatif
          s’affiche avant validation. Après validation, un code de suivi t’est
          communiqué ; conserve-le avec ton numéro de téléphone pour suivre ta
          commande. Nous pouvons te contacter par téléphone ou WhatsApp pour
          confirmer la commande avant expédition.
        </p>
        <p>
          Nous nous réservons le droit d’annuler une commande en cas d’informations
          manifestement erronées, d’impossibilité de te joindre pour confirmation,
          ou de refus répétés de colis à la livraison.
        </p>
      </InfoSection>

      <InfoSection title="5. Paiement">
        <p>
          Le paiement se fait <strong>à la livraison</strong>, en espèces, auprès du
          livreur, pour le montant total indiqué lors de la commande (produits +
          frais de livraison éventuels). Aucun paiement par carte n’est demandé sur
          le site.
        </p>
        <p>
          Pour les précommandes, une avance d’au moins 50 % du prix est demandée
          après confirmation du prix et du délai sur WhatsApp (voir section 8).
        </p>
      </InfoSection>

      <InfoSection title="6. Livraison">
        <ul className="list-disc space-y-1 pl-5">
          <li>Fès : 20 DH, livraison sous 24 h après confirmation.</li>
          <li>Autres villes du Maroc : 35 DH, livraison sous 24 à 48 h après confirmation.</li>
          <li>Livraison gratuite pour toute commande d’au moins 600 DH.</li>
        </ul>
        <p>
          Les délais sont donnés à titre indicatif et courent à compter de la
          confirmation de la commande. En cas de retard important, nous te
          prévenons par téléphone ou WhatsApp. Vérifie l’état du colis à la
          réception ; en cas de produit endommagé ou différent de la commande,
          contacte-nous sous 48 h avec des photos.
        </p>
      </InfoSection>

      <InfoSection title="7. Retours et remboursements">
        <p>
          Tu peux demander un retour dans un délai de <strong>7 jours après
          réception</strong>, uniquement pour un produit <strong>non ouvert, non
          testé et non utilisé</strong>, scellé intact le cas échéant, dans son
          emballage d’origine. Pour des raisons d’hygiène, tout produit ouvert ou
          utilisé ne peut être ni repris ni remboursé. Les modalités détaillées
          figurent sur la page{' '}
          <Link href="/retours" className="font-medium text-plum underline underline-offset-4">Retours &amp; remboursements</Link>,
          qui fait partie des présentes conditions.
        </p>
      </InfoSection>

      <InfoSection title="8. Précommandes">
        <p>
          Certains produits, y compris via le service de précommande SHEIN, sont
          proposés en précommande : le délai estimé est de <strong>2 à 3
          semaines</strong>, confirmé sur WhatsApp avant paiement. Une avance
          d’au moins <strong>50 % du prix</strong> est demandée pour lancer la
          commande ; le solde est payé à la livraison. Les conditions d’annulation
          d’une précommande te sont confirmées sur WhatsApp avant le paiement de
          l’avance. Aucune avance ne doit être payée avant accord sur le prix, le
          délai estimé et ces conditions.
        </p>
      </InfoSection>

      <InfoSection title="9. Données personnelles">
        <p>
          Les informations demandées lors de la commande servent uniquement à
          traiter, livrer et suivre ta commande. Le détail de l’utilisation des
          cookies de mesure figure sur la page{' '}
          <Link href="/confidentialite" className="font-medium text-plum underline underline-offset-4">Confidentialité</Link>.
        </p>
      </InfoSection>

      <InfoSection title="10. Droit applicable et litiges">
        <p>
          Les présentes conditions sont soumises au droit marocain. En cas de
          difficulté, contacte-nous d’abord par WhatsApp (Maroc
          +212 780 334 711 ou Espagne +34 631 27 63 15) afin de chercher une
          solution amiable. À défaut,
          les tribunaux marocains compétents seront saisis.
        </p>
      </InfoSection>

      <InfoLinks/>
    </InfoPage>
  );
}
