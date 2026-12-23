import Link from 'next/link';

const links=[
  {label:'Maquillage',href:'/categorie/maquillage'},
  {label:'Parfums',href:'/categorie/parfums-brumes'},
  {label:'Visage',href:'/categorie/soins-visage'},
  {label:'Corps & bain',href:'/categorie/soins-corps'},
  {label:'Cheveux',href:'/categorie/cheveux'},
  {label:'Mode',href:'/categorie/mode'},
  {label:'Korean Beauty',href:'/categorie/tous?q=Korean%20Beauty'},
  {label:'Compléments',href:'/categorie/compl-ments'},
  {label:'Coffrets',href:'/categorie/coffrets-et-packs'},
  {label:'Marques',href:'/#marques'}
];

export default function MobileShopNav(){
  return <nav aria-label="Catégories de la boutique" className="lg:hidden -mx-4 border-t border-[#E8DCCB] bg-[#FBF7F1]">
    <div className="flex items-center gap-5 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {links.map(item=><Link key={item.label} href={item.href}
        className="shrink-0 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.07em] text-[#51283A] transition-colors hover:text-[#A77B3C]">
        {item.label}
      </Link>)}
    </div>
  </nav>;
}
