import Link from 'next/link';

const links=[
  {label:'Maquillage',href:'/categorie/maquillage'},
  {label:'Parfums et brumes',href:'/categorie/parfums-brumes'},
  {label:'Soins visage',href:'/categorie/soins-visage'},
  {label:'Corps et bain',href:'/categorie/soins-corps'},
  {label:'Cheveux',href:'/categorie/cheveux'},
  {label:'Mode et vêtements',href:'/categorie/mode'},
  {label:'Korean Beauty',href:'/categorie/tous?q=Korean%20Beauty'},
  {label:'Compléments',href:'/categorie/compl-ments'},
  {label:'Coffrets et packs',href:'/categorie/coffrets-et-packs'},
  {label:'Marques',href:'/#marques'}
];

export default function DesktopShopNav(){
  return <nav aria-label="Navigation principale" className="w-full border-y border-[#E8DCCB] bg-[#FBF7F1]">
    <div className="mx-auto flex max-w-[1500px] items-center justify-start gap-6 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:justify-between lg:gap-3 lg:px-5 lg:py-0 2xl:px-8">
      {links.map(item=><Link key={item.label} href={item.href}
        className="group relative shrink-0 whitespace-nowrap py-1 text-[9px] font-semibold tracking-[0.025em] text-[#51283A] transition-colors duration-200 hover:text-[#A77B3C] lg:py-3.5 lg:text-[9px] lg:tracking-[0.035em] xl:text-[10px] 2xl:text-[11px]">
        {item.label}
        <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#C6A15B] transition-transform duration-200 group-hover:scale-x-100 lg:bottom-2"/>
      </Link>)}
    </div>
  </nav>;
}
