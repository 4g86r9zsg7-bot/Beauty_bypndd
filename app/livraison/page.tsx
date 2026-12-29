import {supabase,eur} from '@/lib/supabase';
import {DELIVERY_FES,DELIVERY_OTHER_CITIES,FREE_SHIPPING_THRESHOLD,PREORDER,PREORDER_ADVANCE} from '@/lib/shop';
import {InfoLinks,InfoPage,InfoSection} from '@/components/InfoPage';

export const revalidate=300;
export const metadata={
  title:'Livraison',
  description:'Livraison BeautyByPND partout au Maroc : Fès en 24 h, autres villes en 24 à 48 h, livraison gratuite dès 600 DH et paiement à la livraison.'
};

export default async function Livraison(){
  const {data}=await supabase.from('settings').select('value').eq('key','delivery').single();
  const v:any=data?.value||{};
  const zones:any[]=Array.isArray(v.zones)?v.zones:[];
  const base=zones.find((z:any)=>z.city==='*')?.fee;
  const cities=zones.filter((z:any)=>z.city!=='*');
  const freeOver=Number(v.free_over)||FREE_SHIPPING_THRESHOLD;

  return (
    <InfoPage
      eyebrow="Livraison & paiement"
      title="Livraison partout au Maroc"
      intro="Nous livrons partout au Maroc, avec paiement à la livraison pour les produits en stock."
    >
      <InfoSection title="Délais estimés">
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Fès : {DELIVERY_FES}</strong></li>
          <li><strong>Autres villes : {DELIVERY_OTHER_CITIES}</strong></li>
        </ul>
        <p>
          Les délais commencent après la confirmation de ta commande. Ils peuvent varier les jours fériés
          ou en cas de circonstance exceptionnelle. Si un retard important est prévu, nous te contacterons.
        </p>
      </InfoSection>

      <InfoSection title="Frais de livraison">
        <p>
          Les frais dépendent de ta ville et sont affichés avant la confirmation finale de la commande.
          Ils sont généralement compris entre 20 et 35 DH.
        </p>
        {base!=null&&<p>Frais standard : <strong>{eur(base)}</strong>.</p>}
        {cities.length>0&&(
          <ul className="list-disc space-y-1 pl-5">
            {cities.map((z:any)=><li key={z.city}>{z.city} : {eur(z.fee)}</li>)}
          </ul>
        )}
        <p><strong>La livraison est gratuite dès {eur(freeOver)} d’achat.</strong></p>
      </InfoSection>

      <InfoSection title="Paiement à la livraison">
        <p>
          Pour les produits en stock, tu paies uniquement à la réception de ton colis.
          Prépare le montant exact si possible.
        </p>
      </InfoSection>

      <InfoSection title="Confirmation de commande">
        <p>
          Après ta commande, nous pouvons te contacter par téléphone ou WhatsApp pour confirmer ton nom,
          ta ville, ton adresse et le montant total à payer à la réception. Merci de garder ton téléphone
          accessible pour éviter tout retard.
        </p>
      </InfoSection>

      <InfoSection title="Précommandes et arrivages">
        <p>
          Pour une précommande, compte généralement <strong>{PREORDER}</strong> d’attente.
          Le délai exact t’est confirmé sur WhatsApp avant le paiement de {PREORDER_ADVANCE}.
          Pour un prochain arrivage, nous te prévenons par WhatsApp dès la réception de ton article.
        </p>
      </InfoSection>

      <InfoSection title="À la réception">
        <p>
          Vérifie l’état extérieur du colis devant le livreur. En cas de dommage visible ou d’erreur,
          contacte-nous immédiatement sur WhatsApp avec des photos du colis et du produit.
        </p>
      </InfoSection>

      <InfoLinks/>
    </InfoPage>
  );
}
