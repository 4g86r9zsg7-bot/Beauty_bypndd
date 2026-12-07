

import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';
import Shortcuts from '@/components/Shortcuts';
import Hero from '@/components/Hero';
import HomeShelves from '@/components/HomeShelves';
import Suggestions from '@/components/Suggestions';
import PersonalizedPromo from '@/components/PersonalizedPromo';
import HomePicks from '@/components/HomePicks';
import HomeTrust from '@/components/HomeTrust';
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
    title:'BeautyByPND | Le luxe à petit prix',
    description:'Maquillage, soins, parfums et mode avec livraison partout au Maroc.'
  }
};

// Photos professionnelles Pexels, choisies pour représenter chaque catégorie.
const categoryPhotoBySlug:Record<string,string>={
  'maquillage':'https://images.pexels.com/photos/37356602/pexels-photo-37356602.jpeg?auto=compress&cs=tinysrgb&w=900',
  'parfums-brumes':'https://images.pexels.com/photos/33711974/pexels-photo-33711974.jpeg?auto=compress&cs=tinysrgb&w=900',
  'soins-visage':'https://images.pexels.com/photos/6690857/pexels-photo-6690857.jpeg?auto=compress&cs=tinysrgb&w=900',
  'soins-corps':'https://images.pexels.com/photos/7815016/pexels-photo-7815016.jpeg?auto=compress&cs=tinysrgb&w=900',
  'cheveux':'https://images.pexels.com/photos/13573920/pexels-photo-13573920.jpeg?auto=compress&cs=tinysrgb&w=900',
  'mode':'https://images.pexels.com/photos/14577586/pexels-photo-14577586.jpeg?auto=compress&cs=tinysrgb&w=900',
  'compl-ments':'https://images.pexels.com/photos/28988963/pexels-photo-28988963.jpeg?auto=compress&cs=tinysrgb&w=900',
  'coffrets-et-packs':'https://images.pexels.com/photos/29611436/pexels-photo-29611436.jpeg?auto=compress&cs=tinysrgb&w=900'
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
      .select('id,name,logo_url')
      .order('name'),
    supabase.from('promo_codes')
      .select('code,kind,percent,amount,expires_at,target_type,target_id,target_variant,starts_at,created_at')
      .order('created_at',{ascending:false}),
    supabase.from('reviews')
      .select('id,rating,comment,customer_name,created_at,order_id')
      .eq('published',true)
      .order('created_at',{ascending:false})
  ]);

  const promoProductIds=[...new Set((promoData||[])
    .filter((p:any)=>p.target_type==='product'||p.target_type==='variant')
    .map((p:any)=>p.target_id)
    .filter(Boolean))];

  const {data:promoProducts}=promoProductIds.length
    ?await supabase.from('products').select('id,name').in('id',promoProductIds)
    :{data:[]};

  const homeReviews=(reviewData||[])
    .filter((review:any)=>Number(review.rating)>=1&&Number(review.rating)<=5)
    .map((review:any)=>({...review,verified:Boolean(review.order_id)}));

  const cats=uniq(c);
  const brands=uniq(b);
  const top=cats.filter((x:any)=>!x.parent_id&&x.slug!=='sacs-accessoires'&&x.slug!=='mercadona');

  const now=new Date();
  const promoProductRows=promoProducts||[];
  const promoTargetLabel=(p:any)=>{
    if(p.target_type==='category')return 'Catégorie · '+(cats.find((x:any)=>x.id===p.target_id)?.name||'Catégorie');
    if(p.target_type==='brand')return 'Marque · '+(brands.find((x:any)=>x.id===p.target_id)?.name||'Marque');
    if(p.target_type==='product'||p.target_type==='variant'){
      const product=promoProductRows.find((x:any)=>x.id===p.target_id);
      return (p.target_type==='variant'?'Variante · ':'Produit · ')+(product?.name||'Produit')+(p.target_type==='variant'&&p.target_variant?' · '+p.target_variant:'');
    }
    return 'Valable sur tout le catalogue';
  };

  const promoCodes=(promoData||[]).filter((p:any)=>{
    const starts=p.starts_at?new Date(p.starts_at):null;
    const ends=p.expires_at?new Date(p.expires_at):null;
    const value=p.kind==='percent'?Number(p.percent):Number(p.amount);

    return (!starts||starts<=now)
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
    cats.find((x:any)=>x.slug==='coffrets-cadeaux')?.id
    ??'00000000-0000-0000-0000-000000000000';

  // Vitrines classées par priorité : nouveautés, bonnes affaires et disponibilité immédiate d'abord.
  const defs:{tone:string;title:string;href:string;f:(q:any)=>any}[]=[
    {
      tone:'ventes',
      title:'Meilleures ventes',
      href:'/categorie/meilleures-ventes',
      f:q=>q.eq('is_bestseller',true).in('availability',['available','last']).gt('stock',0)
    },
    {
      tone:'nouveautes',
      title:'Nouveautés',
      href:'/categorie/nouveautes',
      f:q=>q.eq('is_new',true).not('availability','in','(arrival,preorder)')
    },
    {
      tone:'promo',
      title:'Promotions et bonnes affaires',
      href:'/categorie/promotions',
      f:q=>q.not('old_price','is',null).not('availability','in','(arrival,preorder)')
    },
    {
      tone:'immediat',
      title:'Disponibles immédiatement',
      href:'/categorie/tous',
      f:q=>q.in('availability',['available','last']).gt('stock',0)
    },
    {
      tone:'coeur',
      title:'Coups de cœur',
      href:'/categorie/coups-de-coeur',
      f:q=>q.eq('featured',true)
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
      href:'/categorie/coffrets-cadeaux',
      f:q=>q.eq('category_id',coffretsId).not('availability','in','(arrival,preorder)')
    }
  ];

  const fetched=await Promise.all(
    defs.map(d=>
      d.f(
        supabase.from('products')
          .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,featured,source_name,commercial_range,created_at,brands(name)')
          .eq('active',true)
          .order('created_at',{ascending:false})
          .limit(40)
      )
    )
  );

  const groups=defs.map((d,i)=>({
    tone:d.tone,
    title:d.title,
    href:d.href,
    items:(((fetched[i] as any).data)||[])
      .filter((p:any)=>p.availability!=='soldout')
  }));

  // Réserve de produits plus anciens pour compléter la découverte sans doublons.
  const {data:olderData}=await supabase.from('products')
    .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,featured,source_name,commercial_range,created_at,brands(name)')
    .eq('active',true)
    .order('created_at',{ascending:true})
    .limit(40);
  const olderItems=(olderData||[])
    .filter((p:any)=>p.availability!=='soldout');

  // Sélection automatique fondée sur les signaux fiables du catalogue.
  // Le champ products.sold n'étant pas alimenté de manière fiable par les commandes,
  // les ventes réelles ne sont pas présentées comme un classement statistique.
  const pickPool=new Map<string,any>();
  [...groups.flatMap(g=>g.items||[]),...olderItems].forEach((p:any)=>{
    if(!p?.id||!['available','last'].includes(p.availability))return;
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
    return score(b)-score(a)
      ||new Date(b.created_at||0).getTime()-new Date(a.created_at||0).getTime();
  });
  const pickUsed=new Set<string>();
  const homePicks:{product:any;reason:string}[]=[];
  const pickRules=[
    {match:(p:any)=>!!p.is_bestseller,reason:'Best-seller sélectionné par la boutique'},
    {match:(p:any)=>discountRate(p)>=0.05,reason:'Une réduction intéressante'},
    {match:(p:any)=>!!p.is_new,reason:'Une nouveauté à découvrir'},
    {match:(p:any)=>!!p.featured,reason:'Un coup de cœur de la boutique'}
  ];
  for(const rule of pickRules){
    if(homePicks.length>=4)break;
    const product=rankedPicks.find((p:any)=>!pickUsed.has(p.id)&&rule.match(p));
    if(!product)continue;
    pickUsed.add(product.id);
    homePicks.push({product,reason:rule.reason});
  }
  for(const product of rankedPicks){
    if(homePicks.length>=4)break;
    if(pickUsed.has(product.id))continue;
    pickUsed.add(product.id);
    homePicks.push({
      product,
      reason:product.is_bestseller?'Best-seller sélectionné par la boutique'
        :discountRate(product)>=0.05?'Une réduction intéressante'
        :product.is_new?'Une nouveauté à découvrir'
        :product.featured?'Un coup de cœur de la boutique'
        :'Une belle découverte disponible en stock'
    });
  }

  return (
    <>
      <Shortcuts/>
      <PersonalizedPromo codes={promoCodes.map((p:any)=>({...p,target_label:promoTargetLabel(p)}))}/>
      <Hero/>

      {/* PRODUITS À DÉCOUVRIR : placés tôt pour faciliter le premier achat */}
      <HomeShelves groups={groups} olderItems={olderItems}/>
      <HomePicks items={homePicks}/>

      <main className="mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10">

        {/* OFFRES ET PRECOMMANDES */}
        <div className="mt-7 grid gap-4 md:grid-cols-2">

          {(offerCount||0)>0&&(
            <Link
              href="/offres"
              className="group relative flex min-h-[150px] items-center justify-between overflow-hidden rounded-2xl border border-[#C6A15B]/50 bg-gradient-to-br from-[#fff8fa] via-white to-[#f8e8ee] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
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
            className="group relative flex min-h-[150px] items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#14040c] via-[#351126] to-[#501b37] p-6 text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative z-10 max-w-[85%]">
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#EE6FB0]">
                SHEIN
              </span>
              <span className="mt-2 block font-serif text-2xl italic sm:text-3xl">
                Précommande SHEIN
              </span>
              <span className="mt-2 block text-xs leading-relaxed text-white/75">
                Collez votre panier, obtenez votre prix final en dirhams
              </span>
              <span className="mt-4 inline-block border-b border-[#EE6FB0] pb-1 text-[10px] uppercase tracking-[0.18em] text-white">
                Commander maintenant
              </span>
            </div>
            <span className="absolute -right-5 -bottom-8 font-serif text-8xl text-[#EE6FB0]/15 transition duration-500 group-hover:scale-110">
              ✧
            </span>
            <span className="relative z-10 text-3xl text-[#EE6FB0] transition group-hover:translate-x-1">
              →
            </span>
          </Link>

        </div>


        {/* CATEGORIES */}
        <section aria-labelledby="home-categories-title" className="mt-16 rounded-3xl bg-[#FCF8F8] px-4 py-10 sm:px-6 md:py-12">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.35em] text-rose">
              Inspiration élégante
            </p>
            <h2 id="home-categories-title" className="mt-3 font-serif text-3xl text-plum md:text-4xl">
              Achetez par catégorie
            </h2>
            <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-ink/60">
              Découvrez notre sélection beauté, mode et accessoires.
            </p>
            <div className="mx-auto mt-4 h-px w-16 bg-[#C6A15B]"/>
          </div>
          <div className="mt-9 grid grid-cols-2 justify-items-center gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 xl:gap-x-8">
            {top.map((x:any)=>(
              <Link
                key={x.id}
                href={`/categorie/${x.slug}`}
                className="group flex w-full min-w-0 flex-col items-center rounded-2xl px-2 py-2 text-center transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose focus-visible:ring-offset-2"
              >
                <span className="relative block aspect-square w-32 overflow-hidden rounded-full border-[3px] border-white bg-gradient-to-br from-[#f4e6eb] to-[#fffafc] shadow-[0_3px_14px_rgba(75,28,53,0.12)] ring-1 ring-[#C6A15B]/55 transition duration-300 group-hover:shadow-[0_7px_22px_rgba(75,28,53,0.18)] group-hover:ring-[#C6A15B] sm:w-36 lg:w-40">
                  <span className="absolute inset-0 flex items-center justify-center font-serif text-5xl text-plum/35">
                    {x.name.charAt(0)}
                  </span>
                  <img
                    src={categoryPhotoBySlug[x.slug]||x.image_url||`/categories/${x.slug}.jpg`}
                    alt={x.name}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full rounded-full object-cover transition duration-500 group-hover:scale-110"
                  />
                </span>
                <span className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 text-center font-serif text-base font-semibold leading-tight text-plum transition-colors group-hover:text-rose sm:text-lg">
                  <span className="line-clamp-2">{x.name}</span>
                  <span aria-hidden="true" className="shrink-0 text-sm text-[#C6A15B] transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

      </main>

      {/* MARQUES */}
      {brands.length>0&&(
        <section className="relative left-1/2 mt-14 w-screen -translate-x-1/2 overflow-hidden border-y border-[#f0e4e8] bg-gradient-to-b from-white to-[#FCF8F8] py-12 text-center">

          <div className="mx-auto max-w-6xl px-4">

            <p className="text-[10px] uppercase tracking-[0.35em] text-rose">
              Nos partenaires
            </p>

            <h2 className="mt-3 font-serif text-3xl text-plum md:text-4xl">
              Marques populaires
            </h2>

            <p className="mt-3 text-xs text-ink/60">
              Retrouvez vos marques préférées au même endroit.
            </p>

            <div className="mx-auto mt-4 h-px w-16 bg-[#C6A15B]"/>

            <div className="mt-8 -mx-4 flex snap-x snap-mandatory items-center gap-3 overflow-x-auto px-4 pb-3 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:justify-center md:gap-x-5 md:gap-y-4 md:overflow-visible md:px-0">

              {brands.map((x:any)=>(
                <Link
                  key={x.id}
                  href={`/categorie/tous?brand=${x.id}`}
                  aria-label={x.name}
                  className="group flex h-[76px] w-[142px] shrink-0 snap-start items-center justify-center rounded-2xl border border-[#eadde2] bg-white/80 px-4 transition duration-300 hover:-translate-y-1 hover:border-[#C6A15B]/70 hover:bg-white hover:shadow-[0_8px_22px_rgba(75,28,53,0.08)] md:w-[156px]"
                >
                  {x.logo_url?(
                    <img
                      src={x.logo_url}
                      alt={x.name}
                      loading="lazy"
                      decoding="async"
                      className="max-h-11 max-w-full object-contain mix-blend-multiply transition duration-300 group-hover:scale-[1.04]"
                    />
                  ):(
                    <span className="text-center font-serif text-[14px] uppercase leading-tight tracking-[0.13em] text-plum transition-colors group-hover:text-rose">
                      {x.name}
                    </span>
                  )}
                </Link>
              ))}

            </div>

            <Link
              href="/categorie/tous"
              className="mt-9 inline-flex items-center gap-3 rounded-full border border-plum px-7 py-3 text-[10px] uppercase tracking-[0.18em] text-plum transition hover:bg-plum hover:text-white"
            >
              Voir toutes les marques
              <span>→</span>
            </Link>

          </div>
        </section>
      )}

      {/* SUGGESTIONS */}
      <div className="mx-auto mt-10 max-w-[1500px] px-4 pb-10 sm:px-6 lg:px-10">
        <Suggestions title="Vous aimerez aussi" exclude={[]} limit={4}/>
      </div>

      <HomeTrust/>
      <HomeReviews list={homeReviews}/>

    </>
  );
}
