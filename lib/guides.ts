export type Guide={slug:string;title:string;description:string;intro:string;brandSlugs:string[];keywords:string[];categorySlugs:string[];requireBrand?:boolean;excludeKeywords?:string[];links:{label:string;href:string}[];sections:{title:string;body:string}[];faq:{q:string;a:string}[]};
export const GUIDES:Guide[]=[
{
 slug:'routine-k-beauty-maroc',title:'Routine K-Beauty au Maroc : produits et étapes simples',
 description:'Guide simple pour construire une routine K-Beauty au Maroc : nettoyage, hydratation, protection solaire et marques coréennes disponibles chez BeautyByPND.',
 intro:'Une routine coréenne efficace n’a pas besoin de dix étapes. Commence par les bases, observe ta peau pendant quelques semaines, puis ajoute un produit ciblé seulement si nécessaire.',
 brandSlugs:['beauty-of-joseon','anua','cosrx','skin1004','celimax','medicube','arencia','some-by-mi','dr-althea'],keywords:['serum','sérum','cleanser','nettoyant','rice','spf','solaire','retinal','vitamin c','yeux'],categorySlugs:['soins-visage','soins-visage-serum','soins-visage-creme-visage','soins-visage-protection-solaire','soins-visage-demaquillants-et-nettoyants','soins-visage-toniques-et-lotions','soins-visage-contour-des-yeux'],requireBrand:true,links:[{label:'Soins visage',href:'/categorie/soins-visage'},{label:'Protection solaire',href:'/categorie/soins-visage-protection-solaire'},{label:'Beauty of Joseon au Maroc',href:'/marque/beauty-of-joseon'},{label:'The Ordinary au Maroc',href:'/marque/the-ordinary'}],
 sections:[
  {title:'1. Nettoyer sans agresser',body:'Le soir, retire maquillage et protection solaire avec un nettoyant adapté. Le matin, une eau tiède ou un nettoyant doux suffit souvent, surtout si ta peau tiraille facilement.'},
  {title:'2. Hydrater par couches fines',body:'Applique les textures les plus légères avant les crèmes. Une petite quantité régulière vaut mieux qu’une couche épaisse occasionnelle.'},
  {title:'3. Protéger le matin',body:'La protection solaire est l’étape qui protège tes résultats. Choisis une texture que tu aimes porter tous les jours et renouvelle-la lors d’une exposition prolongée.'},
  {title:'4. Ajouter un actif à la fois',body:'Évite de commencer plusieurs sérums en même temps. Introduis un produit, attends, puis ajuste selon la tolérance de ta peau et les indications de l’emballage.'}
 ],
 faq:[{q:'Combien de produits faut-il pour commencer ?',a:'Trois suffisent souvent : nettoyant doux, hydratant et protection solaire le matin.'},{q:'Les produits coréens conviennent-ils aux peaux sensibles ?',a:'Pas automatiquement. Vérifie la composition, fais un test local et introduis les nouveautés progressivement.'}]
},
{
 slug:'choisir-parfum-femme-maroc',title:'Parfum femme au Maroc : comment choisir selon ton budget',
 description:'Notes, tenue, saison et budget : guide BeautyByPND pour choisir un parfum pour femme au Maroc, avec livraison et paiement à la réception.',
 intro:'Un parfum se choisit selon ton style, la saison et les moments où tu le porteras. Les notes de tête donnent la première impression, mais ce sont les notes de cœur et de fond qui restent sur la peau.',
 brandSlugs:['zara','rituals','bath-et-body-works'],keywords:['parfum','edp','eau de parfum','brume parfumée','brume corporelle','vanilla'],categorySlugs:['parfums-brumes-parfums','parfums-brumes-brumes-parfumees','parfums-brumes-coffrets-parfum','parfums-brumes-parfums-a-petits-prix'],excludeKeywords:['lait corporel','crème visage','gommage','crèmes corps'],links:[{label:'Parfums femme',href:'/categorie/parfums-brumes-parfums'},{label:'Brumes parfumées',href:'/categorie/parfums-brumes-brumes-parfumees'},{label:'Parfums à petits prix',href:'/categorie/parfums-brumes-parfums-a-petits-prix'},{label:'ZARA au Maroc',href:'/marque/zara'}],
 sections:[
  {title:'Comprendre les familles olfactives',body:'Les floraux sont lumineux, les gourmands plus chaleureux, les musqués plus doux et les boisés plus profonds. Si tu débutes, choisis une famille que tu aimes déjà dans tes soins ou tes bougies.'},
  {title:'Tester correctement',body:'Vaporise sur la peau plutôt que seulement sur un papier. Attends au moins une heure pour découvrir l’évolution, car l’alcool et les notes fraîches disparaissent rapidement.'},
  {title:'Adapter à la saison',body:'Les agrumes, fleurs légères et muscs propres fonctionnent bien quand il fait chaud. Vanille, ambre et bois sont souvent plus confortables le soir ou en saison fraîche.'},
  {title:'Faire tenir le parfum',body:'Applique sur une peau hydratée, aux points de pulsation, sans frotter les poignets. Une brume assortie peut renforcer le sillage sans multiplier les parfums différents.'}
 ],
 faq:[{q:'Quelle différence entre parfum et brume ?',a:'La brume est plus légère et se vaporise plus généreusement. Le parfum est plus concentré et tient généralement plus longtemps.'},{q:'Puis-je demander conseil avant de commander ?',a:'Oui, écris-nous sur WhatsApp avec les parfums que tu aimes déjà et ton budget.'}]
},
{
 slug:'maquillage-teint-naturel',title:'Maquillage teint naturel : KIKO, NYX et e.l.f. au Maroc',
 description:'Préparation, fond de teint, correcteur, poudre et blush : guide pour un teint naturel avec KIKO MILANO, NYX et e.l.f. au Maroc.',
 intro:'Un teint naturel repose moins sur la quantité de produit que sur la préparation et le placement. Travaille en couches fines et concentre la couvrance uniquement là où tu en as besoin.',
 brandSlugs:['kiko-milano','nyx','e-l-f'],keywords:['blush','bronzer','highlighter','poudre','foundation','concealer','primer','teint'],categorySlugs:['maquillage-teint'],requireBrand:true,links:[{label:'Maquillage teint',href:'/categorie/maquillage-teint'},{label:'KIKO MILANO au Maroc',href:'/marque/kiko-milano'},{label:'NYX au Maroc',href:'/marque/nyx'},{label:'e.l.f. au Maroc',href:'/marque/e-l-f'}],
 sections:[
  {title:'Préparer la peau',body:'Hydrate, laisse pénétrer, puis applique une base seulement si elle répond à un besoin précis : pores, brillance ou tenue.'},
  {title:'Choisir la bonne teinte',body:'Teste le fond de teint sur la mâchoire, à la lumière du jour. La bonne teinte se fond dans la peau sans paraître grise, orange ou trop claire.'},
  {title:'Appliquer peu, puis corriger',body:'Commence au centre du visage et étire vers l’extérieur. Ajoute du correcteur localement plutôt qu’une deuxième couche partout.'},
  {title:'Fixer sans figer',body:'Poudre légèrement la zone T si nécessaire, puis redonne de la vie avec blush ou bronzer. Un spray fixateur peut fusionner les couches.'}
 ],
 faq:[{q:'Comment éviter l’effet masque ?',a:'Utilise peu de fond de teint, estompe les bords et réserve la couvrance forte aux zones concernées.'},{q:'Que faire si je hésite entre deux teintes ?',a:'Envoie-nous une photo à la lumière du jour sur WhatsApp, nous t’aiderons à comparer.'}]
},
{
 slug:'rituels-soin-corps-maison',title:'Soin du corps Rituals au Maroc : rituel à la maison',
 description:'Mousse de douche, gommage, hydratation et parfum : idées de rituel corps avec Rituals et Bath & Body Works, livrées au Maroc.',
 intro:'Un rituel corps réussi tient en quelques gestes réguliers. L’objectif n’est pas d’accumuler les produits, mais de créer un moment agréable que tu peux répéter chaque semaine.',
 brandSlugs:['rituals','bath-et-body-works'],keywords:['mousse de douche','brume','crème','lotion','gommage','body'],categorySlugs:['soins-corps','soins-corps-mousse-de-douches','soins-corps-creme-hydratante','soins-corps-gommage-corps','coffrets-et-packs-packs-spa','coffrets-et-packs-coffrets-rituals'],requireBrand:true,links:[{label:'Corps et bain',href:'/categorie/soins-corps'},{label:'Mousses de douche',href:'/categorie/soins-corps-mousse-de-douches'},{label:'Rituals au Maroc',href:'/marque/rituals'},{label:'Bath & Body Works au Maroc',href:'/marque/bath-et-body-works'}],
 sections:[
  {title:'Choisir une senteur signature',body:'Garde la même famille olfactive pour la douche, l’hydratation et la brume. Cette cohérence rend le parfum plus reconnaissable et plus durable.'},
  {title:'Exfolier avec mesure',body:'Un gommage doux une à deux fois par semaine suffit pour la plupart des peaux. Évite de frotter fort et espace les séances si ta peau est sensible.'},
  {title:'Hydrater juste après la douche',body:'Applique lait ou crème sur une peau encore légèrement humide pour aider à retenir l’eau et laisser un fini plus souple.'},
  {title:'Terminer par une touche parfumée',body:'Une brume sur les vêtements ou les cheveux peut prolonger le rituel, en respectant les indications du produit.'}
 ],
 faq:[{q:'Faut-il utiliser tous les produits de la même gamme ?',a:'Non, mais des senteurs proches donnent un résultat plus harmonieux.'},{q:'À quelle fréquence gommer ?',a:'Commence par une fois par semaine et ajuste selon la tolérance de ta peau.'}]
},
{
 slug:'produits-mercadona-action-maroc',title:'Mercadona et Action au Maroc : produits beauté à choisir',
 description:'Soins, hygiène et essentiels beauté Mercadona et Action disponibles au Maroc chez BeautyByPND, avec paiement à la livraison.',
 intro:'Mercadona et Action attirent pour leurs essentiels accessibles, mais tous les produits ne se valent pas selon ton besoin. Commence par les catégories que tu utilises vraiment chaque semaine.',
 brandSlugs:['mercadona','action'],keywords:['deliplus','shampooing','crème','mousse','blush','parfum','gommage','lait'],categorySlugs:['mercadona','cheveux-shampooings','soins-visage-creme-visage','soins-visage-demaquillants-et-nettoyants','soins-corps-creme-hydratante','soins-corps-gommage-corps','maquillage-teint','parfums-brumes-parfums-a-petits-prix'],requireBrand:true,excludeKeywords:['collagène','poudre de limonade','hygiène intime','intime'],links:[{label:'Mercadona au Maroc',href:'/marque/mercadona'},{label:'Action au Maroc',href:'/marque/action'},{label:'Shampooings',href:'/categorie/cheveux-shampooings'},{label:'Soins visage',href:'/categorie/soins-visage'}],
 sections:[
  {title:'Prioriser les essentiels',body:'Gel douche, soin des mains, hygiène et hydratation sont les achats les plus faciles à intégrer. Vérifie toujours contenance, parfum et précautions sur la fiche.'},
  {title:'Comparer le prix à l’usage',body:'Un grand format n’est intéressant que si tu l’utilises avant sa date limite. Compare aussi la texture et la senteur, pas seulement le prix affiché.'},
  {title:'Éviter les doublons',body:'Avant d’acheter, liste ce que tu as déjà. Deux produits qui remplissent la même fonction finissent souvent par expirer avant d’être terminés.'},
  {title:'Demander une photo réelle',body:'Si une référence précise t’intéresse, demande une photo du stock sur WhatsApp pour confirmer format et variante avant commande.'}
 ],
 faq:[{q:'Les produits sont-ils achetés en Europe ?',a:'Oui, BeautyByPND achète son stock en Europe puis contrôle les produits avant expédition.'},{q:'La livraison est-elle gratuite ?',a:'Elle est gratuite dès 600 DH d’achat. Sinon, Fès est à 20 DH et les autres villes à 35 DH.'}]
}
];
export const guideBySlug=(slug:string)=>GUIDES.find(g=>g.slug===slug);
