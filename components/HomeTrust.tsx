import Link from 'next/link';

const items=[
  {icon:'✧',title:'Authenticité'},
  {icon:'⌖',title:'Livraison Maroc'},
  {icon:'▤',title:'Paiement réception'},
  {icon:'♡',title:'Délais clairs'}
];

export default function HomeTrust(){
  return (
    <section aria-label="Nos engagements" className="mx-auto mt-5 w-full max-w-6xl px-4 sm:mt-7 sm:px-6 lg:px-8">
      <div className="rounded-2xl border-y border-[#e9dfd4] bg-[#fbf8f3] px-3 py-3 sm:rounded-[1.25rem] sm:border">
        <div className="grid grid-cols-2 gap-y-3 sm:grid-cols-4 sm:gap-2 sm:py-1">
          {items.map(item=>(
            <div key={item.title} className="flex min-w-0 items-center justify-center gap-2.5 px-1 text-center sm:flex-col sm:gap-1.5">
              <span aria-hidden="true" className="text-base leading-none text-[#9a7743] sm:text-lg">{item.icon}</span>
              <span className="text-[9px] font-semibold uppercase leading-tight tracking-[.06em] text-[#54283f] sm:text-[10px]">{item.title}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 text-center sm:mt-3">
          <Link href="/livraison" className="text-[10px] font-medium text-[#65585b] underline decoration-[#b18a4a] underline-offset-4 hover:text-[#54283f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18a4a]">
            Voir les conditions de livraison
          </Link>
        </div>
      </div>
    </section>
  );
}
