import Link from 'next/link';
import {InfoLinks,InfoPage,InfoSection} from '@/components/InfoPage';
import {WHATSAPP_DISPLAY,WHATSAPP_HOURS} from '@/lib/shop';

export const metadata={
  title:'Retours & remboursements',
  description:'Conditions de retour BeautyByPND : produit non ouvert et non testé, retour à la charge de la cliente, remboursement après réception et contrôle par notre équipe.'
};

export default function Retours(){
  return (
    <InfoPage
      eyebrow="Retours"
      title="Retours & remboursements"
      intro="Nous voulons que tu commandes en confiance. Si tu souhaites retourner un produit, contacte-nous d’abord sur WhatsApp. Ne renvoie aucun produit avant la confirmation de notre équipe."
    >
      <InfoSection title="Conditions de retour">
        <p>Un retour est accepté uniquement si toutes les conditions suivantes sont remplies :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>la demande est faite dans un délai de <strong>7 jours après la réception</strong> du colis ;</li>
          <li>le produit est <strong>non ouvert</strong> ;</li>
          <li>le produit n’a <strong>pas été testé ni utilisé</strong> ;</li>
          <li>le scellé, lorsqu’il existe, est intact ;</li>
          <li>le produit est dans son emballage d’origine, complet et en parfait état.</li>
        </ul>
        <p>
          Pour des raisons d’hygiène et de sécurité, tout produit ouvert, testé ou utilisé
          ne peut pas être repris ni remboursé.
        </p>
      </InfoSection>

      <InfoSection title="Frais de retour">
        <p>
          Les frais de retour sont <strong>à la charge de la cliente</strong>.
          Notre équipe te communiquera la procédure à suivre sur WhatsApp après validation de ta demande.
        </p>
        <p>
          Si l’erreur vient de BeautyByPND — produit différent de la commande — ou si le produit arrive
          endommagé, contacte-nous sous 48 h avec des photos. Dans ce cas, nous te proposerons une solution
          adaptée et les frais liés à notre erreur ne seront pas à ta charge.
        </p>
      </InfoSection>

      <InfoSection title="Contrôle et remboursement">
        <p>À la réception du retour, notre équipe contrôle l’état du produit, son emballage et son scellé.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Si le produit est conforme aux conditions ci-dessus, le remboursement du prix du produit
            est effectué sous <strong>5 jours ouvrés après validation du contrôle</strong>,
            par le moyen convenu avec toi sur WhatsApp.
          </li>
          <li>
            Les frais de livraison initiaux ne sont pas remboursés, sauf erreur de BeautyByPND
            ou produit endommagé à l’arrivée.
          </li>
          <li>
            Si le produit est ouvert, testé, utilisé, incomplet ou endommagé après la livraison,
            le retour sera refusé et aucun remboursement ne sera effectué. Le produit pourra t’être
            renvoyé à tes frais.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Précommandes">
        <p>
          Les conditions d’annulation d’une précommande te sont confirmées sur WhatsApp avant le paiement
          de l’avance. Aucune avance ne doit être payée avant l’accord sur le prix, le délai estimé
          et ces conditions. Consulte aussi notre page{' '}
          <Link href="/precommande" className="font-medium text-plum underline underline-offset-4">Précommande</Link>.
        </p>
      </InfoSection>

      <InfoSection title="Comment demander un retour ?">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Écris-nous sur WhatsApp au <strong>{WHATSAPP_DISPLAY}</strong>, {WHATSAPP_HOURS}.</li>
          <li>Envoie ton numéro de commande, ton nom et des photos du produit non ouvert.</li>
          <li>Attends la validation et la procédure de notre équipe avant tout envoi.</li>
          <li>Expédie le produit selon les instructions reçues, à tes frais.</li>
          <li>
            Après réception et contrôle par notre équipe, nous te confirmerons le remboursement
            ou le refus motivé du retour.
          </li>
        </ol>
      </InfoSection>

      <InfoLinks/>
    </InfoPage>
  );
}
