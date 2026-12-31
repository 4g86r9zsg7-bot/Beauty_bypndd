

import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';
import Shortcuts from '@/components/Shortcuts';
import MobileShopNav from '@/components/MobileShopNav';
import Hero from '@/components/Hero';
import HomeShelves from '@/components/HomeShelves';
import Suggestions from '@/components/Suggestions';
import PersonalizedPromo from '@/components/PersonalizedPromo';
import HomeTrust from '@/components/HomeTrust';
import {brandSlug} from '@/lib/brands';
import HomeReviews from '@/components/HomeReviews';

export const revalidate=30;

export const metadata={
  title:'BeautyByPND | Boutique beauté au Maroc',
  description:'Découvrez BeautyByPND : maquillage, soins, parfums et mode avec de grandes marques à prix accessibles. Livraison partout au Maroc et paiement à la livraison.',
  openGraph:{
    title:'BeautyByPND | Boutique beauté au Maroc',
    description:'Beauté, soins, parfums et mode : grandes marques authentiques à prix accessibles.',
    url:'/',
    siteName:'BeautyByPND',
    locale:'fr_MA',
    type:'website'
  },
  alternates:{canonical:'/'},
  twitter:{
    card:'summary_large_image',
    title:'BeautyByPND | L’élégance au féminin',
    description:'L’élégance au féminin : maquillage, soins, parfums et mode avec livraison partout au Maroc.'
  }
};

const uniq=(a:any[]|null)=>{
  const s=new Set<string>();
  return (a||[]).filter(x=>{
    const k=x.name.trim().toLowerCase();
    if(s.has(k))return false;
    s.add(k);
    return true;
  });
};

export default async function Home(){

  const [{data:c},{data:b},{data:promoData},{data:reviewData}]=await Promise.all([
    supabase.from('categories')
      .select('id,name,slug,parent_id,image_url,position')
      .order('position',{nullsFirst:false})
      .order('name'),
    supabase.from('brands')
      .select('id,name')
      .order('name'),
    supabase.from('promo_codes')
      .select('code,kind,percent,amount,expires_at,target_type,target_id,target_variant,starts_at,created_at,min_subtotal,first_order_only,excluded_product_ids,active')
      .order('created_at',{ascending:false}),
    supabase.from('reviews')
      .select('id,rating,comment,customer_name,created_at,order_id,products(name)')
      .eq('published',true)
      .order('created_at',{ascending:false})
  ]);

  const promoProductIds=[...new Set((promoData||[])
    .flatMap((p:any)=>[
      ...((p.target_type==='product'||p.target_type==='variant')?[p.target_id]:[]),
      ...(Array.isArray(p.excluded_product_ids)?p.excluded_product_ids:[])
    ])
    .filter(Boolean))];

  const {data:promoProducts}=promoProductIds.length
    ?await supabase.from('products').select('id,name').in('id',promoProductIds)
    :{data:[]};

  const homeReviews=(reviewData||[])
    .filter((review:any)=>Number(review.rating)>=1&&Number(review.rating)<=5)
    .map((review:any)=>({...review,verified:Boolean(review.order_id)}));

  const cats=uniq(c);
  const brands=uniq(b);
  const homeBrandOrder=['rituals','kiko-milano','nyx','bath-et-body-works','beauty-of-joseon','the-ordinary','e-l-f','zara','mercadona','action','shein','innovit'];
  const homeBrands=homeBrandOrder.map(slug=>brands.find((x:any)=>brandSlug(x.name||'')===slug)).filter(Boolean);
  const displayBrands=homeBrands.length?homeBrands:brands.slice(0,12);
  const top=cats.filter((x:any)=>!x.parent_id&&x.slug!=='sacs-accessoires'&&x.slug!=='mercadona');

  const now=new Date();
  const promoProductRows=promoProducts||[];
  const promoTargetLabel=(p:any)=>{
    if(p.target_type==='category')return 'Catégorie · '+(cats.find((x:any)=>x.id===p.target_id)?.name||'Catégorie');
    if(p.target_type==='brand')return 'Marque · '+(brands.find((x:any)=>x.id===p.target_id)?.name||'Marque');
    if(p.target_type==='product'||p.target_type==='variant'){
      const product=promoProductRows.find((x:any)=>x.id===p.target_id);
      return (product?.name||'Produit')+(p.target_type==='variant'&&p.target_variant?' · Variante : '+p.target_variant:'');
    }
    return 'Valable sur tout le catalogue';
  };

  const promoCodes=(promoData||[]).filter((p:any)=>{
    const starts=p.starts_at?new Date(p.starts_at):null;
    const ends=p.expires_at?new Date(p.expires_at):null;
    const value=p.kind==='percent'?Number(p.percent):Number(p.amount);

    return p.active===true
      &&(!starts||starts<=now)
      &&(!ends||ends>now)
      &&value>0;
  });

  const nowIso=now.toISOString();

  const {count:offerCount}=await supabase
    .from('offers')
    .select('id',{count:'exact',head:true})
    .eq('active',true)
    .or(`starts_at.is.null,starts_at.lte.${nowIso}`)
    .or(`ends_at.is.null,ends_at.gt.${nowIso}`);

  const coffretsId=
    cats.find((x:any)=>x.slug==='coffrets-et-packs')?.id
    ??'00000000-0000-0000-0000-000000000000';

  // Vitrines classées par priorité : nouveautés, bonnes affaires et disponibilité immédiate d'abord.
  const defs:{tone:string;title:string;href:string;f:(q:any)=>any}[]=[
    {
      tone:'ventes',
      title:'Meilleures ventes',
      href:'/categorie/meilleures-ventes',
      f:q=>q.eq('is_bestseller',true).or('availability.in.(available,last),and(availability.is.null,stock.gt.0)').gt('stock',0)
    },
    {
      tone:'nouveautes',
      title:'Nouveautés',
      href:'/categorie/nouveautes',
      f:q=>q.eq('is_new',true).or('availability.is.null,availability.not.in.(arrival,preorder)')
    },
    {
      tone:'promo',
      title:'Promotions et bonnes affaires',
      href:'/categorie/promotions',
      f:q=>q.not('old_price','is',null).or('availability.is.null,availability.not.in.(arrival,preorder)')
    },
    {
      tone:'coeur',
      title:'Coups de cœur',
      href:'/categorie/coups-de-coeur',
      f:q=>q.eq('featured',true).or('availability.in.(available,last),and(availability.is.null,stock.gt.0)').gt('stock',0)
    },
    {
      tone:'immediat',
      title:'Disponibles immédiatement',
      href:'/categorie/tous',
      f:q=>q.or('availability.in.(available,last),and(availability.is.null,stock.gt.0)').gt('stock',0)
    },
    {
      tone:'precommandes',
      title:'Précommandes',
      href:'/categorie/precommandes',
      f:q=>q.eq('availability','preorder')
    },
    {
      tone:'arrivages',
      title:'Prochains arrivages',
      href:'/categorie/arrivages',
      f:q=>q.eq('availability','arrival')
    },
    {
      tone:'cadeaux',
      title:'Coffrets cadeaux',
      href:'/categorie/coffrets-et-packs',
      f:q=>q.eq('category_id',coffretsId).or('availability.is.null,availability.not.in.(arrival,preorder)')
    }
  ];

  const fetched=await Promise.all(
    defs.map(d=>
      d.f(
        supabase.from('products')
          .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,featured,source_name,commercial_range,created_at,brand_id,brands(name)')
          .eq('active',true)
          .order('created_at',{ascending:false})
          .limit(500)
      )
    )
  );

  const stockPriority=(p:any)=>{
    const available=(p.availability==null||['available','last'].includes(p.availability))&&Number(p.stock||0)>0;
    return available?0:p.availability==='preorder'||p.availability==='arrival'?1:2;
  };

  const brandStockPriority=(p:any)=>{
    const available=stockPriority(p)===0;
    return available&&Boolean(p.brand_id)?0:1;
  };

  const groups=defs.filter(d=>['ventes','nouveautes','coeur'].includes(d.tone)).map((d)=>{const i=defs.indexOf(d);return {
    tone:d.tone,
    title:d.title,
    href:d.href,
    items:(((fetched[i] as any).data)||[])
      .filter((p:any)=>stockPriority(p)<2)
      .sort((a:any,b:any)=>
        stockPriority(a)-stockPriority(b)
        ||brandStockPriority(a)-brandStockPriority(b)
        ||new Date(b.created_at||0).getTime()-new Date(a.created_at||0).getTime()
      )
  };});

  // Réserve de produits plus anciens pour compléter la découverte sans doublons.
  const {data:olderData}=await supabase.from('products')
    .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,featured,source_name,commercial_range,created_at,brand_id,brands(name)')
    .eq('active',true)
    .order('created_at',{ascending:true})
    .limit(40);
  const olderItems=(olderData||[])
    .filter((p:any)=>stockPriority(p)<2);

  // Sélection automatique fondée sur les signaux fiables du catalogue.
  // Le champ products.sold n'étant pas alimenté de manière fiable par les commandes,
  // les ventes réelles ne sont pas présentées comme un classement statistique.
  const pickPool=new Map<string,any>();
  [...groups.flatMap(g=>g.items||[]),...olderItems].forEach((p:any)=>{
    if(!p?.id||(p.availability!=null&&!['available','last'].includes(p.availability)))return;
    if(Number(p.stock||0)<=0)return;
    if(!pickPool.has(p.id))pickPool.set(p.id,p);
  });
  const discountRate=(p:any)=>{
    const price=Number(p.price);
    const old=Number(p.old_price);
    return old>price&&price>0?(old-price)/old:0;
  };
  const rankedPicks=[...pickPool.values()].sort((a:any,b:any)=>{
    const score=(p:any)=>
      (p.is_bestseller?120:0)
      +(p.featured?75:0)
      +(p.is_new?55:0)
      +discountRate(p)*60
      +(p.availability==='available'?20:10)
      +Math.min(Number(p.stock||0),10);
    return brandStockPriority(a)-brandStockPriority(b)
      ||score(b)-score(a)
      ||new Date(b.created_at||0).getTime()-new Date(a.created_at||0).getTime();
  });
  // Hero : 3 best-sellers en stock, en privilégiant les photos détourées
  // (propres sur le rose poudré) puis le classement des sélections.
  const fashionBrands=['shein','bershka','zara','stradivarius','primark','pull&bear'];
  const heroPool=rankedPicks.filter((p:any)=>
    p.images?.[0]
    &&!fashionBrands.includes(String(p.brands?.name||p.source_name||'').trim().toLowerCase())
  );
  const heroItems=[...heroPool]
    .filter((p:any)=>p.is_bestseller)
    .sort((a:any,b:any)=>
      Number(String(b.images[0]).includes('produits-detour'))
      -Number(String(a.images[0]).includes('produits-detour'))
    )
    .slice(0,3);
  const heroProducts=heroItems.length===3?heroItems:heroPool.slice(0,3);

  const homePicks:{product:any;reason:string}[]=rankedPicks.slice(0,4).map((product:any)=>({
    product,
    reason:product.is_bestseller?'Best-seller sélectionné par la boutique'
      :discountRate(product)>=0.05?'Une réduction intéressante'
      :product.is_new?'Une nouveauté à découvrir'
      :product.featured?'Un coup de cœur de la boutique'
      :'Une belle découverte disponible en stock'
  }));

  return (
    <>
      <div className="home-bleed">
      <Shortcuts/>
      <PersonalizedPromo codes={promoCodes.map((p:any)=>({
        ...p,
        target_label:promoTargetLabel(p),
        excluded_labels:(p.excluded_product_ids||[])
          .map((id:string)=>promoProductRows.find((product:any)=>product.id===id)?.name)
          .filter(Boolean)
      }))}/>
      <Hero items={heroProducts}/>
      <MobileShopNav/>

      {/* PRODUITS À DÉCOUVRIR : placés tôt pour faciliter le premier achat */}
      <HomeShelves groups={groups} olderItems={olderItems} picks={homePicks}/>
      <section className="mx-auto mt-8 w-full max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <div className="overflow-hidden rounded-[2rem] bg-[#14040c] px-6 py-10 text-white sm:px-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C6A15B]">Ton rituel beauté</p>
          <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight sm:text-5xl">Ton rituel, ton moment</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75">Teint naturel, parfum, corps ou idée cadeau : choisis ton envie, on te guide vers la sélection qui te ressemble.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {[['Teint naturel','/guides/maquillage-teint-naturel'],['Parfum','/guides/choisir-parfum-femme-maroc'],['Corps & bain','/guides/rituels-soin-corps-maison'],['Idée cadeau','/categorie/coffrets-et-packs']].map(([label,href])=><Link key={label} href={href} className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition hover:border-[#C6A15B] hover:text-[#C6A15B]">{label}</Link>)}
          </div>
        </div>
      </section>
      <HomeReviews list={homeReviews}/>

      <main className="mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10">

        {/* OFFRES ET PRECOMMANDES */}
        <div className="mt-7 grid gap-4 md:grid-cols-2">

          {(offerCount||0)>0&&(
            <Link
              href="/offres"
              className="group relative flex min-h-[150px] items-center justify-between overflow-hidden rounded-2xl border border-[#C6A15B]/50 bg-gradient-to-br from-[#FFFEFC] via-white to-[#F3EBDD] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative z-10 max-w-[85%]">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#98783b]">
                  Offres exclusives
                </span>
                <span className="mt-2 block font-serif text-2xl text-plum sm:text-3xl">
                  Packs &amp; Offres exclusives
                </span>
                <span className="mt-2 block text-xs leading-relaxed text-ink/70">
                  Des sélections à prix avantageux, pour une durée limitée
                </span>
                <span className="mt-4 inline-block border-b border-[#C6A15B] pb-1 text-[10px] uppercase tracking-[0.18em] text-plum">
                  Découvrir les offres
                </span>
              </div>
              <span className="absolute -right-5 -bottom-8 font-serif text-8xl text-[#C6A15B]/15 transition duration-500 group-hover:scale-110">
                ✧
              </span>
              <span className="relative z-10 text-3xl text-[#C6A15B] transition group-hover:translate-x-1">
                →
              </span>
            </Link>
          )}

          <Link
            href="/precommande-shein"
            className="group relative flex min-h-[150px] items-center justify-between overflow-hidden rounded-2xl border border-[#E8DFD2] bg-[#FBF8F2] p-6 text-plum shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative z-10 max-w-[85%]">
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#98783b]">
                Précommande
              </span>
              <span className="mt-2 block font-serif text-2xl sm:text-3xl">
                Ton panier SHEIN, en dirhams
              </span>
              <span className="mt-2 block text-xs leading-relaxed text-ink/70">
                Colle ton lien, on te confirme le prix final avant de commander.
              </span>
              <span className="mt-4 inline-block border-b border-[#C6A15B] pb-1 text-[10px] uppercase tracking-[0.18em] text-plum">
                Demander mon prix
              </span>
            </div>
            <span className="absolute -right-5 -bottom-8 font-serif text-8xl text-[#C6A15B]/15 transition duration-500 group-hover:scale-110">
              ✧
            </span>
            <span className="relative z-10 text-3xl text-[#C6A15B] transition group-hover:translate-x-1">
              →
            </span>
          </Link>

        </div>

      </main>

      {/* MARQUES : bandeau compact, défilement horizontal */}
      {displayBrands.length>0&&(
        <section id="marques" className="relative left-1/2 mt-7 w-screen -translate-x-1/2 overflow-hidden border-y border-[#E8DFD2] bg-gradient-to-r from-white via-[#FBF8F2] to-white py-4 sm:py-5">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-rose">Nos marques</p>
                <h2 className="mt-1 font-serif text-xl text-plum sm:text-2xl">Marques populaires</h2>
              </div>
              <Link href="/marques" className="shrink-0 text-[9px] uppercase tracking-[0.12em] text-plum underline underline-offset-4">
                Toutes les marques
              </Link>
            </div>
            <div className="-mx-4 mt-3 overflow-hidden" aria-label="Défilement des marques">
              <div className="brands-ticker-track flex w-max items-center gap-2 px-4">
                {[...displayBrands,...displayBrands].map((x:any,i:number)=>(
                  <Link key={x.id+'-'+i} href={`/marque/${brandSlug(x.name||'')}`} aria-label={x.name}
                    tabIndex={i>=displayBrands.length?-1:0}
                    aria-hidden={i>=displayBrands.length}
                    className="flex h-11 w-28 shrink-0 items-center justify-center rounded-xl border border-[#E8DFD2] bg-white px-3 text-center transition hover:border-[#C6A15B]/70 hover:shadow-sm">
                    <span className="line-clamp-2 font-serif text-[11px] uppercase leading-tight tracking-[0.08em] text-plum">
                      {x.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}


      <section className="mx-auto mb-10 max-w-6xl px-4"><div className="rounded-3xl bg-[#FBF2F6] px-5 py-7 text-center sm:px-8"><p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Nouveautés et retours en stock</p><h2 className="mt-2 font-serif text-3xl text-plum">Club BeautyByPND</h2><p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">Choisis tes marques préférées et reçois seulement les nouveautés qui t’intéressent sur WhatsApp. Sans spam, arrêt à tout moment avec STOP.</p><Link href="/club-beauty" className="mt-5 inline-block rounded-full bg-plum px-6 py-3 text-sm font-semibold text-white">Je choisis mes alertes</Link></div></section>
      <HomeTrust/>
      </div>

    </>
  );
}
