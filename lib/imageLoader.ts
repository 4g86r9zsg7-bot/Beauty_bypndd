export default function imageLoader({src,width,quality}:{src:string;width:number;quality?:number}){
  if(!src.startsWith('http'))return src;
  const params=new URLSearchParams({url:src,w:String(width),q:String(quality||75)});
  return `/api/image?${params.toString()}`;
}
