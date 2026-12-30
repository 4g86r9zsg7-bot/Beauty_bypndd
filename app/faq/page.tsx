import Link from 'next/link';
import {InfoLinks,InfoPage} from '@/components/InfoPage';
import {WHATSAPP_DISPLAY,WHATSAPP_HOURS} from '@/lib/shop';
import {jsonLd} from '@/lib/jsonld';

export const metadata={
  title:'FAQ',
  description:'Questions fréquentes BeautyByPND : authenticité, paiement à la livraison, délais, frais de livraison, retours, précommandes et contact WhatsApp.'
};

const faqs:{q:string;a:React.ReactNode}[]=[
  {
    q:'Les produits sont-ils authentiques ?',
    a:(
      <>
        Nos produits sont importés, puis contrôlés avant expédition : référence, teinte ou contenance,
        état de l’emballage et scellé lorsqu’il est prévu par la marque. Selon le pays d’origine, l’emballage
        peut comporter des mentions dans une autre langue européenne. Si tu veux voir le produit exact avant
        de commander, demande-nous une photo réelle du stock sur WhatsApp. Consulte aussi notre page{' '}
        <Link href="/authenticite" className="font-medium text-plum underline underline-offset-4">Authenticité</Link>.
      </>
    )
  },
  {
    q:'Puis-je payer à la livraison ?',
    a:'Oui. Pour les produits en stock, tu paies uniquement à la réception de ton colis. Pour une précommande, une avance d’au moins 50 % du prix est demandée via WhatsApp afin de réserver le produit.'
  },
  {
    q:'Quels sont les délais de livraison ?',
    a:'À Fès, la livraison se fait en 24 h. Dans les autres villes du Maroc, le délai estimé est de 24 à 48 h après confirmation de la commande.'
  },
  {
    q:'Combien coûte la livraison ?',
    a:'Les frais dépendent de ta ville, généralement entre 20 et 35 DH. Le montant exact s’affiche avant la confirmation finale. La livraison est gratuite dès 600 DH d’achat.'
  },
  {
    q:'Comment choisir ma teinte ?',
    a:'Consulte les photos et la description de la fiche produit. Si tu hésites entre deux teintes, écris-nous sur WhatsApp avec une photo prise à la lumière du jour : nous t’aiderons à choisir.'
  },
  {
    q:'Puis-je modifier ou annuler ma commande ?',
    a:`Contacte-nous le plus vite possible sur WhatsApp au ${WHATSAPP_DISPLAY}. Si la commande n’a pas encore été expédiée, nous ferons notre possible pour la modifier ou l’annuler. Après expédition, la politique de retour s’applique.`
  },
  {
    q:'Puis-je retourner un produit ?',
    a:(
      <>
        Oui, sous 7 jours après la réception, uniquement si le produit est non ouvert, non testé,
        non utilisé, avec son scellé intact et dans son emballage d’origine. Les frais de retour sont
        à ta charge. Le remboursement est effectué après réception et contrôle du produit par notre équipe.
        Voir la page{' '}
        <Link href="/retours" className="font-medium text-plum underline underline-offset-4">Retours &amp; remboursements</Link>.
      </>
    )
  },
  {
    q:'Que faire si le produit est endommagé ou différent de ma commande ?',
    a:'Contacte-nous sous 48 h sur WhatsApp, avec des photos du produit et de l’emballage. Après vérification, nous te proposerons une solution adaptée. Les frais liés à une erreur de BeautyByPND ne seront pas à ta charge.'
  },
  {
    q:'Comment fonctionne la précommande ?',
    a:(
      <>
        Passe ta précommande sur le site. Tu seras ensuite dirigée vers WhatsApp pour finaliser la réservation
        et régler une avance d’au moins 50 % du prix du produit. Avant le paiement, nous te confirmerons
        le prix total, le montant de l’avance, le reste à payer et le délai estimé. Voir la page{' '}
        <Link href="/precommande" className="font-medium text-plum underline underline-offset-4">Précommande</Link>.
      </>
    )
  },
  {
    q:'Comment fonctionne la précommande SHEIN ?',
    a:(
      <>
        Envoie-nous ta demande via notre page{' '}
        <Link href="/precommande-shein" className="font-medium text-plum underline underline-offset-4">précommande SHEIN</Link>.
        Nous te confirmerons le prix final en dirhams, l’avance demandée et le délai estimé avant que tu valides.
        Aucune précommande n’est lancée sans ton accord sur le prix final.
      </>
    )
  },
  {
    q:'Livrez-vous dans ma ville ?',
    a:'Oui, nous livrons partout au Maroc. À Fès, le délai est de 24 h. Dans les autres villes, il est de 24 à 48 h après confirmation.'
  },
  {
    q:'Comment vous contacter ?',
    a:`Sur WhatsApp au ${WHATSAPP_DISPLAY}, ${WHATSAPP_HOURS}. Nous n’utilisons pas d’e-mail pour le service client : WhatsApp est le moyen le plus rapide pour obtenir une réponse.`
  }
];

const faqSchema={
  '@context':'https://schema.org',
  '@type':'FAQPage',
  mainEntity:[
    ['Les produits sont-ils authentiques ?','Nos produits sont importés, puis contrôlés avant expédition. Selon le pays d’origine, l’emballage peut comporter des mentions dans une autre langue européenne.'],
    ['Puis-je payer à la livraison ?','Oui. Pour les produits en stock, tu paies uniquement à la réception. Pour une précommande, une avance d’au moins 50 % est demandée via WhatsApp.'],
    ['Quels sont les délais de livraison ?','À Fès, livraison en 24 h. Dans les autres villes du Maroc, délai estimé de 24 à 48 h après confirmation.'],
    ['Combien coûte la livraison ?','Fès : 20 DH. Autres villes : 35 DH. Livraison gratuite dès 600 DH d’achat.'],
    ['Puis-je retourner un produit ?','Oui, sous 7 jours après réception, uniquement si le produit est non ouvert, non testé et non utilisé. Les frais de retour sont à ta charge et le remboursement suit le contrôle du produit.'],
    ['Comment vous contacter ?','Sur WhatsApp, de 9h à 22h. WhatsApp est le canal de service client de BeautyByPND.']
  ].map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))
};

export default function Faq(){
  return (
    <InfoPage
      eyebrow="Questions fréquentes"
      title="FAQ"
      intro="Tout ce qu’il faut savoir avant de commander : authenticité, livraison, paiement, retours et précommandes."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(faqSchema)}}/>
      <div className="divide-y divide-[#E8DFD2] overflow-hidden rounded-2xl border border-[#E8DFD2] bg-white">
        {faqs.map(item=>(
          <details key={item.q} className="group px-5 py-4 sm:px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-plum [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span aria-hidden="true" className="shrink-0 text-xl leading-none text-rose transition group-open:rotate-45">+</span>
            </summary>
            <div className="mt-3 text-sm leading-relaxed text-ink/75">{item.a}</div>
          </details>
        ))}
      </div>
      <InfoLinks/>
    </InfoPage>
  );
}
