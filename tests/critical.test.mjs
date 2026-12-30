import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const read=(path)=>readFileSync(path,'utf8');
const pkg=JSON.parse(read('package.json'));

test('commercial constants remain the validated values',()=>{
  const shop=read('lib/shop.ts');
  assert.match(shop,/FREE_SHIPPING_THRESHOLD=600/);
  assert.match(shop,/WHATSAPP_NUMBER='34631276315'/);
  assert.match(shop,/avance d’au moins 50 %/);
});
test('critical public routes exist',()=>{
  for(const route of ['app/page.tsx','app/panier/page.tsx','app/produit/[slug]/page.tsx','app/avis/page.tsx','app/guides/page.tsx','app/marques/page.tsx','app/confidentialite/page.tsx'])
    assert.equal(existsSync(route),true,route);
});
test('tracking remains consent and production gated',()=>{
  const analytics=read('lib/consent.ts');
  assert.match(analytics,/beautybypnd\.com/);
  assert.match(analytics,/consent/i);
});
test('image proxy keeps an allowlist and cache policy',()=>{
  const route=read('app/api/image/route.ts');
  assert.match(route,/ALLOWED|allowlist/i);
  assert.match(route,/max-age=2592000/);
  assert.match(route,/image\/webp/);
});
test('unused shein-cart package is not installed',()=>{
  assert.equal(pkg.dependencies['shein-cart'],undefined);
});
test('www redirect and security headers stay configured',()=>{
  const config=read('next.config.js');
  assert.match(config,/www\.beautybypnd\.com/);
  assert.match(config,/X-Content-Type-Options/);
  assert.match(config,/poweredByHeader:\s*false/);
});
