export type CatalogProduct={availability?:string|null;stock?:number|null;brand_id?:string|null;category_id?:string|null;is_bestseller?:boolean;is_new?:boolean;sold?:number|null;old_price?:number|null;price?:number|null};
export function isBuyable(p:CatalogProduct){return (p.availability==null||p.availability==='available'||p.availability==='last')&&Number(p.stock||0)>0;}
export function isReservable(p:CatalogProduct){return p.availability==='preorder'||p.availability==='arrival';}
export function stockRank(p:CatalogProduct){return isBuyable(p)?0:isReservable(p)?1:2;}
export function suggestionScore(p:CatalogProduct,categoryId?:string|null,brandId?:string|null){
  let score=0;
  if(categoryId&&p.category_id===categoryId)score+=40;
  if(brandId&&p.brand_id===brandId)score+=50;
  if(p.is_bestseller)score+=25;
  if(p.is_new)score+=15;
  if(isBuyable(p)||isReservable(p))score+=30;
  if(p.old_price&&Number(p.old_price)>Number(p.price||0))score+=10;
  return score+Math.min(Number(p.sold)||0,20);
}
export function rankSuggestions<T extends CatalogProduct>(products:T[],categoryId?:string|null,brandId?:string|null){
  return [...products].sort((a,b)=>stockRank(a)-stockRank(b)||suggestionScore(b,categoryId,brandId)-suggestionScore(a,categoryId,brandId));
}
