const KEY='beautybypnd-attribution-v1';
const FIELDS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'] as const;
export type Attribution=Partial<Record<typeof FIELDS[number],string>>;
function clean(value:string|null){return (value||'').trim().toLowerCase().replace(/[^a-z0-9._-]/g,'-').slice(0,80);}
export function captureAttribution(search:string):Attribution{
  const params=new URLSearchParams(search);const found:Attribution={};
  for(const field of FIELDS){const value=clean(params.get(field));if(value)found[field]=value;}
  if(!Object.keys(found).length)return getAttribution();
  try{sessionStorage.setItem(KEY,JSON.stringify(found));}catch{}
  return found;
}
export function getAttribution():Attribution{
  try{const parsed=JSON.parse(sessionStorage.getItem(KEY)||'{}');const safe:Attribution={};
    for(const field of FIELDS){const value=clean(parsed?.[field]);if(value)safe[field]=value;}return safe;
  }catch{return {};}
}
