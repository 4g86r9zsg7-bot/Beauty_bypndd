
'use client';

import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useCart} from '@/lib/cart';

export default function CardBuy({p}:{p:any}){
  const {add,lines}=useCart();
  const router=useRouter();
  const [ok,setOk]=useState(false);
  const [busy,setBusy]=useState(false);

  const pre=p.availability==='preorder';
  const arr=p.availability==='arrival';
  const hasV=(p.variants||[]).length>0;
  const sold=p.availability==='soldout'||(!pre&&!arr&&p.stock<=0);

  const base="mt-2 block w-full rounded-full border py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.13em] transition md:py-2 md:text-[9px] md:tracking-[0.11em]";

  const href=`/produit/${p.slug}`;

  if(sold)return (
    <Link href={href} className={`${base} border-ink/20 bg-white text-ink/50`}>
      Indisponible
    </Link>
  );

  if(arr)return (
    <Link href={href} className={`${base} border-plum bg-white text-plum hover:bg-plum hover:text-white`}>
      Réserver
    </Link>
  );

  if(pre)return (
    <Link href={href} className={`${base} border-plum bg-white text-plum hover:bg-plum hover:text-white`}>
      Précommander
    </Link>
  );

  const variants=(p.variants||[]).map((v:any)=>typeof v==='string'?{name:v}:v);
  const singleVariant=variants.length===1?variants[0]:null;
  const singleVariantSoldOut=singleVariant&&(singleVariant.status==='soldout'||(singleVariant.stock!=null&&Number(singleVariant.stock)<=0));
  if(hasV&&(!singleVariant||singleVariantSoldOut))return (
    <Link href={href} className={`${base} border-plum/30 bg-white text-plum hover:border-gold hover:bg-champagne/40`}>
      Choisir les options
    </Link>
  );

  const inCart=(lines||[]).find(
    (l:any)=>l.id===p.id&&(l.variant||'')===(singleVariant?.name||'')
  )?.qty||0;

  const maxStock=singleVariant?.stock??p.stock;
  const full=maxStock!=null&&inCart>=maxStock;

  const addProduct=(silent=false)=>{
    add({
      id:p.id,
      name:p.name,
      price:Number(singleVariant?.price??p.price),
      qty:1,
      image:singleVariant?.images?.[0]||singleVariant?.image||p.images?.[0],
      variant:singleVariant?.name||'',
      max:singleVariant?.stock??p.stock??null
    },{silent});
  };

  const buyNow=()=>{
    if(full||busy)return;
    setBusy(true);
    addProduct(true);
    router.push('/panier');
  };

  return (
    <div className="mt-2 space-y-1">
      <button
        type="button"
        disabled={full}
        onClick={()=>{
          addProduct();
          setOk(true);
          setTimeout(()=>setOk(false),1800);
        }}
        className={`${base} mt-0 border-plum ${ok?'bg-gold text-deep':'bg-plum text-white'} shadow-sm hover:bg-deep disabled:opacity-40`}
      >
        {full
          ?'Stock maximum atteint'
          :ok
            ?'✓ Ajouté au panier'
            :'Ajouter au panier'}
      </button>

      <button
        type="button"
        disabled={full||busy}
        onClick={buyNow}
        className="block w-full py-1 text-center text-[10px] font-medium text-plum underline decoration-gold underline-offset-4 transition hover:text-deep disabled:opacity-40"
      >
        {busy?'Redirection…':'Acheter maintenant'}
      </button>
    </div>
  );
}
