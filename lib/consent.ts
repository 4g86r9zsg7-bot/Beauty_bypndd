export type ConsentChoice='accepted'|'refused';
const KEY='beautybypnd-consent-v1';
export const CONSENT_EVENT='beautybypnd:consent';
export const OPEN_CONSENT_EVENT='beautybypnd:open-consent';

export function isProductionHost(){
  if(typeof window==='undefined')return false;
  return ['beautybypnd.com','www.beautybypnd.com'].includes(window.location.hostname);
}
export function getConsent():ConsentChoice|null{
  if(typeof window==='undefined')return null;
  try{
    const value=localStorage.getItem(KEY);
    return value==='accepted'||value==='refused'?value:null;
  }catch{return null;}
}
export function setConsent(choice:ConsentChoice){
  try{localStorage.setItem(KEY,choice);}catch{}
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT,{detail:choice}));
}
export function canTrack(){
  return isProductionHost()&&getConsent()==='accepted';
}
