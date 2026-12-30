import Link from 'next/link';

const links=[
  {label:'Maquillage',href:'/categorie/maquillage'},
  {label:'Parfums',href:'/categorie/parfums-brumes'},
  {label:'Visage',href:'/categorie/soins-visage'},
  {label:'Corps & bain',href:'/categorie/soins-corps'},
  {label:'Cheveux',href:'/categorie/cheveux'},
  {label:'Mode',href:'/categorie/mode'},
  {label:'Korean Beauty',href:'/categorie/korean-beauty'},
  {label:'Compléments',href:'/categorie/compl-ments'},
  {label:'Coffrets',href:'/categorie/coffrets-et-packs'},
  {label:'Marques',href:'/#marques'}
];

export default function DesktopShopNav(){
  return <nav aria-label="Navigation principale" className="hidden border-y border-[#E8DCCB] bg-[#FBF7F1] lg:block">
    <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden 2xl:px-8">
      {links.map(item=><Link key={item.label} href={item.href}
        className="group relative shrink-0 whitespace-nowrap py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#51283A] transition-colors duration-200 hover:text-[#A77B3C] 2xl:text-[11px]">
        {item.label}
        <span className="absolute inset-x-0 bottom-2.5 h-px origin-left scale-x-0 bg-[#C6A15B] transition-transform duration-200 group-hover:scale-x-100"/>
      </Link>)}
    </div>
  </nav>;
}
