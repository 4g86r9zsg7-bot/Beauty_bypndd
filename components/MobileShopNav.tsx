import Link from 'next/link';

const links=[
  {label:'Maquillage',href:'/categorie/maquillage'},
  {label:'Parfums',href:'/categorie/parfums-brumes'},
  {label:'Visage',href:'/categorie/soins-visage'},
  {label:'Corps & bain',href:'/categorie/soins-corps'},
  {label:'Cheveux',href:'/categorie/cheveux'},
  {label:'Coffrets',href:'/categorie/coffrets-et-packs'},
  {label:'Marques',href:'/#marques'}
];

export default function MobileShopNav(){
  return <nav aria-label="Catégories de la boutique" className="lg:hidden -mx-4 bg-[#2A0E1E]">
    <div className="flex items-center gap-6 overflow-x-auto px-4 py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {links.map(item=><Link key={item.label} href={item.href}
        className="shrink-0 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F3EBDD] transition-colors hover:text-[#C6A15B]">
        {item.label}
      </Link>)}
    </div>
  </nav>;
}
