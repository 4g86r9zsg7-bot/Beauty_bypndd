
'use client';

import {useEffect,useMemo,useState} from 'react';
import {supabase} from '@/lib/supabase';
import {useCart} from '@/lib/cart';
import ProductCard from '@/components/ProductCard';

export default function Suggestions({
  title='Vous aimerez aussi',
  categoryId=null,
  brandId=null,
  exclude=[],
  excludeCart=false,
  inStockOnly=false,
  limit=8
}:{
  title?:string;
  categoryId?:string|null;
  brandId?:string|null;
  exclude?:string[];
  excludeCart?:boolean;
  inStockOnly?:boolean;
  limit?:number;
}) {
  const {lines=[]}=useCart();
  const [products,setProducts]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);

  const excludeKey=exclude.join(',');

  const excludedIds=useMemo(
    ()=>new Set([
      ...exclude,
      ...(excludeCart?(lines||[]).map((l:any)=>l.id):[])
    ]),
    [excludeKey,excludeCart,lines]
  );

  useEffect(()=>{
    let active=true;

    const load=async()=>{
      setLoading(true);

      let query=supabase
        .from('products')
        .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,source_name,commercial_range,brand_id,sold,created_at,category_id,brands(name)')
        .eq('active',true)
        .order('created_at',{ascending:false})
        .limit(500);

      // Sur une fiche produit, on impose la même catégorie.
      if(categoryId){
        query=query.eq('category_id',categoryId);
      }

      const {data:categoryData,error}=await query;

      if(!active)return;

      if(error||!categoryData){
        setProducts([]);
        setLoading(false);
        return;
      }

      let data=categoryData;
      const inStock=(p:any)=>(p.availability==null||['available','last'].includes(p.availability))&&Number(p.stock||0)>0;

      // Si la catégorie ne fournit pas assez de suggestions, compléter
      // avec le catalogue global sans répéter les produits déjà récupérés.
      const categoryRemaining=categoryData.filter((p:any)=>!excludedIds.has(p.id)&&(!inStockOnly||inStock(p))).length;
      if(categoryId && categoryRemaining<limit){
        const {data:otherData,error:otherError}=await supabase
          .from('products')
          .select('id,name,slug,price,old_price,images,variants,availability,stock,is_bestseller,is_new,source_name,commercial_range,brand_id,sold,created_at,category_id,brands(name)')
          .eq('active',true)
          .neq('category_id',categoryId)
          .order('created_at',{ascending:false})
          .limit(500);

        if(!active)return;

        if(!otherError && otherData){
          const existingIds=new Set(categoryData.map((p:any)=>p.id));
          data=[...categoryData,...otherData.filter((p:any)=>!existingIds.has(p.id))];
        }
      }

      const available=(p:any)=>p.availability==='preorder'||p.availability==='arrival'||inStock(p);

      const ranked=data
        .filter((p:any)=>!excludedIds.has(p.id)&&(!inStockOnly||inStock(p)))
        .map((p:any)=>{
          let score=0;
          const priority=inStock(p)&&p.brand_id?0:inStock(p)?1:p.availability==='preorder'||p.availability==='arrival'?2:3;

          if(categoryId&&p.category_id===categoryId)score+=40;
          if(brandId&&p.brand_id===brandId)score+=50;
          if(p.is_bestseller)score+=25;
          if(p.is_new)score+=15;
          if(available(p))score+=30;
          if(p.old_price&&Number(p.old_price)>Number(p.price))score+=10;

          score+=Math.min(Number(p.sold)||0,20);

          return {product:p,score,priority};
        })
        .sort((a:any,b:any)=>a.priority-b.priority||b.score-a.score);

      setProducts(ranked.slice(0,limit).map((x:any)=>x.product));
      setLoading(false);
    };

    load();

    return ()=>{active=false};
  },[categoryId,brandId,excludedIds,inStockOnly,limit]);

  if(loading&&!products.length)return null;
  if(!products.length)return null;

  return (
    <section className="mt-8 md:mt-12">
      <div className="mb-5 text-center">
        <h2 className="font-serif text-3xl text-plum">{title}</h2>
        <div className="mx-auto mt-3 h-px w-16 bg-rose"/>
        <p className="mt-2 text-xs tracking-wide text-ink/50">
          Une sélection choisie pour vous
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
        {products.map((p:any)=>(
          <ProductCard key={p.id} p={p}/>
        ))}
      </div>
    </section>
  );
}
