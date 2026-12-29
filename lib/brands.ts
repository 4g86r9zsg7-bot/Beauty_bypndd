export function brandSlug(name:string){
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' et ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
}
export const PRIORITY_BRAND_SLUGS=[
  'shein','action','mercadona','kiko-milano','rituals','zara','nyx','bath-et-body-works',
  'beauty-of-joseon','the-ordinary','e-l-f','innovit'
];
export const BRAND_INTROS:Record<string,string>={
  shein:'Retrouve notre sélection Shein disponible au Maroc : accessoires, beauté et petites pièces tendance achetées en Europe, avec paiement à la livraison.',
  action:'Découvre les produits Action les plus recherchés chez BeautyByPND : soins, beauté et essentiels du quotidien à petit prix, livrés partout au Maroc.',
  mercadona:'Explore notre sélection Mercadona au Maroc : soins, hygiène et produits beauté du quotidien achetés en Europe et disponibles en paiement à la livraison.',
  'kiko-milano':'Maquillage KIKO MILANO au Maroc : rouges à lèvres, fonds de teint, poudres et essentiels teint sélectionnés pour un résultat soigné au quotidien.',
  rituals:'Rituals au Maroc : mousses de douche, soins du corps et parfums d’intérieur pour transformer ta routine en moment de bien-être.',
  zara:'Sélection ZARA Beauty et mode chez BeautyByPND : parfums, pièces et accessoires tendance achetés en Europe, livrés partout au Maroc.',
  nyx:'NYX Professional Makeup au Maroc : produits teint, lèvres et yeux pour des looks naturels ou intenses, avec paiement à la livraison.',
  'bath-et-body-works':'Bath & Body Works au Maroc : brumes parfumées, soins du corps et senteurs gourmandes ou florales à découvrir chez BeautyByPND.',
  'beauty-of-joseon':'Beauty of Joseon au Maroc : soins coréens inspirés des rituels traditionnels, pour une peau éclatante et une routine douce.',
  'the-ordinary':'The Ordinary au Maroc : sérums et soins ciblés aux formules simples, pour construire une routine adaptée à ton type de peau.',
  'e-l-f':'e.l.f. Cosmetics au Maroc : maquillage accessible et efficace pour le teint, les lèvres et les yeux, sélectionné chez BeautyByPND.',
  innovit:'INNOVIT chez BeautyByPND : compléments et produits bien-être sélectionnés en Europe. Vérifie toujours la posologie et les précautions sur l’emballage.'
};
