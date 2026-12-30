import {notFound} from 'next/navigation';
import Link from 'next/link';
import type {Metadata} from 'next';
import {supabase} from '@/lib/supabase';
import ProductBuy from '@/components/ProductBuy';
import ProductOfferUpsell from '@/components/ProductOfferUpsell';
import Suggestions from '@/components/Suggestions';
import TrustBlock from '@/components/TrustBlock';
import Reviews from '@/components/Reviews';
import RecentlyViewed from '@/components/RecentlyViewed';
import {PRODUCT_CONTENT_OVERRIDES} from '@/lib/productContentOverrides';

export const dynamic='force-dynamic';

const SITE='https://beautybypnd.com';

function getBrand(value:any){
  return Array.isArray(value)?value[0]?.name:value?.name;
}

function cleanText(value:any){
  return String(value||'').replace(/\s+/g,' ').trim();
}

function getImages(value:any):string[]{
  if(Array.isArray(value))return value.filter((x:any)=>typeof x==='string'&&x.trim());
  if(typeof value==='string'&&value.trim())return [value];
  return [];
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params;
  const {data}=await supabase
    .from('products')
    .select('name,description,images,price,brands(name)')
    .eq('slug',slug)
    .eq('active',true)
    .single();

  if(!data){
    return {
      title:'Produit',
      robots:{index:false,follow:true}
    };
  }

  const d:any=data;
  const brand=getBrand(d.brands);
  const name=cleanText(d.name);
  const clean=cleanText(PRODUCT_CONTENT_OVERRIDES[slug]||d.description);

  const title=`${name}${brand&&!name.toLowerCase().includes(String(brand).toLowerCase())?` – ${brand}`:''}`;
  const socialTitle=`${title} | BeautyByPND`;

  const fallback=`Découvrez ${name}${brand?` de ${brand}`:''} chez BeautyByPND. Beauté, maquillage et soins au Maroc, livraison à domicile et paiement à la livraison.`;

  const description=(clean||fallback).slice(0,155);
  const images=getImages(d.images);
  const canonical=`/produit/${slug}`;

  return {
    title,
    description,
    keywords:[
      name,
      brand,
      'cosmétiques Maroc',
      'maquillage Maroc',
      'produits beauté',
      'BeautyByPND'
    ].filter(Boolean),
    alternates:{
      canonical
    },
    robots:{
      index:true,
      follow:true,
      googleBot:{
        index:true,
        follow:true,
        'max-image-preview':'large',
        'max-snippet':-1,
        'max-video-preview':-1
      }
    },
    openGraph:{
      title:socialTitle,
      description,
      url:canonical,
      siteName:'BeautyByPND',
      locale:'fr_MA',
      type:'website',
      images:images.length?images.map((url:string)=>({
        url,
        alt:name
      })):undefined
    },
    twitter:{
      card:images.length?'summary_large_image':'summary',
      title:socialTitle,
      description,
      images:images.length?images:undefined
    }
  };
}

export default async function P({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const {data:p}=await supabase
    .from('products')
    .select('*,brands(name)')
    .eq('slug',slug)
    .eq('active',true)
    .single();

  if(!p)notFound();

  const [{data:allCategories},{data:deliverySetting}]=await Promise.all([
    supabase.from('categories').select('id,name,slug,parent_id'),
    supabase.from('settings').select('value').eq('key','delivery').single()
  ]);

  const categoryMap=new Map((allCategories||[]).map((category:any)=>[category.id,category]));
  const categoryTrail:any[]=[];
  let currentCategory:any=p.category_id?categoryMap.get(p.category_id):null;
  let depth=0;

  while(currentCategory&&depth<6){
    categoryTrail.unshift(currentCategory);
    currentCategory=currentCategory.parent_id
      ?categoryMap.get(currentCategory.parent_id)
      :null;
    depth++;
  }

  const now=new Date().toISOString();

  const {data:offersData}=await supabase
    .from('offers')
    .select('id,title,kind,pack_price,stock,sold,buy_qty,offer_items(id,variant,qty,products(id,name,price,stock,variants,availability,active,images))')
    .eq('active',true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .order('position',{nullsFirst:false})
    .order('created_at',{ascending:false});

  const activeOffers=offersData||[];

  const {data:rv}=await supabase
    .from('reviews')
    .select('rating,comment,customer_name,created_at,order_id')
    .eq('product_id',p.id)
    .eq('published',true)
    .order('created_at',{ascending:false});

  // Each review is linked to a real order through the reviews.order_id foreign key.
  const rl=(rv||[]).map((review:any)=>({...review,verified:Boolean(review.order_id)}));
  const schemaReviews=rl.filter((review:any)=>{
    const rating=Number(review.rating);
    return Number.isFinite(rating)&&rating>=1&&rating<=5;
  });
  const avg=rl.length
    ?rl.reduce((s:number,x:any)=>s+Number(x.rating||0),0)/rl.length
    :0;

  const brand=getBrand(p.brands);
  const images=getImages(p.images);
  const productUrl=`${SITE}/produit/${p.slug}`;
  const deliveryConfig:any=deliverySetting?.value||{};
  const deliveryZones=Array.isArray(deliveryConfig.zones)?deliveryConfig.zones:[];
  const schemaShippingDetails=deliveryZones
    .filter((zone:any)=>zone&&typeof zone.city==='string'&&Number.isFinite(Number(zone.fee))&&Number(zone.fee)>=0)
    .map((zone:any)=>({
      '@type':'OfferShippingDetails',
      shippingRate:{
        '@type':'MonetaryAmount',
        value:Number(zone.fee),
        currency:'MAD'
      },
      shippingDestination:{
        '@type':'DefinedRegion',
        addressCountry:'MA',
        ...(zone.city!=='*'?{addressRegion:cleanText(zone.city)}:{})
      },
      deliveryTime:{
        '@type':'ShippingDeliveryTime',
        transitTime:{
          '@type':'QuantitativeValue',
          minValue:1,
          maxValue:2,
          unitCode:'DAY'
        }
      }
    }));
  const schemaDescription=cleanText(PRODUCT_CONTENT_OVERRIDES[p.slug]||p.description)||`Découvrez ${cleanText(p.name)}${brand?` de ${brand}`:''} chez BeautyByPND. Commandez en ligne au Maroc avec paiement à la livraison.`;

  const schemaVariants=Array.isArray(p.variants)
    ?p.variants.filter((v:any)=>v&&typeof v==='object')
    :[];

  const parentIsPreorder=p.availability==='preorder'||p.availability==='arrival';

  const getSchemaAvailability=(variant:any)=>{
    const status=String(variant?.status||'').toLowerCase();
    const stock=variant?.stock==null?null:Number(variant.stock);

    if(status==='soldout'||status==='out_of_stock'){
      return 'https://schema.org/OutOfStock';
    }
    if(status==='preorder'||status==='arrival'){
      return 'https://schema.org/PreOrder';
    }
    if(stock!==null&&Number.isFinite(stock)){
      if(stock>0)return 'https://schema.org/InStock';
      return parentIsPreorder
        ?'https://schema.org/PreOrder'
        :'https://schema.org/OutOfStock';
    }
    if(parentIsPreorder)return 'https://schema.org/PreOrder';
    if(p.availability==='soldout'||Number(p.stock)<=0){
      return 'https://schema.org/OutOfStock';
    }
    return 'https://schema.org/InStock';
  };

  const schemaVariantOffers=schemaVariants.map((variant:any)=>({
    '@type':'Offer',
    priceCurrency:'MAD',
    price:Number(variant.price??p.price),
    availability:getSchemaAvailability(variant),
    url:productUrl,
    shippingDetails:schemaShippingDetails.length?schemaShippingDetails:undefined,
    name:cleanText(variant.name)||undefined
  })).filter((offer:any)=>Number.isFinite(offer.price)&&offer.price>0);

  const parentAvailability=
    p.availability==='soldout'||(Number(p.stock)<=0&&!parentIsPreorder)
      ?'https://schema.org/OutOfStock'
      :parentIsPreorder
        ?'https://schema.org/PreOrder'
        :'https://schema.org/InStock';

  const ld:any={
    '@context':'https://schema.org',
    '@type':'Product',
    name:cleanText(p.name),
    description:schemaDescription,
    image:images.length?images:undefined,
    brand:brand?{
      '@type':'Brand',
      name:brand
    }:undefined,
    offers:schemaVariantOffers.length
      ?schemaVariantOffers
      :{
        '@type':'Offer',
        priceCurrency:'MAD',
        price:Number(p.price),
        availability:parentAvailability,
        url:productUrl,
        shippingDetails:schemaShippingDetails.length?schemaShippingDetails:undefined
      }
  };

  if(schemaReviews.length){
    const schemaRatings=schemaReviews.map((review:any)=>Number(review.rating));
    const schemaAverage=schemaRatings.reduce((sum:number,rating:number)=>sum+rating,0)/schemaRatings.length;

    ld.aggregateRating={
      '@type':'AggregateRating',
      ratingValue:Number(schemaAverage.toFixed(1)),
      reviewCount:schemaReviews.length,
      bestRating:5,
      worstRating:1
    };

    ld.review=schemaReviews.map((review:any)=>({
      '@type':'Review',
      author:{
        '@type':'Person',
        name:cleanText(review.customer_name)||'Cliente BeautyByPND'
      },
      datePublished:review.created_at||undefined,
      reviewBody:cleanText(review.comment)||undefined,
      reviewRating:{
        '@type':'Rating',
        ratingValue:Number(review.rating),
        bestRating:5,
        worstRating:1
      }
    }));
  }

  const breadcrumbLd={
    '@context':'https://schema.org',
    '@type':'BreadcrumbList',
    itemListElement:[
      {'@type':'ListItem',position:1,name:'Accueil',item:'https://beautybypnd.com'},
      ...categoryTrail.map((category:any,index:number)=>({'@type':'ListItem',position:index+2,name:category.name,item:`https://beautybypnd.com/categorie/${category.slug}`})),
      {'@type':'ListItem',position:categoryTrail.length+2,name:p.name,item:productUrl}
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbLd).replace(/</g,'\\u003c')}}/>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:JSON.stringify(ld).replace(/</g,'\\u003c')
        }}
      />

      <nav aria-label="Fil d’Ariane" className="mx-auto w-full max-w-[1500px] px-4 pt-4 text-xs text-ink/60 sm:px-6 lg:px-10">
        <Link href="/" className="transition hover:text-plum">Accueil</Link>
        {categoryTrail.map((category:any)=>(
          <span key={category.id}>
            <span aria-hidden="true" className="mx-2">/</span>
            <Link href={`/categorie/${category.slug}`} className="transition hover:text-plum">
              {category.name}
            </Link>
          </span>
        ))}
        <span aria-hidden="true" className="mx-2">/</span>
        <span className="font-medium text-plum" aria-current="page">{p.name}</span>
      </nav>

      <ProductBuy p={{...p,rating_avg:avg,rating_count:rl.length}}/>

      <ProductOfferUpsell
        productId={String(p.id)}
        offers={activeOffers}
      />

      <TrustBlock p={p} deliveryInfo={deliverySetting?.value||{}}/>
      <Reviews list={rl} avg={avg}/>

      <Suggestions
        title={(p.availability==='soldout'||(!['preorder','arrival'].includes(p.availability)&&Number(p.stock||0)<=0))?"Alternatives disponibles":"Produits similaires"}
        categoryId={p.category_id}
        brandId={p.brand_id}
        exclude={[p.id]}
        inStockOnly
        limit={4}
      />

      <RecentlyViewed product={p}/>
      <div aria-hidden="true" className="h-28 md:hidden"/>
    </>
  );
}
