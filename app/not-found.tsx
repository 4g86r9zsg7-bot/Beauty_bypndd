import Link from 'next/link';

export const metadata={title:'Page introuvable'};

export default function NotFound(){
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="font-serif text-4xl text-plum">Cette page n’existe pas</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink/70">
        Le produit ou la page a peut-être été retiré. Continuez votre visite ci-dessous.
      </p>
      <div className="mt-7 grid gap-3">
        <Link href="/categorie/tous" className="rounded-full bg-rose py-4 text-sm font-semibold text-white hover:bg-plum">Voir tous les produits</Link>
        <Link href="/" className="rounded-full border border-plum py-4 text-sm font-semibold text-plum">Retour à l’accueil</Link>
      </div>
    </div>
  );
}
