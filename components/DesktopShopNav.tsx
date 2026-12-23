import Link from 'next/link';

const links=[
  {label:'Noël',href:'/offres',special:true},
  {label:'Maquillage',href:'/categorie/maquillage'},
  {label:'Parfum',href:'/categorie/parfums-brumes'},
  {label:'Soin Visage',href:'/categorie/soins-visage'},
  {label:'Corps & Bain',href:'/categorie/soins-corps'},
  {label:'Cheveux',href:'/categorie/cheveux'},
  {label:'Korean Beauty',href:'/categorie/tous?q=Korean%20Beauty'},
  {label:'Nouveautés & Tendances',href:'/categorie/nouveautes'},
  {label:'Marques',href:'/#marques'},
  {label:'Sephora Collection',href:'/categorie/tous?q=Sephora%20Collection'},
  {label:'Bons plans & Cadeaux',href:'/categorie/promotions'}
];

export default function DesktopShopNav(){
  return <nav aria-label="Navigation principale" className="hidden border-y border-[#E8DCCB] bg-[#FBF7F1] lg:block">
    <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden 2xl:px-8">
      {links.map((item,i)=><Link key={item.label} href={item.href}
        className={`group relative shrink-0 whitespace-nowrap py-3.5 text-[9px] font-semibold tracking-[0.045em] transition-colors duration-200 hover:text-[#A77B3C] xl:text-[10px] 2xl:text-[11px] ${item.special?'text-[#9B6A2F]':'text-[#51283A]'}`}>
        {item.label}
        <span className="absolute inset-x-0 bottom-2 h-px origin-left scale-x-0 bg-[#C6A15B] transition-transform duration-200 group-hover:scale-x-100"/>
        {i===0&&<span className="absolute inset-x-0 bottom-2 h-px bg-[#C6A15B]"/>}
      </Link>)}
    </div>
  </nav>;
}
