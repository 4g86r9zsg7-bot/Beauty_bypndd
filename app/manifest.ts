import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'BeautyByPND',
    short_name: 'BeautyByPND',
    description: 'L’élégance au féminin : maquillage, parfums et soins au Maroc.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FBF7F1',
    theme_color: '#2A0A1B',
    lang: 'fr-MA',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
