import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';

const require=createRequire(import.meta.url);
const read=(path)=>readFileSync(path,'utf8');
function loadTs(path){
  const source=read(path);
  const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
  const mod={exports:{}};
  new Function('module','exports','require','process','window','localStorage','CustomEvent',outputText)(
    mod,mod.exports,require,process,globalThis.window,globalThis.localStorage,globalThis.CustomEvent);
  return mod.exports;
}

test('commercial constants are the validated values',()=>{
  const shop=loadTs('lib/shop.ts');
  assert.equal(shop.FREE_SHIPPING_THRESHOLD,600);
  // Deux numéros WhatsApp, Maroc principal, Espagne étiqueté.
  assert.equal(shop.WHATSAPP_NUMBER,'212780334711');
  assert.equal(shop.WHATSAPP_DISPLAY,'+212 780 334 711');
  assert.deepEqual(shop.WHATSAPP_NUMBERS.map(w=>[w.label,w.number,w.display]),[
    ['WhatsApp Maroc','212780334711','+212 780 334 711'],
    ['WhatsApp Espagne','34631276315','+34 631 27 63 15']
  ]);
  assert.equal(shop.waLink(shop.WHATSAPP_SPAIN.number,'Bonjour'),'https://wa.me/34631276315?text=Bonjour');
  assert.match(shop.PREORDER_ADVANCE,/50 %/);
  assert.match(shop.DELIVERY,/Fès en 24 h/);
});
test('critical public routes exist',()=>{
  for(const route of ['app/page.tsx','app/panier/page.tsx','app/produit/[slug]/page.tsx','app/avis/page.tsx','app/guides/page.tsx','app/marques/page.tsx','app/confidentialite/page.tsx'])
    assert.equal(existsSync(route),true,route);
});
test('tracking requires production host and accepted consent',()=>{
  const store=new Map();
  globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
  globalThis.CustomEvent=class{constructor(type,init){this.type=type;this.detail=init?.detail;}};
  let dispatched='';
  globalThis.window={location:{hostname:'preview.vercel.app'},dispatchEvent:e=>{dispatched=e.detail;}};
  const consent=loadTs('lib/consent.ts');
  assert.equal(consent.canTrack(),false);
  globalThis.window.location.hostname='beautybypnd.com';
  assert.equal(consent.canTrack(),false);
  consent.setConsent('accepted');
  assert.equal(dispatched,'accepted');
  assert.equal(consent.canTrack(),true);
  consent.setConsent('refused');
  assert.equal(consent.canTrack(),false);
});
test('image loader routes external images and preserves local assets',()=>{
  const loader=loadTs('lib/imageLoader.ts').default;
  assert.equal(loader({src:'/logo.png',width:390}),'/logo.png');
  const url=new URL(loader({src:'https://cdn.shopify.com/a.jpg',width:390,quality:80}),'https://beautybypnd.com');
  assert.equal(url.pathname,'/api/image');
  assert.equal(url.searchParams.get('url'),'https://cdn.shopify.com/a.jpg');
  assert.equal(url.searchParams.get('w'),'390');
  assert.equal(url.searchParams.get('q'),'80');
});
test('image proxy rejects invalid, non-allowlisted and bad-width requests before network',async()=>{
  const route=loadTs('app/api/image/route.ts');
  assert.equal((await route.GET(new Request('https://beautybypnd.com/api/image?url=not-a-url&w=390'))).status,400);
  assert.equal((await route.GET(new Request('https://beautybypnd.com/api/image?url='+encodeURIComponent('https://example.com/a.jpg')+'&w=390'))).status,403);
  assert.equal((await route.GET(new Request('https://beautybypnd.com/api/image?url='+encodeURIComponent('https://cdn.shopify.com/a.jpg')+'&w=999'))).status,403);
});
test('shein-cart package is absent from manifest and lockfile',()=>{
  const pkg=JSON.parse(read('package.json'));
  const lock=JSON.parse(read('package-lock.json'));
  assert.equal(pkg.dependencies['shein-cart'],undefined);
  assert.equal(lock.packages['node_modules/shein-cart'],undefined);
  assert.doesNotMatch(read('app/api/shein-cart/route.ts'),/from ['"]shein-cart['"]/);
});
test('Next config behavior: www redirect, headers, no powered-by',async()=>{
  const config=require('../next.config.js');
  assert.equal(config.poweredByHeader,false);
  const redirects=await config.redirects();
  assert.deepEqual(redirects[0].has,[{type:'host',value:'www.beautybypnd.com'}]);
  assert.equal(redirects[0].destination,'https://beautybypnd.com/:path*');
  assert.equal(redirects[0].permanent,true);
  const headers=(await config.headers())[0].headers;
  assert.ok(headers.some(h=>h.key==='X-Content-Type-Options'&&h.value==='nosniff'));
  assert.ok(headers.some(h=>h.key==='Permissions-Policy'));
});
test('env example contains names only, no assigned values',()=>{
  for(const line of read('.env.example').split('\n')){
    if(!line||line.startsWith('#'))continue;
    assert.match(line,/^[A-Z0-9_]+=$/);
  }
});

test('catalog ranking puts buyable before reservable and soldout',()=>{
  const catalog=loadTs('lib/catalog.ts');
  const soldout={availability:'soldout',stock:0,is_bestseller:true,sold:99};
  const preorder={availability:'preorder',stock:0};
  const buyable={availability:'last',stock:1};
  assert.equal(catalog.isBuyable(buyable),true);
  assert.equal(catalog.isBuyable(soldout),false);
  assert.deepEqual(catalog.rankSuggestions([soldout,preorder,buyable]),[buyable,preorder,soldout]);
});

test('attribution captures sanitized UTM only',()=>{
  const store=new Map();globalThis.sessionStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
  const attribution=loadTs('lib/attribution.ts');
  assert.deepEqual(attribution.captureAttribution('?utm_source=Instagram&utm_campaign=Retour Stock&phone=0600000000'),{utm_source:'instagram',utm_campaign:'retour-stock'});
  assert.deepEqual(attribution.getAttribution(),{utm_source:'instagram',utm_campaign:'retour-stock'});
});

test('legal pages exist and are linked from footer, sitemap and checkout',()=>{
  for(const route of ['app/cgv/page.tsx','app/mentions-legales/page.tsx'])
    assert.equal(existsSync(route),true,route);
  assert.match(read('app/layout.tsx'),/href="\/cgv"/);
  assert.match(read('app/layout.tsx'),/href="\/mentions-legales"/);
  assert.match(read('app/sitemap.ts'),/'\/cgv'/);
  assert.match(read('app/sitemap.ts'),/'\/mentions-legales'/);
  assert.match(read('app/panier/page.tsx'),/href="\/cgv"/);
  // Les informations légales d'Anas restent des placeholders explicites.
  assert.doesNotMatch(read('app/cgv/page.tsx'),/À COMPLÉTER/);
  assert.doesNotMatch(read('app/mentions-legales/page.tsx'),/À COMPLÉTER/);
  assert.match(read('lib/shop.ts'),/tiktok\.com\/@beauty_bypnd/);
  assert.match(read('app/layout.tsx'),/TikTokIcon/);
  assert.match(read('app/contact/page.tsx'),/TikTokIcon/);
});

test('jsonLd escapes angle brackets for script injection',()=>{
  const {jsonLd}=loadTs('lib/jsonld.ts');
  const out=jsonLd({name:'x</script><script>alert(1)</script>'});
  assert.equal(out.includes('</script>'),false);
  assert.match(out,/\\u003c\/script>/);
  assert.deepEqual(JSON.parse(out),{name:'x</script><script>alert(1)</script>'});
});

test('shein-cart times out upstream and never returns raw upstream errors',()=>{
  const route=read('app/api/shein-cart/route.ts');
  assert.match(route,/AbortSignal\.timeout/);
  assert.doesNotMatch(route,/details:\s*data/);
});

test('product gallery counter never renders for zero or one photo',()=>{
  const buy=read('components/ProductBuy.tsx');
  assert.doesNotMatch(buy,/\{thumbs\.length>0&&\(/);
  assert.match(buy,/cleanThumbs\.length>0\?cleanThumbs:\(base\?\[base\]:\[\]\)/);
});


test('footer and contact show both labelled WhatsApp numbers with matching links',()=>{
  for(const file of ['app/layout.tsx','app/contact/page.tsx']){
    const src=read(file);
    assert.match(src,/WHATSAPP_NUMBERS\.map/,file);
    assert.match(src,/waLink\(w\.number/,file);
  }
  // Le bouton flottant pointe sur le numéro principal (Maroc).
  assert.match(read('components/BackToTop.tsx'),/aria-label="WhatsApp Maroc"/);
  assert.match(read('lib/supabase.ts'),/export const WA=WHATSAPP_NUMBER/);
});

test('product cards: contained photos, untruncated brand, systematic promo badge',()=>{
  const card=read('components/ProductCard.tsx');
  assert.match(card,/object-contain p-4/);
  // Tuile photo rose poudré gardée : mix-blend-multiply fond le fond blanc des photos dans le rose.
  assert.match(card,/aspect-square overflow-hidden rounded-xl bg-\[#FBF2F6\] ring-1/);
  assert.match(card,/object-contain p-4 mix-blend-multiply/);
  assert.doesNotMatch(card,/object-cover/);
  assert.match(card,/shrink-0 whitespace-nowrap/);
  assert.match(card,/promo&&off>=1/);
  const gallery=read('components/ProductCardGallery.tsx');
  assert.doesNotMatch(gallery,/onTouchStart|setActive/);
});
