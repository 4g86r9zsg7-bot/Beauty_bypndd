'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import {trackGaEvent} from '@/lib/analytics';
import {trackTikTokEvent} from '@/lib/tiktok';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: any[]) => void;
  }
}

const MEASUREMENT_ID = 'G-H8NM6GS94F';

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready || !pathname || typeof window.gtag !== 'function') return;

    window.gtag('event', 'page_view', {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, ready]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (window.location.pathname.startsWith('/admin')) return;
      const target = event.target as Element | null;
      const link = target?.closest?.('a[href*="wa.me/"]') as HTMLAnchorElement | null;
      if (!link) return;
      let destination = '';
      try { destination = new URL(link.href).pathname.replace(/\D/g, ''); } catch {}
      if (destination !== '34631276315') return;
      const params = {
        page_path: window.location.pathname,
        link_text: (link.textContent || link.getAttribute('aria-label') || 'WhatsApp').trim().slice(0, 80),
        contact_method: 'whatsapp',
      };
      trackGaEvent('whatsapp_click', params);
      trackGaEvent('generate_lead', { ...params, currency: 'MAD', value: 0 });
      const fbq = (window as any).fbq;
      if (typeof fbq === 'function') {
        try { fbq('trackSingle', '1521918709857430', 'Contact', { content_name: params.link_text }); } catch {}
      }
      trackTikTokEvent('Contact', { content_name: params.link_text });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return (
    <>
      <Script id="google-analytics-init" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = function(){window.dataLayer.push(arguments);};
          window.gtag('js', new Date());
          window.gtag('config', '${MEASUREMENT_ID}', { send_page_view: false });
        `}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`}
        strategy="afterInteractive"
        onLoad={() => setReady(true)}
      />
    </>
  );
}
