import Link from 'next/link';
import {DELIVERY,PREORDER,PREORDER_ADVANCE} from '@/lib/shop';
import {eur} from '@/lib/supabase';

export default function TrustBlock({p,deliveryInfo}:{p:any;deliveryInfo?:any}){
  const availability=p.availability;

  let availabilityText=`En stock : livraison à domicile en ${DELIVERY}.`;
  if(availability==='preorder'){
    availabilityText=`Précommande : délai estimé de ${PREORDER}. Finalise ta réservation sur WhatsApp avec ${PREORDER_ADVANCE}, après confirmation du prix et du délai.`;
  }else if(availability==='arrival'){
    availabilityText='Prochain arrivage : contactez-nous pour réserver et connaître la disponibilité.';
  }else if(availability==='soldout'||Number(p.stock||0)<=0){
    availabilityText='Article actuellement indisponible. Contactez-nous pour connaître son retour.';
  }

  const zones=Array.isArray(deliveryInfo?.zones)?deliveryInfo.zones:[];
  const standardZone=zones.find((zone:any)=>zone.city==='*');
  const cityZones=zones.filter((zone:any)=>zone.city!=='*');
  const normalizeCity=(value:any)=>{
    const city=String(value||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(city==='fez'||city==='فاس'||city==='fes')return 'fes';
    return city.replace(/[^a-z0-9\u0600-\u06ff]/g,'');
  };
  const uniqueCityZones=Array.from(new Map(cityZones.map((zone:any)=>{
    const key=normalizeCity(zone.city);
    return [key,{...zone,city:key==='fes'?'Fès':String(zone.city).trim()}];
  })).values());
  const deliveryFees=[
    standardZone?.fee!=null?`Standard : ${eur(standardZone.fee)}`:null,
    ...uniqueCityZones.map((zone:any)=>`${zone.city} : ${eur(zone.fee)}`)
  ].filter(Boolean);
  const shippingText=[
    ...deliveryFees,
    deliveryInfo?.free_over!=null?`Offerte dès ${eur(deliveryInfo.free_over)} d’achat`:null
  ].filter(Boolean).join(' · ');

  const sections=[
    {
      title:'Authenticité',
      content:<>Produit acheté en Europe, contrôlé avant expédition. Emballage et scellé vérifiés lorsqu’ils sont prévus par la marque. <Link href="/authenticite" className="font-medium text-plum underline underline-offset-4">Notre authenticité</Link>.</>
    },
    {
      title:'Disponibilité',
      content:availabilityText
    },
    {
      title:'Livraison et paiement',
      content:<>{shippingText&&<span className="mb-1 block">{shippingText}.</span>}Paiement à la livraison. Livraison gratuite dès 600 DH. <Link href="/livraison" className="font-medium text-plum underline underline-offset-4">Voir les frais et conditions</Link>.</>
    }
  ];

  return (
    <section className="mx-auto mt-6 md:mt-8 w-full max-w-6xl px-4 md:px-8" aria-label="Informations utiles">
      <div className="overflow-hidden rounded-2xl border border-sand bg-white">
        <div className="border-b border-sand px-5 py-4 sm:px-6">
          <h2 className="font-serif text-xl text-plum">Informations utiles</h2>
        </div>
        <div className="grid divide-y divide-sand sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {sections.map(section=>(
            <div key={section.title} className="px-5 py-4 sm:px-5 sm:py-5">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-plum">
                {section.title}
              </h3>
              <div className="mt-2 text-sm leading-relaxed text-ink/75">{section.content}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
