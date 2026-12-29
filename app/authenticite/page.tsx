import {InfoLinks,InfoPage,InfoSection} from '@/components/InfoPage';
import {WHATSAPP_DISPLAY} from '@/lib/shop';

export const metadata={
  title:'Authenticité',
  description:'Les produits BeautyByPND sont achetés en Europe et contrôlés avant expédition : référence, teinte, contenance, emballage et scellé.'
};

export default function Authenticite(){
  return (
    <InfoPage
      eyebrow="Confiance"
      title="Authenticité : des produits achetés en Europe"
      intro="Chez BeautyByPND, nous savons qu’acheter un produit de beauté en ligne demande de la confiance. C’est pour cela que nous expliquons d’où viennent nos produits, que nous les contrôlons avant chaque envoi et que nous répondons directement à tes questions sur WhatsApp."
    >
      <InfoSection title="D’où viennent nos produits ?">
        <p>
          Nos produits sont <strong>achetés en Europe</strong>, puis acheminés jusqu’au Maroc.
          Selon la marque et le pays d’achat, l’emballage peut comporter des mentions en espagnol,
          en anglais ou dans une autre langue européenne. Cela ne change ni le produit ni son contenu :
          il s’agit du même produit, dans son emballage d’origine.
        </p>
      </InfoSection>

      <InfoSection title="Ce que nous vérifions avant l’expédition">
        <ul className="list-disc space-y-1 pl-5">
          <li>la référence du produit commandé ;</li>
          <li>la teinte, la taille ou la contenance ;</li>
          <li>l’état de l’emballage ;</li>
          <li>la présence du scellé lorsqu’il est prévu par la marque ;</li>
          <li>l’absence de dommage visible.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Photos des produits">
        <p>
          Certaines photos de présentation proviennent des marques. Si tu veux voir le produit exact
          avant de commander, demande-nous une photo réelle du stock sur WhatsApp au{' '}
          <strong>{WHATSAPP_DISPLAY}</strong>.
        </p>
      </InfoSection>

      <InfoSection title="Premium et petit prix">
        <p>
          BeautyByPND propose à la fois des marques premium et des produits plus accessibles.
          Les sélections sont séparées sur le site pour que tu puisses choisir selon ton budget,
          sans confusion sur la marque, la contenance ou le prix.
        </p>
      </InfoSection>

      <InfoSection title="Si quelque chose ne va pas">
        <p>
          Si le produit reçu est endommagé, différent de ta commande ou si tu as un doute sérieux
          sur le produit reçu, contacte-nous rapidement sur WhatsApp avec des photos du produit
          et de l’emballage. Notre équipe vérifiera la situation et te proposera une solution
          selon notre politique de retour.
        </p>
      </InfoSection>

      <InfoLinks/>
    </InfoPage>
  );
}
