'use client';

import ProductCard from '@/components/ProductCard';

type Pick={product:any;reason:string};

export default function HomePicks({items}:{items:Pick[]}){
  if(!items.length)return null;
  return (
    <section aria-labelledby="home-picks-title" className="relative left-1/2 mt-8 w-screen -translate-x-1/2 border-y border-[#e9dfd4] bg-[#f7f2ec] py-9 sm:mt-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-[#8a6b45]">La sélection BeautyByPND</p>
            <h2 id="home-picks-title" className="mt-2 font-serif text-3xl leading-tight text-[#351528] sm:text-4xl">Nos pépites du moment</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#65585b]">Quatre belles découvertes choisies dans notre sélection.</p>
          </div>
          <span aria-hidden="true" className="hidden h-px w-20 bg-[#b18a4a] sm:block"/>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:mt-8 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4">
          {items.map(({product,reason})=>(
            <article key={product.id} className="min-w-0">
              <p className="mb-2 min-h-8 border-l border-[#b18a4a] pl-2.5 text-[10px] leading-snug text-[#65585b] sm:text-[11px]">{reason}</p>
              <ProductCard p={product}/>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
