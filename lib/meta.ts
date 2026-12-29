import {canTrack} from '@/lib/consent';
export const META_PIXEL_ID='1521918709857430';
export function trackMetaEvent(eventName:string,params:Record<string,unknown>={}){
  if(typeof window==='undefined'||!canTrack())return false;
  const fbq=(window as any).fbq;
  if(typeof fbq!=='function')return false;
  try{fbq('trackSingle',META_PIXEL_ID,eventName,params);return true;}catch{return false;}
}
