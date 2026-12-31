import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';
import OfferBuy from '@/components/OfferBuy';
import {OfferDetails} from '@/components/OfferExtras';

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

  return (
    <section aria-label="Nos formules du moment" className="mx-auto mt-8 w-full max-w-6xl px-4">
      <div className="overflow-hidden rounded-[2rem] border border-[#f0dce4] bg-gradient-to-br from-[#fdf0f5] via-[#fffdfd] to-[#faf5ed] px-4 py-6 shadow-[0_10px_30px_rgba(122,31,74,.07)] sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Offres et packs</p>
          <h2 className="mt-2 font-serif text-3xl text-plum">Nos formules du moment</h2>
          <p className="mt-1 max-w-xl whitespace-normal break-words text-sm leading-relaxed text-ink/65">
            2 ou 3 produits ensemble, moins cher que séparés
          </p>
        </div>
        <Link href="/offres" className="shrink-0 text-sm font-semibold text-plum underline underline-offset-4">
          Tout voir
        </Link>
      </div>

      <div className="-mx-4 mt-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max snap-x snap-mandatory gap-3">
          {packs.map((o:any)=>{
            const pct=Math.round(o.rate*100);
            const packPhotos=o.its.map((it:any)=>({
              url:itemPhoto(it),
              name:it.products.name,
              variant:it.variant||''
            })).filter((x:any)=>x.url).slice(0,4);
            const photo=o.image_url||packPhotos[0]?.url||null;
            const photoCount=packPhotos.length;
            const photoGridClass=photoCount===2
              ?'grid-cols-2 grid-rows-1'
              :photoCount===3
                ?'grid-cols-[1.15fr_1fr] grid-rows-2'
                :'grid-cols-2 grid-rows-2';
            const detailItems=o.its.map((it:any)=>({
              id:String(it.id),
              name:it.products.name,
              image:itemPhoto(it),
              qty:Number(it.qty)||1,
              variant:it.variant||null,
              priceLabel:eur(unitPrice(it)*(Number(it.qty)||1))
            }));
            const articleCount=o.its.reduce((sum:number,it:any)=>sum+(Number(it.qty)||1),0);

            return (
              <article
                key={o.id}
                className="flex w-[82vw] max-w-[340px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#f0dce4] bg-white shadow-[0_4px_16px_rgba(122,31,74,.06)] sm:w-[320px]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#FBF2F6] p-1.5">
                  {photoCount>1?(
                    <div className={`grid h-full w-full ${photoGridClass} gap-1.5`}>
                      {packPhotos.map((item:any,index:number)=>(
                        <div
                          key={item.variant+'-'+index}
                          className={`flex min-h-0 min-w-0 items-center justify-center overflow-hidden rounded-lg bg-[#FBF2F6] p-1 ring-1 ring-[#f0dce4] ${photoCount===3&&index===0?'row-span-2':''}`}
                        >
                          <img src={item.url} alt={item.name+(item.variant?' - '+item.variant:'')} loading="lazy" decoding="async" className="h-full w-full object-contain mix-blend-multiply"/>
                        </div>
                      ))}
                    </div>
                  ):photo?(
                    <img src={photo} alt={o.title} loading="lazy" decoding="async" className="h-full w-full object-contain mix-blend-multiply p-2"/>
                  ):(
                    <div className="flex h-full items-center justify-center font-serif text-5xl text-[#C6A15B]/60">✧</div>
                  )}
                  {pct>0&&(
                    <span className="absolute left-2 top-2 rounded-full bg-[#963e66] px-2.5 py-1.5 text-[10px] font-bold leading-none text-white shadow-md">
                      -{pct}% · tu économises {eur(o.saving)}
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 rounded-full bg-white/95 px-2 py-1 text-[9px] font-semibold text-plum shadow-sm">
                    {articleCount} article{articleCount>1?'s':''}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <h3 className="line-clamp-2 min-h-[2.6em] font-serif text-base leading-snug text-plum">
                    {o.title}
                  </h3>
                  {o.description&&(
                    <p className="mt-1 line-clamp-2 whitespace-normal break-words text-xs leading-relaxed text-ink/60">
                      {o.description}
                    </p>
                  )}
                  <ul className="mt-2.5 space-y-1">
                    {o.its.slice(0,3).map((it:any)=>(
                      <li key={it.id} className="flex min-w-0 items-start gap-1.5 text-[11px] leading-snug text-ink/70">
                        <span aria-hidden="true" className="mt-px shrink-0 font-bold text-rose">✓</span>
                        <span className="min-w-0 whitespace-normal break-words">
                          {it.products.name}{it.variant?' · '+it.variant:''}{(Number(it.qty)||1)>1?' ×'+it.qty:''}
                        </span>
                      </li>
                    ))}
                    {o.its.length>3&&(
                      <li className="pl-4 text-[11px] font-semibold text-plum/70">+ {o.its.length-3} autre{o.its.length-3>1?'s':''} article{o.its.length-3>1?'s':''}</li>
                    )}
                  </ul>
                  <OfferDetails title={o.title} description={o.description} items={detailItems}/>

                  <div className="mt-3 rounded-xl border border-[#f1dce5] bg-gradient-to-br from-[#fff4f8] to-[#fcf7f0] px-3 py-3">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-plum/65">Prix de la formule</p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-serif text-2xl font-semibold leading-none text-rose">{eur(o.price)}</span>
                      <s className="text-xs text-ink/45">{eur(o.value)}</s>
                    </div>
                    <p className="mt-1.5 text-[10px] font-semibold text-[#80611f]">
                      ✦ Tu économises {eur(o.saving)}
                    </p>
                  </div>

                  <div className="mt-auto">
                    <OfferBuy o={{id:o.id,title:o.title,price:o.price,image:photo,max:o.rest}}/>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      </div>
    </section>
  );
}
