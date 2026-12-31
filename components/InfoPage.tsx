import Link from 'next/link';
import type {ReactNode} from 'react';
import {WHATSAPP_HOURS,WHATSAPP_NUMBERS,waLink} from '@/lib/shop';

export function InfoPage({
  eyebrow,
  title,
  intro,
  children
}:{
  eyebrow:string;
  title:string;
  intro:string;
  children:ReactNode;
}){
  return (
    <article className="mx-auto w-full max-w-3xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-rose">{eyebrow}</p>
      <h1 className="mt-3 font-serif text-4xl leading-tight text-plum sm:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-ink/70">{intro}</p>
      <div className="mt-8 space-y-8">{children}</div>
      <aside className="mt-10 rounded-2xl border border-[#E8DFD2] bg-[#FBF8F2] px-5 py-5 text-center sm:px-7">
        <p className="font-serif text-xl text-plum">Une question ? Écris-nous sur WhatsApp</p>
        <p className="mt-2 text-sm text-ink/65">
          {WHATSAPP_NUMBERS.map(w=>`${w.label} : ${w.display}`).join(' · ')} · {WHATSAPP_HOURS}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {WHATSAPP_NUMBERS.map(w=>(
            <a
              key={w.number}
              href={waLink(w.number,'Bonjour BeautyByPND, j’ai une question.')}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-plum px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:brightness-110"
            >
              {w.label}
            </a>
          ))}
        </div>
      </aside>
    </article>
  );
}

export function InfoSection({title,children}:{title:string;children:ReactNode}){
  return (
    <section>
      <h2 className="font-serif text-2xl text-plum">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink/75 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function InfoLinks(){
  const links:[string,string][]=[
    ['/livraison','Livraison'],
    ['/retours','Retours & remboursements'],
    ['/authenticite','Authenticité'],
    ['/faq','FAQ'],
    ['/precommande','Précommande'],
    ['/contact','Contact'],
    ['/cgv','Conditions de vente'],
    ['/mentions-legales','Mentions légales']
  ];
  return (
    <nav aria-label="Informations utiles" className="flex flex-wrap gap-2">
      {links.map(([href,label])=>(
        <Link
          key={href}
          href={href}
          className="rounded-full border border-[#E8DFD2] bg-white px-4 py-2 text-xs font-medium text-plum transition hover:border-plum/50"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
