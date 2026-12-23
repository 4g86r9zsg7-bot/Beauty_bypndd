

import Link from 'next/link';
import {supabase,eur} from '@/lib/supabase';
import Shortcuts from '@/components/Shortcuts';
import Hero from '@/components/Hero';
import HomeShelves from '@/components/HomeShelves';
import Suggestions from '@/components/Suggestions';
import PersonalizedPromo from '@/components/PersonalizedPromo';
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
      tone:'coeur',
      title:'Coups de cœur',
      href:'/categorie/coups-de-coeur',
      f:q=>q.eq('featured',true)
    },
    {
      tone:'immediat',
      title:'Disponibles immédiatement',
      href:'/categorie/tous',
      f:q=>q.in('availability',['available','last']).gt('stock',0)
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

  const stockPriority=(p:any)=>{
    const available=['available','last'].includes(p.availability)&&Number(p.stock||0)>0;
    return available?0:p.availability==='preorder'||p.availability==='arrival'?1:2;
  };

  const groups=defs.map((d,i)=>({
    tone:d.tone,
    title:d.title,
    href:d.href,
    items:(((fetched[i] as any).data)||[])
      .filter((p:any)=>p.availability!=='soldout')
      .sort((a:any,b:any)=>stockPriority(a)-stockPriority(b))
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
      <div className="home-bleed">
      <Shortcuts/>
      <PersonalizedPromo codes={promoCodes.map((p:any)=>({...p,target_label:promoTargetLabel(p)}))}/>
      <nav aria-label="Catégories" className="-mx-4 mt-0 overflow-hidden bg-gradient-to-r from-[#321022] via-[#4a2037] to-[#321022] shadow-sm">
        <div className="mx-auto flex h-11 max-w-[1500px] items-center gap-6 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-8 sm:px-6 lg:justify-center lg:px-10">
          {top.map((x:any)=>(<Link key={x.id} href={`/categorie/${x.slug}`} className="group relative shrink-0 whitespace-nowrap py-1 text-[10px] font-medium tracking-[0.08em] text-[#fffaf5] transition-colors duration-200 hover:text-[#e5c27c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c27c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3b1028] sm:text-[11px]">
            {x.name}
            <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-[#c6a15b] transition-transform duration-200 group-hover:scale-x-100"/>
          </Link>))}
        </div>
      </nav>
      <Hero/>

      {/* PRODUITS À DÉCOUVRIR : placés tôt pour faciliter le premier achat */}
      <HomeShelves groups={groups} olderItems={olderItems} picks={homePicks}/>
      <HomeReviews list={homeReviews}/>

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

      </main>

      {/* MARQUES : bandeau compact, défilement horizontal */}
      {brands.length>0&&(
        <section id="marques" className="relative left-1/2 mt-7 w-screen -translate-x-1/2 overflow-hidden border-y border-[#f0e4e8] bg-gradient-to-r from-white via-[#FCF8F8] to-white py-4 sm:py-5">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-rose">Nos partenaires</p>
                <h2 className="mt-1 font-serif text-xl text-plum sm:text-2xl">Marques populaires</h2>
              </div>
              <Link href="/categorie/tous" className="shrink-0 text-[9px] uppercase tracking-[0.12em] text-plum underline underline-offset-4">
                Toutes les marques
              </Link>
            </div>
            <div className="-mx-4 mt-3 overflow-hidden" aria-label="Défilement des marques">
              <div className="brands-ticker-track flex w-max items-center gap-2 px-4">
                {[...brands,...brands].map((x:any,i:number)=>(
                  <Link key={x.id+'-'+i} href={`/categorie/tous?brand=${x.id}`} aria-label={x.name}
                    tabIndex={i>=brands.length?-1:0}
                    aria-hidden={i>=brands.length}
                    className="flex h-11 w-28 shrink-0 items-center justify-center rounded-xl border border-[#eadde2] bg-white px-3 text-center transition hover:border-[#C6A15B]/70 hover:shadow-sm">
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

      {/* SUGGESTIONS */}
      <div className="mx-auto mt-10 max-w-[1500px] px-4 pb-10 sm:px-6 lg:px-10">
        <Suggestions title="Vous aimerez aussi" exclude={[]} limit={4}/>
      </div>

      <HomeTrust/>
      </div>

    </>
  );
}
