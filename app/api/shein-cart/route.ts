
import {NextResponse} from 'next/server';

const UPSTREAM_TIMEOUT_MS=10000;

export async function GET(req: Request) {
  try {
    const {searchParams} = new URL(req.url);
    const link = searchParams.get('link')?.trim();

    if (!link) {
      return NextResponse.json(
        {error: 'Lien SHEIN manquant'},
        {status: 400}
      );
    }

    const parsed = new URL(link);

    if (
      parsed.protocol !== 'https:' ||
      !['onelink.shein.com', 'm.shein.com'].includes(parsed.hostname)
    ) {
      return NextResponse.json(
        {error: 'Lien SHEIN non valide'},
        {status: 400}
      );
    }

    const api = new URL(
      'https://cart-viewer.ibrahimwithi.com/api/cart'
    );

    api.searchParams.set('link', link);
    api.searchParams.set('currency', 'EUR');

    const response = await fetch(api.toString(), {
      cache: 'no-store',
      headers: {Accept: 'application/json'},
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
    });

    if (!response.ok) {
      // Ne jamais renvoyer le corps d'erreur du service tiers au client :
      // il peut contenir des détails internes de ce service.
      return NextResponse.json(
        {error: 'Le lecteur SHEIN a rencontré une erreur, réessaie dans quelques minutes.'},
        {status: 502}
      );
    }

    const data = await response.json().catch(()=>null);

    if (data===null) {
      return NextResponse.json(
        {error: 'Le lecteur SHEIN a renvoyé une réponse illisible, réessaie dans quelques minutes.'},
        {status: 502}
      );
    }

    return NextResponse.json(data);

  } catch (error) {
    const timedOut=error instanceof Error&&(error.name==='TimeoutError'||error.name==='AbortError');
    return NextResponse.json(
      {error: timedOut
        ? 'Le lecteur SHEIN met trop de temps à répondre, réessaie dans quelques minutes.'
        : 'Impossible de lire le panier SHEIN pour le moment.'},
      {status: timedOut?504:500}
    );
  }
}
