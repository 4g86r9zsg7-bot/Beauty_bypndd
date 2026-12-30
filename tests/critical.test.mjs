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
  assert.equal(shop.WHATSAPP_NUMBER,'34631276315');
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
