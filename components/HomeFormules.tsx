import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';
import HomeFormulesSlideshow from '@/components/HomeFormulesSlideshow';

// Images composées : les produits du pack arrangés dans une seule image
// sur fond rose poudré (public/formules/), générées depuis les vraies photos.
const COMPOSITES:Record<string,string>={
  '7bfba7d2-de4f-46a2-a928-bba1a219c66a':'/formules/pack-curly-definition.svg',
  '3bf8d948-431f-490a-a173-7120c46b6971':'/formules/pack-oriental-glow.svg',
  '8be5aee5-d98d-4e4d-8c97-376ad898f7f0':'/formules/pack-tropical-glow.svg',
  '1db3edb8-0fb6-4ca3-9764-21d648af7c68':'/formules/vanilla-mood.svg',
  'aeb90dac-e3db-494b-a340-0762d11e2800':'/formules/coffret-trio-eclat.svg',
  '50a34b5c-422b-4d9a-916c-be982bc07b35':'/formules/pack-white-fresh.svg',
};

const vlist=(p:any):any[] =>
  (Array.isArray(p?.variants)?p.variants:[]).filter((x:any)=>x&&typeof x==='object');

const variantFor=(it:any)=>
  vlist(it.products).find((x:any)=>x.name===it.variant);

const itemPhoto=(it:any)=>
  variantFor(it)?.image||
  variantFor(it)?.images?.[0]||
  it.products?.images?.[0]||
  null;

const unitPrice=(it:any)=>
  Number(variantFor(it)?.price??it.products?.price??0);

const itemOk=(it:any)=>{
  const p=it.products;
  if(!p||!p.active||['soldout','arrival','preorder'].includes(p.availability))return false;
  const qty=Math.max(1,Number(it.qty)||1);
  const variants=vlist(p);
  if(variants.length){
    const v=variants.find((x:any)=>x.name===it.variant);
    return !!v&&v.status!=='soldout'&&Number(v.stock??0)>=qty;
  }
  return Number(p.stock??0)>=qty;
};

export default async function HomeFormules(){
  const now=new Date().toISOString();
  const {data}=await supabase.from('offers')
    .select('*, offer_items(id,variant,qty, products(*,brands(name)))')
    .eq('active',true)
    .eq('kind','pack')
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .order('position',{nullsFirst:false});

  const packs=(data||[])
    .map((o:any)=>{
      const its:any[]=(o.offer_items||[]).filter((it:any)=>it.products);
      const value=its.reduce((s:number,it:any)=>s+unitPrice(it)*(Number(it.qty)||1),0);
      const price=Number(o.pack_price);
      const rest=o.stock!=null?o.stock-o.sold:null;
      const articleCount=its.reduce((sum:number,it:any)=>sum+(Number(it.qty)||1),0);
      const available=articleCount>=2&&articleCount<=3&&its.length===(o.offer_items||[]).length&&its.every(itemOk)&&(rest==null||rest>0);
      const saving=available&&Number.isFinite(value)&&Number.isFinite(price)?value-price:0;
      return {...o,its,value,price,rest,available,saving,rate:value>0?saving/value:0};
    })
    .filter((o:any)=>o.available&&o.price>0&&o.saving>0)
    .sort((a:any,b:any)=>b.rate-a.rate||b.saving-a.saving)
    .slice(0,6);

  if(!packs.length)return null;

  const slides=packs.map((o:any)=>({
    id:o.id,
    title:o.title,
    description:o.description||null,
    price:o.price,
    value:o.value,
    saving:o.saving,
    pct:Math.round(o.rate*100),
    rest:o.rest,
    image:COMPOSITES[o.id]||null,
    photos:o.its.map((it:any)=>({url:itemPhoto(it),name:it.products.name})).filter((x:any)=>x.url),
    detailItems:o.its.map((it:any)=>({
      id:String(it.id),
      name:it.products.name,
      image:itemPhoto(it),
      qty:Number(it.qty)||1,
      variant:it.variant||null,
      priceLabel:eur(unitPrice(it)*(Number(it.qty)||1))
    }))
  }));

  return (
    <section aria-label="Nos formules du moment" className="mx-auto mt-8 w-full max-w-3xl px-4">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Offres et packs</p>
          <h2 className="mt-1 font-serif text-2xl text-plum sm:text-3xl">Nos formules du moment</h2>
          <p className="mt-0.5 text-sm text-ink/65">2 ou 3 produits ensemble, moins cher que séparés</p>
        </div>
        <Link href="/offres" className="shrink-0 text-sm font-semibold text-plum underline underline-offset-4">
          Tout voir
        </Link>
      </div>
      <div className="mt-4">
        <HomeFormulesSlideshow packs={slides}/>
      </div>
    </section>
  );
}
