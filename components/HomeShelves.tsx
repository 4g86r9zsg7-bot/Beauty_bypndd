'use client';

import {useEffect,useState} from 'react';
import Shelf from '@/components/Shelf';
import HomePicks from '@/components/HomePicks';

type Group={
  tone:string;
  title:string;
  href:string;
  items:any[];
};

const VIEWED_KEY='beautybypndd_viewed_products';
function hash(value:string){
  let h=2166136261;
  for(let i=0;i<value.length;i++){
    h^=value.charCodeAt(i);
    h=Math.imul(h,16777619);
  }
  return h>>>0;
}

function readViewed(){
  try{
    const saved=JSON.parse(localStorage.getItem(VIEWED_KEY)||'[]');
    return new Set<string>(Array.isArray(saved)?saved.filter((id:any)=>typeof id==='string'):[]);
  }catch{
    return new Set<string>();
  }
}

function initialSelection(groups:Group[],olderItems:any[],picks:Pick[]){
  const used=new Set<string>(picks.map(pick=>pick.product?.id).filter(Boolean));
  const selected=groups.map(group=>{
    const items=group.items
      .filter((p:any)=>p&&p.id&&p.availability!=='soldout'&&!used.has(p.id))
      .filter((p:any)=>group.tone!=='promo'||(Number(p.old_price)>Number(p.price)&&Number(p.price)>0))
      .slice(0,8);
    items.forEach((p:any)=>used.add(p.id));
    return {...group,items};
  }).filter(group=>group.items.length>0);
  const older=olderItems
    .filter((p:any)=>p&&p.id&&p.availability!=='soldout'&&!used.has(p.id))
    .slice(0,8);
  return {groups:selected,older};
}

type Pick={product:any;reason:string};

export default function HomeShelves({groups,olderItems,picks}:{groups:Group[];olderItems:any[];picks:Pick[]}){
  const [selection,setSelection]=useState<{groups:Group[];older:any[]}>(()=>initialSelection(groups,olderItems,picks));

  useEffect(()=>{
    const viewed=readViewed();
    const seed=String(Math.random()).slice(2);
    const used=new Set<string>(picks.map(pick=>pick.product?.id).filter(Boolean));

    const rank=(items:any[],tone:string)=>{
      return [...items]
        .filter((p:any)=>p&&p.id&&p.availability!=='soldout'&&!used.has(p.id))
        .filter((p:any)=>tone!=='promo'||(Number(p.old_price)>Number(p.price)&&Number(p.price)>0))
        .sort((a:any,b:any)=>{
          const aAvailable=(a.availability==null||['available','last'].includes(a.availability))&&Number(a.stock||0)>0;
          const bAvailable=(b.availability==null||['available','last'].includes(b.availability))&&Number(b.stock||0)>0;
          const aPriority=aAvailable&&a.brand_id?0:aAvailable?1:a.availability==='preorder'||a.availability==='arrival'?2:3;
          const bPriority=bAvailable&&b.brand_id?0:bAvailable?1:b.availability==='preorder'||b.availability==='arrival'?2:3;
          if(aPriority!==bPriority)return aPriority-bPriority;
          const aSeen=viewed.has(a.id)?1:0;
          const bSeen=viewed.has(b.id)?1:0;
          if(aSeen!==bSeen)return aSeen-bSeen;
          return hash(seed+tone+String(a.id))-hash(seed+tone+String(b.id));
        });
    };

    const selected=groups.map(group=>{
      const candidates=rank(group.items,group.tone);
      const unseen=candidates.filter((p:any)=>!viewed.has(p.id)&&!used.has(p.id));
      const seen=candidates.filter((p:any)=>viewed.has(p.id)&&!used.has(p.id));
      const items=[...unseen,...seen].slice(0,8);
      items.forEach((p:any)=>used.add(p.id));
      return {...group,items};
    }).filter(group=>group.items.length>0);

    const olderCandidates=rank(olderItems,'anciens')
      .filter((p:any)=>!used.has(p.id));
    const olderUnseen=olderCandidates.filter((p:any)=>!viewed.has(p.id));
    const olderSeen=olderCandidates.filter((p:any)=>viewed.has(p.id));
    const older=[...olderUnseen,...olderSeen].slice(0,8);

    setSelection({groups:selected,older});
  },[groups,olderItems,picks]);

  const promoIndex=selection.groups.findIndex(group=>group.tone==='promo');
  const noveltyIndex=selection.groups.findIndex(group=>group.tone==='nouveautes');
  const anchorIndex=promoIndex>=0?promoIndex:noveltyIndex>=0?noveltyIndex:selection.groups.length-1;

  return (
    <div className="mt-1 space-y-1">
      {selection.groups.map((group,index)=>(
        <div key={group.tone}>
          <Shelf
            tone={group.tone}
            compactTop={index===0}
            title={group.title}
            href={group.href}
            items={group.items}
          />
          {index===anchorIndex&&<HomePicks items={picks}/>}
        </div>
      ))}
      {selection.groups.length===0&&<HomePicks items={picks}/>}
      {selection.older.length>0&&(
        <Shelf
          tone="anciens"
          title="À redécouvrir"
          href="/categorie/tous?sort=old"
          items={selection.older}
        />
      )}
    </div>
  );
}
