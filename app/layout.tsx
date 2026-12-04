
import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import Link from 'next/link';
import {CartProvider} from '@/lib/cart';
import {WA} from '@/lib/supabase';
import CartLink from '@/components/CartLink';
import BellLink from '@/components/BellLink';
import SideMenu from '@/components/SideMenu';
import Shortcuts from '@/components/Shortcuts';
import HeaderSearch from '@/components/HeaderSearch';
import BackToTop from '@/components/BackToTop';
import {ClientProvider} from '@/components/ClientProvider';
import {WhatsAppIcon,InstagramIcon} from '@/components/SocialIcons';
import {IG} from '@/lib/shop';
import GoogleAnalytics from '@/components/GoogleAnalytics';

export const metadata:Metadata={
  metadataBase:new URL('https://beautybypnd.com'),
  title:{
    default:'BeautyByPND | Beauté, Maquillage, Parfums et Soins',
    template:'%s | BeautyByPND'
  },
  description:'Découvrez BeautyByPND, votre boutique beauté au Maroc : maquillage, parfums, soins du visage et du corps, brumes parfumées et grandes marques. Livraison partout au Maroc et paiement à la livraison.',
  applicationName:'BeautyByPND',
  verification:{
    google:'VvULh4JxJ0Kn_J4o-AlyXTQxHC5MYaGg1SEW4u0EmXc'
  },
  keywords:[
    'BeautyByPND',
    'boutique beauté',
    'maquillage',
    'parfums',
    'brumes parfumées',
    'soins visage',
    'soins corps',
    'cosmétiques',
    'Huda Beauty',
    'Sephora',
    'Rituals',
    'The Ordinary',
    'MAC',
    'NYX'
  ],
  openGraph:{
    title:'BeautyByPND | L’élégance au féminin',
    description:'Maquillage, soins, parfums et produits de beauté de grandes marques. Découvrez les nouveautés et offres exclusives BeautyByPND.',
    siteName:'BeautyByPND',
    locale:'fr_MA',
    type:'website'
  },
  twitter:{
    card:'summary_large_image',
    title:'BeautyByPND | L’élégance au féminin',
    description:'Maquillage, soins, parfums et produits de beauté. Découvrez BeautyByPND.'
  },
  robots:{
    index:true,
    follow:true,
    googleBot:{
      index:true,
      follow:true,
      'max-image-preview':'large',
      'max-snippet':-1,
      'max-video-preview':-1
    }
  }
};

export default function L({children}:{children:React.ReactNode}){
  return <html lang="fr">
    <head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': 'https://beautybypnd.com/#organization',
                name: 'BeautyByPND',
                url: 'https://beautybypnd.com/',
                description: 'Boutique en ligne au Maroc proposant maquillage, soins, parfums et mode de grandes marques.'
              },
              {
                '@type': 'WebSite',
                '@id': 'https://beautybypnd.com/#website',
                url: 'https://beautybypnd.com/',
                name: 'BeautyByPND',
                inLanguage: 'fr-MA',
                publisher: { '@id': 'https://beautybypnd.com/#organization' }
              }
            ]
          })
        }}
      />
      <link rel="preconnect" href="https://fonts.googleapis.com"/>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Inter:wght@100..900&display=swap" rel="stylesheet"/>
    </head>
    <body className="overflow-x-hidden">
      <GoogleAnalytics/>
      <Script id="meta-pixel" strategy="beforeInteractive" dangerouslySetInnerHTML={{__html: `
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
        s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
        (window, document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '4706527096330112');
        fbq('init', '1521918709857430');
        fbq('trackSingle', '4706527096330112', 'PageView');
        fbq('trackSingle', '1521918709857430', 'PageView');
      `}}/>
      <noscript>
        <img height="1" width="1" style={{display:'none'}}
          src="https://www.facebook.com/tr?id=4706527096330112&ev=PageView&noscript=1"
          alt=""/>
        <img height="1" width="1" style={{display:'none'}}
          src="https://www.facebook.com/tr?id=1521918709857430&ev=PageView&noscript=1"
          alt=""/>
      </noscript>
      <ClientProvider>
        <CartProvider>
          <div className="flex flex-col items-center justify-center gap-1 bg-[#f2e8da] px-4 py-2 text-center text-[#54283f]">
            <div className="flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9a7743" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/>
                <circle cx="7" cy="17.5" r="1.8"/>
                <circle cx="17" cy="17.5" r="1.8"/>
              </svg>
              <span>Livraison partout au Maroc</span>
            </div>
            <p className="text-[10px] tracking-[0.04em] text-[#65585b]">
              Paiement à la livraison <span className="px-1 text-[#9a7743]">·</span> Commandez en toute sérénité
            </p>
          </div>

          <header className="relative z-[500] border-b border-[#e8ded4] bg-[#54283f] text-white backdrop-blur">
            <div className="mx-auto flex max-w-[1500px] items-center gap-2 px-4 py-3 lg:gap-6 lg:px-8">
              <SideMenu/>
              <Link href="/" className="mx-auto text-center leading-none lg:mx-0 lg:text-left">
                <span className="block font-serif text-3xl italic text-white lg:text-4xl">beautybypnd</span>
                <span className="mt-1 block whitespace-nowrap text-[8px] uppercase tracking-[0.3em] text-[#EE6FB0] lg:text-[10px]">L’élégance au féminin</span>
              </Link>
              <div className="hidden flex-1 justify-center lg:flex">
                <Shortcuts header/>
              </div>
              <div className="flex items-center gap-0.5">
                <HeaderSearch/>
                <BellLink/>
                <Link href="/compte" aria-label="Espace client" title="Espace client" className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#EE6FB0]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="8" r="3.5"/>
                    <path d="M5 20a7 7 0 0 1 14 0"/>
                  </svg>
                </Link>
                <CartLink/>
              </div>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-4 py-6">
            {children}
          </main>

          <footer className="bg-deep text-white px-4 py-10 text-xs tracking-[0.15em] uppercase text-center">
            <p>BeautyByPND · L’élégance au féminin</p>
            <nav className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link href="/livraison" aria-label="Livraison" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/>
                  <circle cx="7" cy="17.5" r="1.8"/>
                  <circle cx="17" cy="17.5" r="1.8"/>
                </svg>
              </Link>
              <Link href="/contact" aria-label="Contact" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2"/>
                  <path d="M3.5 7l8.5 6 8.5-6"/>
                </svg>
              </Link>
              <span className="flex items-center gap-3">
                <a href={IG} aria-label="Instagram"><InstagramIcon size={36}/></a>
                <a href={`https://wa.me/${WA}`} aria-label="WhatsApp"><WhatsAppIcon size={36}/></a>
              </span>
            </nav>
          </footer>

          <BackToTop/>
        </CartProvider>
      </ClientProvider>
    </body>
  </html>
}
