
import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import Link from 'next/link';
import {CartProvider} from '@/lib/cart';
import CartDrawer from '@/components/CartDrawer';
import {WA} from '@/lib/supabase';
import CartLink from '@/components/CartLink';
import SideMenu from '@/components/SideMenu';
import HeaderSearch from '@/components/HeaderSearch';
import SearchBox from '@/components/SearchBox';
import DesktopShopNav from '@/components/DesktopShopNav';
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
    description:'L’élégance au féminin : maquillage, soins et parfums de grandes marques chez BeautyByPND.'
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
                description: 'Boutique en ligne au Maroc proposant maquillage, soins, parfums et mode de grandes marques.',
                sameAs: ['https://www.instagram.com/beauty_bypndd/']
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
      <Script id="tiktok-pixel" strategy="afterInteractive" dangerouslySetInnerHTML={{__html: `
        !function (w, d, t) {
          w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
          ttq.load('DCOFMBRC77UEVIM7U6B0');
          ttq.page();
        }(window, document, 'ttq');
      `}}/>
      <Script id="meta-pixel" strategy="beforeInteractive" dangerouslySetInnerHTML={{__html: `
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
        s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
        (window, document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '1521918709857430');
        fbq('trackSingle', '1521918709857430', 'PageView');
      `}}/>
      <noscript>
        <img height="1" width="1" style={{display:'none'}}
          src="https://www.facebook.com/tr?id=1521918709857430&ev=PageView&noscript=1"
          alt=""/>
      </noscript>
      <ClientProvider>
        <CartProvider>
          <div className="flex flex-col items-center justify-center gap-1 bg-[#0c0208] px-4 py-2.5 text-center text-white">
            <div className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.18em]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EE6FB0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/>
                <circle cx="7" cy="17.5" r="1.8"/>
                <circle cx="17" cy="17.5" r="1.8"/>
              </svg>
              <span className="whitespace-nowrap">Livraison partout au Maroc</span>
            </div>
            <p className="text-[10px] tracking-[0.04em] text-white/85 sm:tracking-[0.08em]">
              <span className="whitespace-nowrap">Fès en 24h</span>
              <span className="px-1 text-[#EE6FB0]">·</span>
              <span className="whitespace-nowrap">Autres villes en 24 à 48h</span>
              <span className="px-1 text-[#EE6FB0]">·</span>
              <span className="whitespace-nowrap">Paiement à la livraison</span>
            </p>
          </div>

          <header className="relative z-[500] border-b border-white/10 bg-[#14040c]/95 text-white backdrop-blur">
            <div className="mx-auto flex max-w-[1500px] items-center gap-2 px-4 py-3 lg:gap-6 lg:px-8">
              <SideMenu/>
              <Link href="/" className="mx-auto text-center leading-none lg:mx-0 lg:text-left">
                <span className="block font-serif text-3xl italic text-white lg:text-4xl">beautybypnd</span>
                <span className="mt-1 block whitespace-nowrap text-[8px] uppercase tracking-[0.3em] text-[#EE6FB0] lg:text-[10px]">L’élégance au féminin</span>
              </Link>
              <div className="hidden min-w-0 max-w-xl flex-1 lg:block">
                <SearchBox compact headerStyle/>
              </div>
              <div className="ml-auto flex items-center gap-1">
                <div className="lg:hidden"><HeaderSearch/></div>
                <Link href="/livraison" className="hidden whitespace-nowrap px-2 text-[10px] font-medium text-white/90 transition hover:text-[#E5C27C] xl:block">Livraison</Link>
                <Link href="/compte" aria-label="Espace client" title="Se connecter" className="flex h-10 items-center justify-center gap-2 rounded-full px-2 text-white transition hover:bg-white/10 hover:text-[#E5C27C]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="8" r="3.5"/>
                    <path d="M5 20a7 7 0 0 1 14 0"/>
                  </svg>
                  <span className="hidden text-[10px] font-medium xl:inline">Se connecter</span>
                </Link>
                <CartLink/>
              </div>
            </div>
            <DesktopShopNav/>
          </header>

          <main className="max-w-6xl mx-auto px-4 py-6">
            {children}
          </main>

          <footer className="bg-deep px-4 py-10 text-center text-xs uppercase tracking-[0.15em] text-white">
            <p>BeautyByPND · L’élégance au féminin</p>
            <p className="mx-auto mt-3 max-w-xl normal-case leading-relaxed tracking-normal text-white/70">
              Maquillage, parfums et soins achetés en Europe, livrés partout au Maroc avec paiement à la livraison.
              Fès en 24 h, autres villes en 24 à 48 h, livraison gratuite dès 600 DH.
            </p>
            <nav aria-label="Informations BeautyByPND" className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link href="/livraison" className="flex min-h-11 items-center underline-offset-4 hover:underline">Livraison</Link>
              <Link href="/retours" className="flex min-h-11 items-center underline-offset-4 hover:underline">Retours</Link>
              <Link href="/authenticite" className="flex min-h-11 items-center underline-offset-4 hover:underline">Authenticité</Link>
              <Link href="/faq" className="flex min-h-11 items-center underline-offset-4 hover:underline">FAQ</Link>
              <Link href="/precommande" className="flex min-h-11 items-center underline-offset-4 hover:underline">Précommande</Link>
              <Link href="/contact" className="flex min-h-11 items-center underline-offset-4 hover:underline">Contact</Link>
              <span className="flex items-center gap-3">
                <a href={IG} aria-label="Instagram"><InstagramIcon size={36}/></a>
                <a href={`https://wa.me/${WA}`} aria-label="WhatsApp"><WhatsAppIcon size={36}/></a>
              </span>
            </nav>
            <p className="mt-4 normal-case tracking-normal text-white/65">
              WhatsApp : +34 631 27 63 15 · de 9 h à 22 h
            </p>
          </footer>

          <CartDrawer/>
          <BackToTop/>
        </CartProvider>
      </ClientProvider>
    </body>
  </html>
}
