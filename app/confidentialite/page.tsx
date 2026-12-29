import type {Metadata} from 'next';
import {InfoPage,InfoSection,InfoLinks} from '@/components/InfoPage';

export const metadata:Metadata={
  title:'Confidentialité et cookies',
  description:'Comment BeautyByPND utilise les cookies de mesure d’audience et comment modifier ton choix.',
  alternates:{canonical:'/confidentialite'}
};

export default function Confidentialite(){
  return (
    <InfoPage eyebrow="Confidentialité" title="Confidentialité et cookies" intro="BeautyByPND limite la mesure d’audience au nécessaire pour comprendre les visites, les produits consultés, les ajouts au panier et les commandes.">
      <InfoSection title="Cookies de mesure">
        <p>Google Analytics, Meta Pixel et TikTok Pixel ne sont chargés qu’après ton acceptation sur beautybypnd.com. Si tu refuses, ces outils ne sont pas activés et tu peux toujours commander normalement.</p>
        <p>Les événements mesurés peuvent inclure la page consultée, le produit, le prix, l’ajout au panier, le début de commande, la commande confirmée, une recherche sans résultat et un clic WhatsApp. Nous n’envoyons pas ton nom, ton téléphone, ton adresse ni le code de suivi de ta commande à ces outils.</p>
      </InfoSection>
      <InfoSection title="Commande et livraison">
        <p>Une commande paiement à la livraison est mesurée comme commande confirmée lorsqu’elle est créée. Cela ne signifie pas encore qu’elle est livrée : les annulations, refus et livraisons sont suivis séparément dans notre gestion des commandes pour analyser les ventes réellement livrées.</p>
      </InfoSection>
      <InfoSection title="Modifier ton choix">
        <p>Tu peux rouvrir le choix cookies à tout moment depuis le lien « Cookies » en bas du site. Le refus arrête les mesures concernées pour la suite de ta navigation.</p>
      </InfoSection>
      <InfoLinks/>
    </InfoPage>
  );
}
