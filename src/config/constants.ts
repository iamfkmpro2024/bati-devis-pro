// Configuration pour BatiDevis RDC
// Constantes spécifiques au marché de la construction en République Démocratique du Congo

export const CURRENCIES = {
  CDF: {
    code: 'CDF',
    name: 'Franc Congolais',
    symbol: 'FC',
    decimals: 0, // Le franc congolais n'utilise généralement pas de décimales
  },
  USD: {
    code: 'USD',
    name: 'Dollar Américain',
    symbol: '$',
    decimals: 2,
  },
} as const;

export const TAX_RATES = {
  TVA: 0.16, // 16% - Taux de TVA en vigueur en RDC
} as const;

export const EXCHANGE_RATES = {
  // Taux de change par défaut (à mettre à jour régulièrement)
  USD_TO_CDF: 2800, // 1 USD = 2800 CDF (approximatif, à ajuster selon le marché)
} as const;

export const DEFAULT_SETTINGS = {
  defaultCurrency: 'USD' as keyof typeof CURRENCIES,
  applyTVA: true,
  companyInfo: {
    name: '',
    address: '',
    phone: '',
    email: '',
    logo: '',
  },
} as const;

export const MATERIAL_UNITS = {
  PIECE: 'pièce',
  M2: 'm²',
  M3: 'm³',
  ML: 'ml', // mètre linéaire
  KG: 'kg',
  TONNE: 'tonne',
  SAC: 'sac',
  JOUR: 'jour',
  FORFAIT: 'forfait',
} as const;

// Ratios de calcul couramment utilisés en RDC
export const CONSTRUCTION_RATIOS = {
  PARPAINGS_PER_M2: 12, // Nombre de parpaings de 20cm par m²
  CEMENT_BAGS_PER_M3_CONCRETE: 7, // Sacs de ciment de 50kg par m³ de béton
  SAND_M3_PER_M3_CONCRETE: 0.4, // m³ de sable par m³ de béton
  GRAVEL_M3_PER_M3_CONCRETE: 0.8, // m³ de gravier par m³ de béton
} as const;