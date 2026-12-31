'use client';

import Image from 'next/image';
import {useState} from 'react';

export default function ProductImage({
  src,
  alt,
  className
}:{src:string;alt:string;className:string}){
  const [failed,setFailed]=useState(false);

  if(!src||failed){
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#FBF2F6]">
        <span className="font-serif text-4xl text-plum/35">{String(alt||'B').charAt(0)}</span>
      </div>
    );
  }

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden bg-[#FBF2F6]"
      />
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
        quality={75}
        loading="lazy"
        onError={()=>setFailed(true)}
        className={`${className} opacity-100 transition-opacity duration-500 motion-reduce:transition-none`}
      />
    </>
  );
}
