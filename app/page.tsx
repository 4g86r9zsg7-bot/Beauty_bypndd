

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
import {WHATSAPP_MOROCCO,waLink,IG,TIKTOK,FREE_SHIPPING_THRESHOLD} from '@/lib/shop';
import DeliveryEstimator from '@/components/DeliveryEstimator';
import {GiftBudgets,RoutineQuiz,RecentlyViewedHome} from '@/components/HomeExtras';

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
      f:q=>q.eq('is_new',true).or('availability.in.(available,last),and(availability.is.null,stock.gt.0)').gt('stock',0)
    },
    {
      tone:'promo',
      title:'Offres et packs',
      href:'/offres',
      f:q=>q.not('old_price','is',null).or('availability.in.(available,last),and(availability.is.null,stock.gt.0)').gt('stock',0)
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

  const groups=defs.filter(d=>['ventes','nouveautes','promo'].includes(d.tone)).map((d)=>{const i=defs.indexOf(d);return {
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
  const homePicks:{product:any;reason:string}[]=rankedPicks.slice(0,4).map((product:any)=>({
    product,
    reason:product.is_bestseller?'Best-seller sélectionné par la boutique'
      :discountRate(product)>=0.05?'Une réduction intéressante'
      :product.is_new?'Une nouveauté à découvrir'
      :product.featured?'Un coup de cœur de la boutique'
      :'Une belle découverte disponible en stock'
  }));

  const {data:inStockBrandRows}=await supabase.from('products')
    .select('brand_id')
    .eq('active',true)
    .gt('stock',0)
    .not('brand_id','is',null)
    .limit(1000);
  const inStockBrandIds=new Set((inStockBrandRows||[]).map((r:any)=>r.brand_id));
  const stockedBrands=displayBrands.filter((x:any)=>inStockBrandIds.has(x.id));
  const homeDisplayBrands=stockedBrands.length?stockedBrands:displayBrands;

  const categoryPills=[['maquillage','Maquillage'],['soins-visage','Soins'],['cheveux','Cheveux'],['parfums-brumes','Parfums'],['soins-corps','Corps'],['mode','Mode']]
    .map(([slug,label])=>{const cat=cats.find((x:any)=>x.slug===slug);return cat?{slug,label}:null;})
    .filter(Boolean) as {slug:string;label:string}[];
  const pills=categoryPills.length?categoryPills:top.slice(0,6).map((x:any)=>({slug:x.slug,label:x.name}));


  const {data:poolData}=await supabase.from('products')
    .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,featured,source_name,commercial_range,created_at,category_id,brand_id,brands(name)')
    .eq('active',true)
    .gt('stock',0)
    .or('availability.in.(available,last),availability.is.null')
    .order('created_at',{ascending:false})
    .limit(500);
  const catSlugById=new Map(cats.map((x:any)=>[x.id,x.slug]));
  const homePool=(poolData||[]).map((p:any)=>({...p,categorySlug:catSlugById.get(p.category_id)||''}));
  const restockGroup={tone:'immediat',title:'Récemment réassortis ou ajoutés',href:'/categorie/tous',items:homePool.slice(0,24)};


  const shelf=(tone:string)=>groups.filter(g=>g.tone===tone);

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
      {/* 1. Hero actuel, inchangé */}
      <Hero/>
      <MobileShopNav/>

      {/* 2. Bandeau confiance */}
      <section aria-label="Paiement et livraison" className="mx-auto mt-4 w-full max-w-6xl px-4">
        <div className="rounded-2xl bg-plum px-5 py-4 text-center text-white">
          <p className="text-sm font-semibold sm:text-base">Paiement à la livraison · Livraison 24–48 h</p>
          <p className="mt-1 text-xs text-white/80">Livraison offerte dès {FREE_SHIPPING_THRESHOLD} DH · Fès en 24 h</p>
        </div>
      </section>

      {/* 3. Catégories */}
      {pills.length>0&&(
        <nav aria-label="Catégories" className="mx-auto mt-5 w-full max-w-6xl px-4">
          <ul className="flex flex-wrap justify-center gap-2">
            {pills.map((c:any)=>(
              <li key={c.slug}>
                <Link href={`/categorie/${c.slug}`} className="block rounded-full border border-[#E8DFD2] bg-white px-5 py-2.5 text-sm font-semibold text-plum shadow-sm transition hover:border-rose hover:text-rose">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <RecentlyViewedHome/>

      {/* 4. Meilleures ventes, en stock uniquement */}
      <HomeShelves groups={shelf('ventes')} olderItems={[]} picks={homePicks}/>

      {/* 5. Marques populaires avec produits en stock */}
      {homeDisplayBrands.length>0&&(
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
                {[...homeDisplayBrands,...homeDisplayBrands].map((x:any,i:number)=>(
                  <Link key={x.id+'-'+i} href={`/marque/${brandSlug(x.name||'')}`} aria-label={x.name}
                    tabIndex={i>=homeDisplayBrands.length?-1:0}
                    aria-hidden={i>=homeDisplayBrands.length}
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

      {/* 6. Nouveautés / arrivages, en stock */}
      <HomeShelves groups={shelf('nouveautes')} olderItems={[]} picks={homePicks}/>

      {/* Retours en stock : réassorts/ajouts récents en stock, étiquetés honnêtement */}
      <HomeShelves groups={[restockGroup]} olderItems={[]} picks={homePicks}/>
      <p className="mx-auto -mt-2 w-full max-w-6xl px-4 text-center text-xs text-ink/60">Un produit épuisé te manque ? Ouvre sa fiche et active « Me prévenir du retour en stock », ou écris-nous sur WhatsApp.</p>

      {/* 7. Offres et packs, vers la livraison gratuite dès 600 DH */}
      <section aria-label="Livraison offerte" className="mx-auto mt-8 w-full max-w-6xl px-4">
        <div className="rounded-3xl bg-[#FBF2F6] px-5 py-6 text-center sm:px-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Offres et packs</p>
          <h2 className="mt-2 font-serif text-2xl text-plum sm:text-3xl">Livraison offerte dès {FREE_SHIPPING_THRESHOLD} DH</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">Compose ton panier avec les offres du moment et les packs : dès {FREE_SHIPPING_THRESHOLD} DH, la livraison est pour nous, partout au Maroc.</p>
        </div>
      </section>
      <HomeShelves groups={shelf('promo')} olderItems={[]} picks={homePicks}/>

      <main className="mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {(offerCount||0)>0&&(
            <Link href="/offres" className="group relative flex min-h-[150px] items-center justify-between overflow-hidden rounded-2xl border border-[#C6A15B]/50 bg-gradient-to-br from-[#FFFEFC] via-white to-[#F3EBDD] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="relative z-10 max-w-[85%]">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#98783b]">Offres exclusives</span>
                <span className="mt-2 block font-serif text-2xl text-plum sm:text-3xl">Packs &amp; Offres exclusives</span>
                <span className="mt-2 block text-xs leading-relaxed text-ink/70">Des sélections à prix avantageux, pour une durée limitée</span>
                <span className="mt-4 inline-block border-b border-[#C6A15B] pb-1 text-[10px] uppercase tracking-[0.18em] text-plum">Découvrir les offres</span>
              </div>
              <span className="relative z-10 text-3xl text-[#C6A15B] transition group-hover:translate-x-1">→</span>
            </Link>
          )}
          <Link href="/precommande-shein" className="group relative flex min-h-[150px] items-center justify-between overflow-hidden rounded-2xl border border-[#E8DFD2] bg-[#FBF8F2] p-6 text-plum shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            <div className="relative z-10 max-w-[85%]">
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#98783b]">Précommande</span>
              <span className="mt-2 block font-serif text-2xl sm:text-3xl">Ton panier SHEIN, en dirhams</span>
              <span className="mt-2 block text-xs leading-relaxed text-ink/70">Colle ton lien, on te confirme le prix final avant de commander.</span>
              <span className="mt-4 inline-block border-b border-[#C6A15B] pb-1 text-[10px] uppercase tracking-[0.18em] text-plum">Demander mon prix</span>
            </div>
            <span className="relative z-10 text-3xl text-[#C6A15B] transition group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </main>

      <GiftBudgets pool={homePool}/>

      {/* 8. Ton rituel, ton moment (existant) */}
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

      <RoutineQuiz pool={homePool}/>

      {/* 9. Avis clientes vérifiés */}
      <div className="mx-auto mt-8 w-full max-w-6xl px-4">
        <HomeReviews list={homeReviews}/>
      </div>

      {/* 10. Comment commander */}
      <section aria-label="Comment commander" className="mx-auto mt-10 w-full max-w-6xl px-4">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Simple et rapide</p>
        <h2 className="mt-2 text-center font-serif text-3xl text-plum">Comment commander</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {[['1','Choisis tes produits','Sur le site, parmi les produits en stock'],['2','Confirme ta commande','Nom, téléphone et ville, c’est tout'],['3','Paie à la livraison','Fès en 24 h · autres villes en 24 à 48 h']].map(([n,title,text])=>(
            <li key={n} className="rounded-2xl border border-[#F0E4E8] bg-white p-5 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose text-sm font-bold text-white">{n}</span>
              <p className="mt-3 font-semibold text-plum">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/70">{text}</p>
            </li>
          ))}
        </ol>
        <a href={waLink(WHATSAPP_MOROCCO.number,'Bonjour BeautyByPND, je veux passer une commande.')} target="_blank" rel="noreferrer" className="mt-5 block rounded-full bg-[#1FA855] px-6 py-3.5 text-center text-sm font-semibold text-white transition hover:brightness-110">
          Commander sur WhatsApp
        </a>
        <div className="mt-5"><DeliveryEstimator/></div>
      </section>

      {/* 11. Instagram / TikTok */}
      <section aria-label="Nos réseaux" className="mx-auto mt-6 grid w-full max-w-6xl gap-3 px-4 sm:grid-cols-2">
        <a href={IG} target="_blank" rel="noreferrer" className="rounded-2xl bg-[#14040c] px-5 py-5 text-center text-white transition hover:brightness-150">
          <span className="block font-serif text-xl">Instagram</span>
          <span className="mt-1 block text-sm text-white/70">@beauty_bypndd</span>
        </a>
        <a href={TIKTOK} target="_blank" rel="noreferrer" className="rounded-2xl bg-[#14040c] px-5 py-5 text-center text-white transition hover:brightness-150">
          <span className="block font-serif text-xl">TikTok</span>
          <span className="mt-1 block text-sm text-white/70">@beauty_bypnd</span>
        </a>
      </section>

      {/* Guides */}
      <section aria-label="Guides beauté" className="mx-auto mt-10 w-full max-w-6xl px-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Conseils BeautyByPND</p>
        <h2 className="mt-2 font-serif text-3xl text-plum">Nos guides</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[['Choisir sa teinte','Fond de teint, gloss et blush sans se tromper','/guides/choisir-sa-teinte'],['Produits authentiques','D’où vient notre stock et comment on le contrôle','/guides/authenticite-produits'],['Délais par ville','Fès 24 h, autres villes 24 à 48 h, offerte dès 600 DH','/guides/delais-livraison-villes']].map(([title,text,href])=>(
            <Link key={href} href={href} className="rounded-2xl border border-[#eadde2] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#C6A15B]/70">
              <p className="font-serif text-xl text-plum">{title}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{text}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-rose">Lire le guide →</span>
            </Link>
          ))}
        </div>
        <Link href="/guides" className="mt-4 inline-block text-sm font-semibold text-plum underline underline-offset-4">Tous les guides</Link>
      </section>

      {/* 12. Club BeautyByPND (existant) */}
      <section className="mx-auto mb-10 mt-8 max-w-6xl px-4"><div className="rounded-3xl bg-[#FBF2F6] px-5 py-7 text-center sm:px-8"><p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Nouveautés et retours en stock</p><h2 className="mt-2 font-serif text-3xl text-plum">Club BeautyByPND</h2><p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">Choisis tes marques préférées et reçois seulement les nouveautés qui t’intéressent sur WhatsApp. Sans spam, arrêt à tout moment avec STOP.</p><Link href="/club-beauty" className="mt-5 inline-block rounded-full bg-plum px-6 py-3 text-sm font-semibold text-white">Je choisis mes alertes</Link></div></section>
      <HomeTrust/>
      </div>

    </>
  );
}
