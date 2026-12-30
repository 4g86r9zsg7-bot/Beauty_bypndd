/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{
      source: '/:path*',
      has: [{ type: 'host', value: 'www.beautybypnd.com' }],
      destination: 'https://beautybypnd.com/:path*',
      permanent: true,
    }];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
  images: {
    loader: 'custom',
    loaderFile: './lib/imageLoader.ts',
    deviceSizes: [360, 390, 430, 640, 768, 1024, 1280, 1536],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: 'https', hostname: 'aiuraeivdfihnialarfz.supabase.co', pathname: '/**' },
      { protocol: 'https', hostname: 'zwine.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'pharmarsi.es', pathname: '/**' },
      { protocol: 'https', hostname: 'www.druni.es', pathname: '/**' },
      { protocol: 'https', hostname: 'www.kikocosmetics.com', pathname: '/**' },
      { protocol: 'https', hostname: 'cdnintl2.primor.eu', pathname: '/**' },
      { protocol: 'https', hostname: 'd1flfk77wl2xk4.cloudfront.net', pathname: '/**' },
      { protocol: 'https', hostname: 'www.miniaturesdeparfum.com', pathname: '/**' },
      { protocol: 'https', hostname: 'assets.joqhl8w6.on-eva.io', pathname: '/**' },
      { protocol: 'https', hostname: 'cdn.shopify.com', pathname: '/**' },
      { protocol: 'https', hostname: 'rituals.scene7.com', pathname: '/**' },
      { protocol: 'https', hostname: 'foryou.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'zinbeautyshop.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'cdn2.primor.eu', pathname: '/**' },
      { protocol: 'https', hostname: 'www.evoluderm.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.azana.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'haytamparfumerie.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.cultbeauty.com', pathname: '/**' },
      { protocol: 'https', hostname: 'static.thcdn.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.rituals.com', pathname: '/**' },
      { protocol: 'https', hostname: 'main.thgimages.com', pathname: '/**' },
      { protocol: 'https', hostname: 'dodo.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'maroccosmetic.com', pathname: '/**' },
      { protocol: 'https', hostname: 'beautymarket.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'mero.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'dreamshop.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'www.my-origines.com', pathname: '/**' },
      { protocol: 'https', hostname: 'lyko.com', pathname: '/**' },
      { protocol: 'https', hostname: 'sitaracosmetics.com', pathname: '/**' },
      { protocol: 'https', hostname: 'moons.ma', pathname: '/**' },
      { protocol: 'https', hostname: 'images.pexels.com', pathname: '/**' }
    ],
  },
};

module.exports = nextConfig;
