'use client';

import { useRef } from 'react';
import Link from 'next/link';

type Category = {
  id: string | number;
  slug: string;
  name: string;
  image_url?: string | null;
};

export default function CategoryCarousel({ categories }: { categories: Category[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative mt-6 sm:mt-8">
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-12 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center sm:gap-7"
      >
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categorie/${category.slug}`}
            aria-label={`Découvrir ${category.name}`}
            title={category.name}
            className="group flex w-[88px] shrink-0 snap-start flex-col items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-4 sm:w-[112px]"
          >
            <span className="relative block aspect-square w-[82px] overflow-hidden rounded-full border border-[#E7D4DC] bg-[#FCF6F8] p-1 shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:border-[#C6A15B] group-hover:shadow-md sm:w-[106px]">
              <span className="absolute inset-1 flex items-center justify-center rounded-full bg-[#F4E6EB] font-serif text-3xl text-plum/40">
                {category.name.charAt(0)}
              </span>
              <img
                src={category.image_url || `/categories/${category.slug}.jpg`}
                alt={category.name}
                loading="lazy"
                decoding="async"
                className="absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)] rounded-full object-cover transition duration-500 group-hover:scale-105"
              />
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-1 text-center text-[10px] tracking-wide text-[#98783b] sm:hidden">
        Faites défiler pour découvrir toutes les catégories
      </p>
    </div>
  );
}
