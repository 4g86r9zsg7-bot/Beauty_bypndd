import ProductCardGallery from '@/components/ProductCardGallery';
import Link from 'next/link';
import {eur} from '@/lib/supabase';
import CardBuy from '@/components/CardBuy';
import HeartButton from '@/components/HeartButton';

function cleanName(name:string){
  return String(name||'')
    .replace(/200mm/gi,'200 ml')
    .replace(/\s+-\s+/g,' – ')
    .replace(/\s{2,}/g,' ')
    .trim()
    .replace(/^([A-ZÀ-Ý][A-ZÀ-Ý0-9 '&.-]{8,})$/,m=>m.toLowerCase().replace(/(^|\s)([a-zà-ÿ])/g,(_a,b,c)=>b+c.toUpperCase()));
}
function cleanBrand(name:string){
  const n=String(name||'').trim();
  const map:Record<string,string>={'nyx':'NYX','the ordinary':'The Ordinary','real techniques':'Real Techniques','carmex':'Carmex','kiko milano':'KIKO MILANO'};
  return map[n.toLowerCase()]||n;
}
export default function ProductCard({
  p,
  imageFit:_imageFit='contain',
  highlightPromo=false,
  presentation='default'
}:{
  p:any;
  imageFit?:'cover'|'contain';
  highlightPromo?:boolean;
  presentation?:'default'|'home';
}){
  const imgs:string[]=p.images||[];
  const variants=Array.isArray(p.variants)?p.variants:[];
  // Prix minimum parmi les variantes réellement disponibles (pas de prix d'appel épuisé).
  const availableVariants=variants.filter((v:any)=>Number(v?.stock??1)>0&&v?.available!==false&&!['soldout','out_of_stock'].includes(String(v?.status||'').toLowerCase()));
  const priceVariants=availableVariants.length?availableVariants:variants;
  const variantPrices=priceVariants.map((v:any)=>Number(v?.price??p.price)).filter((n:number)=>Number.isFinite(n)&&n>0);
  const basePrice=Number(p.price)||0;
  const startPrice=variantPrices.length?Math.min(...variantPrices):basePrice;
  const differentPrices=variantPrices.length>1&&Math.max(...variantPrices)!==Math.min(...variantPrices);
  const displayPrice=variants.length&&variantPrices.length?startPrice:basePrice;
  const promo=Boolean(p.old_price&&Number(p.old_price)>displayPrice);
  const off=promo?Math.round(100-displayPrice/Number(p.old_price)*100):0;

  const pre=p.availability==='preorder';
  const arr=p.availability==='arrival';
  const sold=p.availability==='soldout'||(!pre&&!arr&&p.stock<=0);
  const inStock=!sold&&!pre&&!arr;

  const badges:{t:string;c:string}[]=[];
  if(sold)badges.push({t:'Épuisé',c:'bg-white/95 text-ink ring-1 ring-[#eadde2]'});
  if(arr)badges.push({t:'Arrivage',c:'bg-plum text-white'});
  if(pre)badges.push({t:'Précommande',c:'bg-plum text-white'});
  if(!sold&&promo&&off>=1)badges.push({t:`-${off}%`,c:'bg-plum text-white'});
  if(!sold&&p.is_bestseller)badges.push({t:'Best-seller',c:'bg-white/95 text-plum ring-1 ring-[#eadde2]'});
  if(!sold&&p.is_new)badges.push({t:'Nouveau',c:'bg-white/95 text-plum ring-1 ring-[#eadde2]'});

  // Tuile photo rose poudré gardée (choix d'Anas) : mix-blend-multiply fond le fond blanc
  // des photos dans le rose, sans rectangle visible. Limite : un packaging blanc/clair se
  // teinte légèrement rose et peut perdre ses contours ; les images détourées restent propres.
  // Toujours object-contain + marge de sécurité : aucun produit coupé aux bords, échelles comparables.
  const imageClass='object-contain p-4 mix-blend-multiply sm:p-5';
  const brandName=cleanBrand(p.brands?.name||p.source_name);
  const rangeLabel=p.commercial_range==='petit_prix'?'Petit prix':p.commercial_range==='marques'?'Marques':p.commercial_range==='premium'?'Premium':null;

  const homePresentation=presentation==='home';

  return (
    <div className={`group relative isolate flex h-full min-w-0 flex-col ${homePresentation?'rounded-2xl border border-[#eadde2] bg-white p-2.5 shadow-[0_2px_12px_rgba(75,28,53,0.05)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C6A15B]/60 hover:shadow-[0_8px_22px_rgba(75,28,53,0.10)] sm:p-3':''}`}>
      <div className="block">
        <Link href={`/produit/${p.slug}`} aria-label={`Voir la fiche produit ${p.name}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-[#FBF2F6] ring-1 ring-[#eadde2] shadow-sm transition duration-300 group-hover:shadow-md">
          <ProductCardGallery images={imgs} name={p.name} imageClass={imageClass} sold={sold} />

          <div className={`absolute left-2 top-2 flex max-w-[92%] items-start ${homePresentation?'flex-row flex-wrap gap-1':'flex-col gap-1.5'}`}>
            {badges.slice(0,2).map(b=>(
              <span key={b.t} className={`rounded-full font-semibold shadow-sm whitespace-nowrap ${homePresentation?'px-2 py-1 text-[8px] tracking-[0.04em]':'px-2 py-1 text-[8px] tracking-[0.08em]'} ${b.c}`}>
                {b.t}
              </span>
            ))}
          </div>
        </div>

        </Link>

        <Link href={`/produit/${p.slug}`} aria-label={`Voir la fiche produit ${p.name}`} className="flex flex-1 flex-col pt-2.5">
          <p className="flex min-h-[14px] items-baseline gap-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-plum/80">
            {/* La marque n'est jamais tronquée ; seule la gamme peut l'être. */}
            <span className="shrink-0 whitespace-nowrap">{brandName||'\u00a0'}</span>
            {rangeLabel&&<span className="truncate font-medium text-plum/55">· {rangeLabel}</span>}
          </p>

          <p className="mt-1 h-[2.75em] overflow-hidden font-serif text-sm leading-snug text-ink line-clamp-2 sm:text-base">
            {cleanName(p.name)}
          </p>

          <div className="mt-2 h-[42px]">
            <span className="block h-[14px] text-[10px] leading-[14px] text-ink/55">
              {differentPrices?'À partir de':'\u00a0'}
            </span>
            <span className="flex h-[28px] items-baseline gap-x-2 whitespace-nowrap">
              <span className="text-[15px] font-bold tracking-tight text-plum">{eur(displayPrice)}</span>
              {promo&&<s className="text-[11px] text-ink/45">{eur(p.old_price)}</s>}
              {promo&&!sold&&off>=1&&<span className="text-[11px] font-semibold text-rose">-{off}%</span>}
            </span>
          </div>
          {promo&&highlightPromo&&!sold&&(
            <p className="mt-0.5 min-h-[15px] text-[10px] font-medium text-rose">
              Économisez {eur(Number(p.old_price)-displayPrice)} ({off}%)
            </p>
          )}

          <p className="mt-1 min-h-[16px] text-[10px]">
            {inStock&&(
              <span className="font-medium text-green-700">● En stock</span>
            )}
            {pre&&<span className="font-medium text-plum">Précommande</span>}
            {arr&&<span className="font-medium text-plum">Bientôt disponible</span>}
            {sold&&<span className="text-ink/50">Momentanément indisponible</span>}
          </p>
        </Link>
      </div>

      <div className="relative z-10 mt-auto min-h-[72px] pt-2 md:min-h-[72px]">
        <CardBuy p={p}/>
      </div>
      <HeartButton id={p.id}/>
    </div>
  );
}
