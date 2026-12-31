export default function imageLoader({src,width,quality}:{src:string;width:number;quality?:number}){
  if(!src.startsWith('http'))return src;
  try{
    const url=new URL(src);
    if(url.hostname==='beautybypnd.com'||url.hostname==='www.beautybypnd.com')return url.pathname;
  }catch{}
  const params=new URLSearchParams({url:src,w:String(width),q:String(quality||75)});
  return `/api/image?${params.toString()}`;
}
