
import type { Metadata, Viewport } from 'next';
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
import {WhatsAppIcon,InstagramIcon,TikTokIcon} from '@/components/SocialIcons';
import {IG,TIKTOK,WHATSAPP_HOURS,WHATSAPP_NUMBERS,waLink} from '@/lib/shop';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import ConsentManager from '@/components/ConsentManager';
import CookieSettingsButton from '@/components/CookieSettingsButton';
import {jsonLd} from '@/lib/jsonld';

export const viewport:Viewport={themeColor:'#2A0A1B'};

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
          __html: jsonLd({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': 'https://beautybypnd.com/#organization',
                name: 'BeautyByPND',
                url: 'https://beautybypnd.com/',
                description: 'Boutique en ligne au Maroc proposant maquillage, soins, parfums et mode de grandes marques.',
                sameAs: ['https://www.instagram.com/beauty_bypndd/','https://www.tiktok.com/@beauty_bypnd']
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
      <ConsentManager/>
      <ClientProvider>
        <CartProvider>
          <div className="flex flex-col items-center justify-center gap-1 bg-[#0c0208] px-4 py-2.5 text-center text-white">
            <div className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.18em]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C6A15B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/>
                <circle cx="7" cy="17.5" r="1.8"/>
                <circle cx="17" cy="17.5" r="1.8"/>
              </svg>
              <span className="whitespace-nowrap">Livraison partout au Maroc</span>
            </div>
            <p className="flex flex-wrap items-center justify-center text-[10px] tracking-[0.04em] text-white/85 sm:tracking-[0.08em]">
              <span className="whitespace-nowrap">Fès en 24h</span>
              <span className="px-1 text-[#C6A15B]">·</span>
              <span className="whitespace-nowrap">Autres villes en 24 à 48h</span>
              <span className="px-1 text-[#C6A15B]">·</span>
              <span className="whitespace-nowrap">Paiement à la livraison</span>
            </p>
          </div>

          <header className="relative z-[500] border-b border-white/10 bg-[#14040c]/95 text-white backdrop-blur">
            <div className="mx-auto flex max-w-[1360px] items-center gap-2 px-4 py-3 lg:gap-6 lg:px-8">
              <SideMenu/>
              <Link href="/" className="mx-auto text-center leading-none lg:mx-0 lg:text-left">
                <span className="block font-serif text-3xl italic text-white lg:text-4xl">beautybypnd</span>
                <span className="mt-1 block whitespace-nowrap text-[8px] uppercase tracking-[0.3em] text-[#C6A15B] lg:text-[10px]">L’élégance au féminin</span>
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
                <Link href="/favoris" aria-label="Mes favoris" title="Mes favoris" className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 hover:text-[#E5C27C]"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-4.6-9.5-9C.9 8.9 2.6 5 6.2 5c2.2 0 3.7 1.2 4.6 2.6h2.4C14.1 6.2 15.6 5 17.8 5c3.6 0 5.3 3.9 3.7 7C19 16.4 12 21 12 21Z" transform="scale(.92) translate(1 0)"/></svg></Link>
                <CartLink/>
              </div>
            </div>
            <DesktopShopNav/>
          </header>

          <main className="mx-auto w-full max-w-[1360px] px-4 py-6 lg:px-8">
            {children}
          </main>

          <footer className="bg-deep px-4 py-10 text-white sm:py-12">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 text-left lg:grid-cols-4">
              <div className="col-span-2 lg:col-span-1">
                <p className="font-serif text-2xl">BeautyByPND</p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">L’élégance au féminin</p>
                <p className="mt-4 text-sm leading-relaxed text-white/70">Maquillage, parfums et soins sélectionnés pour toi, livrés partout au Maroc.</p>
                <p className="mt-3 text-sm text-white/70">Fès en 24 h · Autres villes en 24 à 48 h<br/>Livraison gratuite dès 600 DH</p>
              </div>
              <nav aria-label="Boutique">
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">Boutique</p>
                <div className="mt-4 flex flex-col gap-2 text-sm text-white/80">
                  <Link href="/categorie/meilleures-ventes" className="hover:text-white">Meilleures ventes</Link>
                  <Link href="/categorie/nouveautes" className="hover:text-white">Nouveautés</Link>
                  <Link href="/marques" className="hover:text-white">Nos marques</Link>
                  <Link href="/offres" className="hover:text-white">Offres</Link>
                  <Link href="/diagnostic-beaute" className="hover:text-white">Ton rituel beauté</Link>
                </div>
              </nav>
              <nav aria-label="Aide">
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">Aide</p>
                <div className="mt-4 flex flex-col gap-2 text-sm text-white/80">
                  <Link href="/livraison" className="hover:text-white">Livraison</Link>
                  <Link href="/retours" className="hover:text-white">Retours</Link>
                  <Link href="/authenticite" className="hover:text-white">Authenticité</Link>
                  <Link href="/precommande" className="hover:text-white">Précommande</Link>
                  <Link href="/faq" className="hover:text-white">FAQ</Link>
                  <Link href="/contact" className="hover:text-white">Contact</Link>
                </div>
              </nav>
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">BeautyByPND</p>
                <div className="mt-4 flex flex-col gap-2 text-sm text-white/80">
                  <Link href="/avis" className="hover:text-white">Avis clientes</Link>
                  <Link href="/club-beauty" className="hover:text-white">Club BeautyByPND</Link>
                  <Link href="/guides" className="hover:text-white">Guides beauté</Link>
                  <Link href="/confidentialite" className="hover:text-white">Confidentialité</Link>
                  <Link href="/cgv" className="hover:text-white">Conditions de vente</Link>
                  <Link href="/mentions-legales" className="hover:text-white">Mentions légales</Link>
                  <CookieSettingsButton/>
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <a href={IG} aria-label="Instagram"><InstagramIcon size={34}/></a>
                  <a href={TIKTOK} aria-label="TikTok"><TikTokIcon size={34}/></a>
                  <a href={waLink(WA)} aria-label="WhatsApp Maroc"><WhatsAppIcon size={34}/></a>
                </div>
                <p className="mt-3 flex flex-col gap-1 text-sm text-white/70">
                  {WHATSAPP_NUMBERS.map(w=>(
                    <a key={w.number} href={waLink(w.number,'Bonjour BeautyByPND, j’ai une question.')} className="hover:text-white">
                      {w.label} : {w.display}
                    </a>
                  ))}
                  <span>{WHATSAPP_HOURS}</span>
                </p>
              </div>
            </div>
          </footer>

          <CartDrawer/>
          <BackToTop/>
        </CartProvider>
      </ClientProvider>
    </body>
  </html>
}
