import Stars from '@/components/Stars';
import Link from 'next/link';

function formatDate(value:any){
  const date=new Date(value);
  return Number.isNaN(date.getTime())
    ?''
    :date.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
}

export default function HomeReviews({list}:{list:any[]}) {
  const reviews = Array.isArray(list) ? list : [];
  if (!reviews.length) return null;

  const average = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length;

  const seen=new Set<string>();
  const items=[...reviews]
    .sort((a:any,b:any)=>{
      const score=(review:any)=>
        (review.verified||review.order_id?4:0)
        +(String(review.comment||'').trim().length>=12?3:0)
        +(review.products?.name?1:0);
      return score(b)-score(a)
        ||new Date(b.created_at||0).getTime()-new Date(a.created_at||0).getTime();
    })
    .filter((review:any)=>{
      const key=[
        String(review.customer_name||'').trim().toLowerCase(),
        String(review.comment||'').trim().toLowerCase(),
        Number(review.rating||0),
        String(review.products?.name||'').trim().toLowerCase()
      ].join('|');
      if(seen.has(key))return false;
      seen.add(key);
      return true;
    })
    .slice(0, 8);

  return (
    <section aria-label="Avis clientes" className="mt-0 w-full min-w-0 px-0">
      <div className="flex min-h-[48px] w-full min-w-0 flex-col gap-3 py-1 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex shrink-0 items-center gap-2 px-1">
          <Link href="/avis" className="text-xs font-semibold text-plum underline-offset-4 hover:underline">Avis clientes</Link>
          <span className="text-sm font-semibold tabular-nums text-plum">
            {average.toFixed(1).replace('.',',')}/5
          </span>
          <Stars v={average} size={13}/>
          <span className="text-[10px] text-ink/50">({reviews.length})</span>
        </div>
        <div className="min-w-0 flex-1 overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul className="flex w-max items-center gap-2">
            {items.map((review:any, index:number) => {
              const productName=review.products?.name||'';
              const date=formatDate(review.created_at);
              const context=[productName,date].filter(Boolean).join(' · ');
              return (
                <li
                  key={review.id || index}
                  title={context || undefined}
                  className="flex min-h-12 shrink-0 items-center gap-2 rounded-full border border-[#F0E4E8] bg-white px-3 py-1.5 shadow-sm"
                >
                  <Stars v={Number(review.rating) || 0} size={13}/>
                  <span className="max-w-[240px]">
                    <span className="block truncate text-xs text-ink/75">
                      {String(review.comment||'').trim() || 'Cliente satisfaite'}
                    </span>
                    {context&&(
                      <span className="block max-w-[240px] truncate text-[9px] text-ink/45">
                        {context}
                      </span>
                    )}
                  </span>
                  <span className="max-w-[92px] truncate text-[10px] font-semibold text-plum">
                    {review.customer_name || 'Cliente'}
                  </span>
                  {(review.verified||review.order_id)&&(
                    <span className="rounded-full bg-[#F5F0E7] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.06em] text-[#80632D]">
                      Achat vérifié
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
