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
  return <nav aria-label="Navigation principale" className="hidden border-t border-white/10 bg-[#14040c] lg:block">
    <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-5 overflow-x-auto px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {links.map((item,i)=><Link key={item.label} href={item.href}
        className={`relative shrink-0 whitespace-nowrap py-3 text-[10px] font-medium tracking-[0.09em] transition-colors hover:text-[#E5C27C] xl:text-[11px] ${item.special?'text-[#E5C27C]':'text-white/90'}`}>
        {item.label}
        {i===0&&<span className="absolute inset-x-0 bottom-0 h-px bg-[#C6A15B]"/>}
      </Link>)}
    </div>
  </nav>;
}
