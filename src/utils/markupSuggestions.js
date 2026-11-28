export const MARKUP_CATEGORIES = [
  { id: 'gaseosas', label: 'Gaseosas y bebidas', minPct: 10, maxPct: 15, suggestedPct: 12 },
  { id: 'abarrotes', label: 'Abarrotes básicos', minPct: 8, maxPct: 15, suggestedPct: 12 },
  { id: 'golosinas', label: 'Golosinas y snacks', minPct: 20, maxPct: 30, suggestedPct: 25 },
  { id: 'cervezas', label: 'Cervezas', minPct: 10, maxPct: 15, suggestedPct: 12 },
  { id: 'vinos', label: 'Vinos', minPct: 15, maxPct: 25, suggestedPct: 20 },
  { id: 'ron_pisco', label: 'Ron y pisco', minPct: 12, maxPct: 20, suggestedPct: 15 },
  { id: 'cigarrillos', label: 'Cigarrillos', minPct: 5, maxPct: 10, suggestedPct: 8 },
  { id: 'cuadernos', label: 'Cuadernos', minPct: 20, maxPct: 30, suggestedPct: 25 },
  { id: 'lapiceros', label: 'Lapiceros', minPct: 25, maxPct: 40, suggestedPct: 30 },
  { id: 'papelotes', label: 'Papelotes', minPct: 20, maxPct: 30, suggestedPct: 25 },
];

export function calcSuggestedRange(costPrice, category) {
  const cost = Number(costPrice);
  if (!cost || cost <= 0 || !category) return null;
  const minPrice = (cost * (1 + category.minPct / 100)).toFixed(2);
  const maxPrice = (cost * (1 + category.maxPct / 100)).toFixed(2);
  const recommendedPrice = (cost * (1 + category.suggestedPct / 100)).toFixed(2);
  return { minPrice, maxPrice, recommendedPrice };
}

export function calcMarginPct(costPrice, salePrice) {
  const cost = Number(costPrice);
  const sale = Number(salePrice);
  if (!cost || cost <= 0 || !sale || sale <= 0) return null;
  return (((sale - cost) / cost) * 100).toFixed(1);
}
