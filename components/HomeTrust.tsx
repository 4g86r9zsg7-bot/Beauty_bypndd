import Link from 'next/link';

const items=[
  {
    icon:'✧',
    title:'Achetés en Europe',
    text:'Produits contrôlés avant expédition',
    href:'/authenticite'
  },
  {
    icon:'⌖',
    title:'Livraison Maroc',
    text:'Fès en 24 h · autres villes en 24 à 48 h',
    href:'/livraison'
  },
  {
    icon:'▤',
    title:'Paiement à la livraison',
    text:'Tu paies à la réception de ton colis',
    href:'/livraison'
  },
  {
    icon:'♡',
    title:'Aide WhatsApp',
    text:'Réponse de 9 h à 22 h',
    href:'/contact'
  }
];

export default function HomeTrust(){
  return (
    <section aria-label="Nos engagements" className="mx-auto mt-8 w-full max-w-6xl px-3 pb-0 sm:px-6 lg:px-8">
      <div className="bg-[#F7F2E9]">
        <div className="grid grid-cols-2 gap-2 px-3 py-4 sm:grid-cols-4 sm:px-4">
          {items.map(item=>(
            <Link
              key={item.title}
              href={item.href}
              className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center transition hover:bg-white/60"
            >
              <span aria-hidden="true" className="text-base leading-none text-[#98783b] sm:text-lg">{item.icon}</span>
              <span className="text-[10px] font-semibold uppercase leading-tight tracking-[0.04em] text-plum sm:text-[11px]">
                {item.title}
              </span>
              <span className="text-[10px] leading-snug text-ink/60">{item.text}</span>
            </Link>
          ))}
        </div>
        <div className="pb-3 text-center">
          <Link href="/faq" className="text-[10px] font-medium text-plum/70 underline decoration-[#C6A15B] underline-offset-2">
            Livraison gratuite dès 600 DH · Voir la FAQ
          </Link>
        </div>
      </div>
    </section>
  );
}
