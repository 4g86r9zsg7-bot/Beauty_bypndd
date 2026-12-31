import {createClient} from '@supabase/supabase-js';
import {WHATSAPP_NUMBER} from '@/lib/shop';

// Les variables définies dans Vercel restent prioritaires.
// La clé publishable est publique et peut être utilisée côté navigateur.
// Le secours permet aux builds Preview de fonctionner même si Vercel
// ne transmet pas les variables NEXT_PUBLIC_* à cette branche.
const SUPABASE_URL=
  process.env.NEXT_PUBLIC_SUPABASE_URL||
  'https://aiuraeivdfihnialarfz.supabase.co';

const SUPABASE_PUBLIC_KEY=
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||
  'sb_publishable_jtUEf0ze_Lid_oFDV6-0Qg_UcTkMtAu';

export const supabase=createClient(SUPABASE_URL,SUPABASE_PUBLIC_KEY);
// Numéro WhatsApp principal (Maroc), centralisé dans lib/shop.ts.
// NEXT_PUBLIC_WHATSAPP n'est plus utilisé : les deux numéros sont étiquetés
// dans le code pour que l'affichage et les liens ne divergent plus.
export const WA=WHATSAPP_NUMBER;
export const eur=(n:number,c?:string)=>`${new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(Number(n))} DH`;
export const AVAIL:Record<string,string>={available:'Disponible immédiatement',arrival:'Arrivage prochainement',preorder:'Précommande',last:'Dernières pièces',soldout:'Stock épuisé'};
