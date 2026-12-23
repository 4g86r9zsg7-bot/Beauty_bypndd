'use client';

export default function ErrorPage({reset}:{error:Error;reset:()=>void}){
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="font-serif text-4xl text-plum">La page n’a pas pu s’afficher</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink/70">
        Vérifiez votre connexion puis réessayez.
      </p>
      <button type="button" onClick={reset} className="mt-7 rounded-full bg-rose px-8 py-4 text-sm font-semibold text-white hover:bg-plum">
        Réessayer
      </button>
    </div>
  );
}
