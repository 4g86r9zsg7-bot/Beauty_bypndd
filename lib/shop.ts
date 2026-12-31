export const DELIVERY_FES='24 h';
export const DELIVERY_OTHER_CITIES='24 à 48 h';
export const DELIVERY='Fès en 24 h · autres villes en 24 à 48 h';
export const FREE_SHIPPING_THRESHOLD=600;
export const PREORDER='2 à 3 semaines';
export const PREORDER_ADVANCE='une avance d’au moins 50 % du prix';
// Deux numéros WhatsApp reçoivent les commandes (décision d'Anas, 30/12/2026) :
// le Marocain est le numéro principal (bouton flottant et liens de commande),
// l'Espagnol reste affiché et joignable, toujours étiqueté pour éviter toute
// confusion entre le numéro affiché et celui du lien.
export const WHATSAPP_MOROCCO={label:'WhatsApp Maroc',number:'212780334711',display:'+212 780 334 711'} as const;
export const WHATSAPP_SPAIN={label:'WhatsApp Espagne',number:'34631276315',display:'+34 631 27 63 15'} as const;
export const WHATSAPP_NUMBERS=[WHATSAPP_MOROCCO,WHATSAPP_SPAIN] as const;
export const WHATSAPP_NUMBER=WHATSAPP_MOROCCO.number;
export const WHATSAPP_DISPLAY=WHATSAPP_MOROCCO.display;
export function waLink(number:string,text?:string){
  return `https://wa.me/${number}${text?`?text=${encodeURIComponent(text)}`:''}`;
}
export const WHATSAPP_HOURS='de 9 h à 22 h';
export const IG=(process.env.NEXT_PUBLIC_INSTAGRAM||'').split('?')[0]||'https://www.instagram.com/beauty_bypndd';
export const TIKTOK='https://www.tiktok.com/@beauty_bypnd';
