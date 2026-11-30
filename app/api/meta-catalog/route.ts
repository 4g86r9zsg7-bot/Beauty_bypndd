import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SITE = 'https://beautybypnd.com';

function xml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function plainText(value: unknown): string {
  return String(value ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function absoluteUrl(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim(), SITE);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function getBrand(value: any): string {
  return Array.isArray(value) ? String(value[0]?.name || '') : String(value?.name || '');
}

function getPrice(product: any): number {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const reservable = product.availability === 'preorder' || product.availability === 'arrival';
  const prices = variants
    .filter((variant: any) => {
      if (!variant || typeof variant !== 'object') return false;
      const status = String(variant.status || 'available').toLowerCase();
      if (!['available', 'last', 'preorder', 'arrival'].includes(status)) return false;
      return variant.stock == null || Number(variant.stock) > 0 || reservable ||
        status === 'preorder' || status === 'arrival';
    })
    .map((variant: any) => Number(variant.price ?? product.price))
    .filter((price: number) => Number.isFinite(price) && price > 0);

  if (prices.length) return Math.min(...prices);
  return Number(product.price) || 0;
}

function getAvailability(product: any): 'in stock' | 'out of stock' | 'preorder' {
  if (product.availability === 'preorder' || product.availability === 'arrival') return 'preorder';
  if (product.availability === 'soldout' || Number(product.stock) <= 0) return 'out of stock';

  const variants = Array.isArray(product.variants)
    ? product.variants.filter((variant: any) => variant && typeof variant === 'object')
    : [];
  if (variants.length) {
    const available = variants.some((variant: any) => {
      const status = String(variant.status || 'available').toLowerCase();
      return ['available', 'last'].includes(status) &&
        (variant.stock == null || Number(variant.stock) > 0);
    });
    if (!available) return 'out of stock';
  }
  return 'in stock';
}

export async function GET() {
  const items: any[] = [];
  const pageSize = 500;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('products')
      .select('id,name,slug,description,price,old_price,images,availability,stock,variants,source_name,brands(name)')
      .eq('active', true)
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      return new NextResponse('Impossible de générer le catalogue produits.', {
        status: 500,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }

    items.push(...(data || []));
    if (!data || data.length < pageSize) break;
    from += pageSize;
  }

  const feedItems = items.flatMap((product: any) => {
    const name = plainText(product.name);
    const slug = String(product.slug || '').trim();
    const images = Array.isArray(product.images)
      ? product.images
      : typeof product.images === 'string' ? [product.images] : [];
    const image = absoluteUrl(images.find((entry: any) => typeof entry === 'string' && entry.trim()));
    const currentPrice = getPrice(product);

    if (!name || !slug || !image || !Number.isFinite(currentPrice) || currentPrice <= 0) return [];

    const oldPrice = Number(product.old_price);
    const hasSale = Number.isFinite(oldPrice) && oldPrice > currentPrice;
    const brand = plainText(product.source_name || getBrand(product.brands));
    const description = (plainText(product.description) ||
      `Découvrez ${name} chez BeautyByPND. Livraison au Maroc et paiement à la livraison.`).slice(0, 5000);
    const fields: [string, string][] = [
      ['g:id', product.id],
      ['g:title', name.slice(0, 150)],
      ['g:description', description],
      ['g:link', `${SITE}/produit/${encodeURIComponent(slug)}`],
      ['g:image_link', image],
      ['g:availability', getAvailability(product)],
      ['g:condition', 'new'],
      ['g:price', `${(hasSale ? oldPrice : currentPrice).toFixed(2)} MAD`],
      ...(hasSale ? [['g:sale_price', `${currentPrice.toFixed(2)} MAD`] as [string, string]] : []),
      ...(brand ? [['g:brand', brand] as [string, string]] : []),
      ...(!brand ? [['g:identifier_exists', 'no'] as [string, string]] : [])
    ];

    return [`    <item>\n${fields.map(([key, value]) => `      <${key}>${xml(value)}</${key}>`).join('\n')}\n    </item>`];
  });

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n    <title>BeautyByPND - Catalogue produits</title>\n    <link>${SITE}</link>\n    <description>Catalogue des produits actifs de BeautyByPND</description>\n${feedItems.join('\n')}\n  </channel>\n</rss>`;

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400'
    }
  });
}
