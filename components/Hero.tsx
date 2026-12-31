import Link from 'next/link';
import SearchBox from '@/components/SearchBox';
import ProductImage from '@/components/ProductImage';
import {eur} from '@/lib/supabase';
import {WHATSAPP_MOROCCO,waLink,FREE_SHIPPING_THRESHOLD} from '@/lib/shop';

// Hero A (validé par Anas le 31/12/2026) : en 3 secondes, la visiteuse sait
// ce qui est vendu, d'où ça part et comment elle paie. Les 3 produits sont
// de vrais best-sellers en stock passés par la page d'accueil, avec leur
// prix réel ; aucun prix ni produit n'est codé en dur ici.
function displayPrice(p:any){
  const variants=Array.isArray(p?.variants)?p.variants:[];
  const prices=variants.map((v:any)=>Number(v?.price??p.price)).filter((n:number)=>Number.isFinite(n)&&n>0);
  return prices.length?Math.min(...prices):Number(p?.price)||0;
}

export default function Hero({items=[]}:{items?:any[]}){
  const products=(items||[]).filter((p:any)=>p?.slug&&p?.images?.[0]).slice(0,3);
  const whatsapp=waLink(
    WHATSAPP_MOROCCO.number,
    'Bonjour BeautyByPND, je veux commander un produit vu sur le site.'
  );

  return (
    <section
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-[#14040c] text-white"
      aria-label="BeautyByPND, boutique beauté au Maroc"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{background:'radial-gradient(60% 70% at 82% 30%,rgba(198,161,91,.24),transparent 62%),linear-gradient(118deg,#14040c 0%,#3B0F27 48%,#2a0a1b 100%)'}}
      />
      <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-1 bg-gradient-to-b from-[#C6A15B]/0 via-[#C6A15B]/70 to-[#C6A15B]/0 md:block"/>

      <div className="relative mx-auto grid w-full max-w-[1500px] items-center gap-8 px-5 pb-8 pt-8 sm:px-6 sm:pt-10 md:pb-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-10 lg:pt-14">
        <div className="min-w-0">
          <span className="inline-flex max-w-full items-center rounded-full border border-[#C6A15B]/45 bg-white/[0.08] px-4 py-2 text-[9px] uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm sm:text-[10px] sm:tracking-[0.24em]">
            Beauty by PND · De Fès, partout au Maroc
          </span>

          <h1 className="mt-5 max-w-2xl break-words font-serif text-[2.45rem] leading-[1.04] sm:text-5xl md:text-6xl lg:text-7xl">
            Tes marques beauté préférées, livrées chez toi
          </h1>

          <div className="mt-4 h-px w-24 bg-gradient-to-r from-[#C6A15B] to-transparent sm:w-36"/>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
            Maquillage, soins et parfums authentiques, sélectionnés pour toi et expédiés depuis Fès.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 sm:mt-7">
            <Link
              href="/categorie/nouveautes"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#C6A15B] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2a0a1b] shadow-[0_0_26px_rgba(198,161,91,.25)] transition hover:brightness-110 active:scale-95 sm:px-7"
            >
              Découvrir les nouveautés →
            </Link>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/45 bg-[#14040c]/30 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:border-[#C6A15B] hover:bg-white/10 active:scale-95 sm:px-7"
            >
              Commander sur WhatsApp
            </a>
          </div>

          <ul className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium text-white/80 sm:text-xs" aria-label="Livraison et paiement">
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="text-[#C6A15B]">✓</span>Paiement à la livraison</li>
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="text-[#C6A15B]">✓</span>Livraison 24–48 h</li>
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="text-[#C6A15B]">✓</span>Offerte dès {FREE_SHIPPING_THRESHOLD} DH</li>
          </ul>
        </div>

        {products.length>0&&(
          <div className="min-w-0">
            <p className="mb-3 text-[10px] uppercase tracking-[0.28em] text-[#F3C5D8]">Nos best-sellers du moment</p>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {products.map((p:any)=>(
                <Link
                  key={p.id||p.slug}
                  href={`/produit/${p.slug}`}
                  aria-label={`Voir la fiche produit ${p.name}`}
                  className="group min-w-0 overflow-hidden rounded-2xl bg-[#FBF2F6] text-plum shadow-[0_14px_34px_rgba(0,0,0,.28)] ring-1 ring-white/20 transition duration-300 hover:-translate-y-1"
                >
                  <span className="relative block aspect-square overflow-hidden bg-[#FBF2F6]">
                    <ProductImage
                      src={p.images[0]}
                      alt={p.name}
                      className="absolute inset-0 h-full w-full object-contain p-3 mix-blend-multiply sm:p-5"
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-plum px-2.5 py-1 text-[11px] font-bold text-white shadow-sm sm:text-xs">
                      {eur(displayPrice(p))}
                    </span>
                  </span>
                  <span className="block px-3 pb-3 pt-2.5">
                    <span className="block truncate text-[8px] font-semibold uppercase tracking-[0.12em] text-plum/70 sm:text-[9px]">
                      {p.brands?.name||p.source_name||'BeautyByPND'}
                    </span>
                    <span className="mt-1 line-clamp-2 min-h-[2.5em] font-serif text-[12px] leading-snug text-ink sm:text-sm">
                      {p.name}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="relative mx-auto w-full max-w-2xl px-4 pb-5 pt-1 sm:px-5 md:pb-6">
        <SearchBox/>
      </div>
    </section>
  );
}
