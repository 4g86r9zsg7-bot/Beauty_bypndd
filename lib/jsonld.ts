// Sérialise un objet JSON-LD pour injection dans une balise <script>.
// Le caractère `<` est échappé en < pour qu'une donnée (nom de
// produit, avis, FAQ…) ne puisse jamais fermer la balise script.
export function jsonLd(value:unknown):string{
  return JSON.stringify(value).replace(/</g,'\\u003c');
}
