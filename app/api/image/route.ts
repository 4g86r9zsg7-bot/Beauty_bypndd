import sharp from 'sharp';

export const runtime='nodejs';

const ALLOWED_HOSTS=new Set([
  'aiuraeivdfihnialarfz.supabase.co','zwine.ma','pharmarsi.es','www.druni.es','www.kikocosmetics.com',
  'cdnintl2.primor.eu','d1flfk77wl2xk4.cloudfront.net','www.miniaturesdeparfum.com','assets.joqhl8w6.on-eva.io',
  'cdn.shopify.com','rituals.scene7.com','foryou.ma','zinbeautyshop.ma','cdn2.primor.eu','www.evoluderm.com',
  'www.azana.ma','haytamparfumerie.com','www.cultbeauty.com','static.thcdn.com','www.rituals.com',
  'main.thgimages.com','dodo.ma','maroccosmetic.com','images.pexels.com','beautymarket.ma','mero.ma',
  'dreamshop.ma','www.my-origines.com','lyko.com','sitaracosmetics.com','moons.ma'
]);
const ALLOWED_WIDTHS=new Set([64,96,128,195,256,360,384,390,430,640,768,849,1024,1280,1536]);

export async function GET(request:Request){
  const {searchParams}=new URL(request.url);
  const raw=searchParams.get('url')||'';
  const width=Number(searchParams.get('w')||390);
  const quality=Math.min(90,Math.max(50,Number(searchParams.get('q')||75)));
  let target:URL;
  try{target=new URL(raw);}catch{return new Response('Bad request',{status:400});}
  if(target.protocol==='http:'&&ALLOWED_HOSTS.has(target.hostname))target.protocol='https:';
  if(target.protocol!=='https:'||!ALLOWED_HOSTS.has(target.hostname)||!ALLOWED_WIDTHS.has(width)){
    return new Response('Forbidden',{status:403});
  }
  try{
    const upstream=await fetch(target,{signal:AbortSignal.timeout(10000),headers:{'User-Agent':'BeautyByPND image optimizer'}});
    if(!upstream.ok)return new Response('Upstream error',{status:502});
    const type=upstream.headers.get('content-type')||'';
    if(!type.startsWith('image/'))return new Response('Not an image',{status:415});
    const input=Buffer.from(await upstream.arrayBuffer());
    if(input.byteLength>12*1024*1024)return new Response('Image too large',{status:413});
    const output=await sharp(input).rotate().resize({width,withoutEnlargement:true}).webp({quality}).toBuffer();
    return new Response(new Uint8Array(output),{
      headers:{
        'Content-Type':'image/webp',
        'Cache-Control':'public, max-age=2592000, s-maxage=2592000, immutable',
        'X-Content-Type-Options':'nosniff'
      }
    });
  }catch{
    return new Response('Image optimization failed',{status:502});
  }
}
