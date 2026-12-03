'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type Category = {
  id: string | number;
  slug: string;
  name: string;
  image_url?: string | null;
};

export default function CategoryCarousel({ categories }: { categories: Category[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const update = () => {
      setCanGoBack(track.scrollLeft > 4);
      setCanGoForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
    };

    update();
    track.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => {
      track.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [categories.length]);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(track.clientWidth * 0.72, 220), behavior: 'smooth' });
  };

  return (
    <div className="relative mt-6 sm:mt-8">
      <button
        type="button"
        onClick={() => move(-1)}
        disabled={!canGoBack}
        aria-label="Voir les catégories précédentes"
        className="absolute left-3 top-[41px] z-10 flex h-10 w-7 items-center justify-center bg-transparent text-[#70420F] transition hover:text-plum disabled:pointer-events-none disabled:opacity-90 sm:left-3 sm:top-[53px] sm:h-10 sm:w-7"
      >
        <svg aria-hidden="true" viewBox="0 0 16 24" className="h-9 w-6" fill="none"><path d="M11 3L4 12L11 21" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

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

      <button
        type="button"
        onClick={() => move(1)}
        disabled={!canGoForward}
        aria-label="Voir les catégories suivantes"
        className="absolute right-3 top-[41px] z-10 flex h-10 w-7 items-center justify-center bg-transparent text-[#70420F] transition hover:text-plum disabled:pointer-events-none disabled:opacity-90 sm:right-3 sm:top-[53px] sm:h-10 sm:w-7"
      >
        <svg aria-hidden="true" viewBox="0 0 16 24" className="h-9 w-6" fill="none"><path d="M5 3L12 12L5 21" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      <p className="mt-1 text-center text-[10px] tracking-wide text-[#98783b] sm:hidden">
        Faites défiler pour découvrir toutes les catégories
      </p>
    </div>
  );
}
