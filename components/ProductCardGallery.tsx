import ProductImage from '@/components/ProductImage';

// Carte produit : une seule photo, le tap ouvre directement la fiche.
// L'ancien carrousel tactile pouvait afficher une diapositive vide au toucher.
export default function ProductCardGallery({
  images,
  name,
  imageClass,
  sold=false,
}:{images:string[];name:string;imageClass:string;sold?:boolean}){
  const photo=(Array.isArray(images)?images:[]).find((x):x is string=>typeof x==='string'&&x.trim().length>0);
  if(!photo){
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FBF7F1] via-[#F4EBDD] to-white px-4 text-center">
        <span className="font-serif text-5xl text-[#C6A15B]">B</span>
        <span className="text-[10px] uppercase tracking-[0.25em] text-plum/60">BeautyByPND</span>
      </div>
    );
  }
  return (
    <div className="absolute inset-0">
      <ProductImage src={photo} alt={name} className={`absolute inset-0 h-full w-full ${imageClass} ${sold?'opacity-60':''}`}/>
    </div>
  );
}
