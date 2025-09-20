// Base de données interne pour BatiDevis RDC
// Données basées sur le bordereau de prix congolais

import { Category, SubCategory, WorkItem } from '../types/devis';

// Données des éléments de travaux
export const workItemsData: WorkItem[] = [
  // GROS ŒUVRE - TERRASSEMENT
  {
    id: 'go-ter-001',
    name: 'Décapage terre végétale',
    description: 'Décapage de la terre végétale sur 20 cm d\'épaisseur',
    unit: 'm²',
    unitPriceCDF: 2500,
    unitPriceUSD: 1.25,
    subCategoryId: 'go-terrassement',
    laborRatio: 0.8,
    materialRatio: 0.1,
    equipmentRatio: 0.1,
    specifications: 'Évacuation des déblais à 50m maximum',
    isActive: true
  },
  {
    id: 'go-ter-002',
    name: 'Fouille en rigole',
    description: 'Fouille en rigole pour fondations, profondeur 1,20m',
    unit: 'm³',
    unitPriceCDF: 15000,
    unitPriceUSD: 7.5,
    subCategoryId: 'go-terrassement',
    laborRatio: 0.7,
    materialRatio: 0.1,
    equipmentRatio: 0.2,
    specifications: 'Largeur selon plans, évacuation des déblais',
    isActive: true
  },
  {
    id: 'go-ter-003',
    name: 'Remblai compacté',
    description: 'Remblai en couches de 20cm, compacté mécaniquement',
    unit: 'm³',
    unitPriceCDF: 12000,
    unitPriceUSD: 6.0,
    subCategoryId: 'go-terrassement',
    laborRatio: 0.6,
    materialRatio: 0.2,
    equipmentRatio: 0.2,
    specifications: 'Matériau sélectionné, compactage à 95% OPM',
    isActive: true
  },

  // GROS ŒUVRE - FONDATIONS
  {
    id: 'go-fon-001',
    name: 'Béton de propreté',
    description: 'Béton de propreté dosé à 150kg/m³, épaisseur 5cm',
    unit: 'm²',
    unitPriceCDF: 8500,
    unitPriceUSD: 4.25,
    subCategoryId: 'go-fondations',
    laborRatio: 0.4,
    materialRatio: 0.6,
    equipmentRatio: 0.0,
    specifications: 'Ciment CPJ 32.5, granulats locaux',
    isActive: true
  },
  {
    id: 'go-fon-002',
    name: 'Semelle filante béton armé',
    description: 'Semelle filante en béton armé dosé à 350kg/m³',
    unit: 'm³',
    unitPriceCDF: 285000,
    unitPriceUSD: 142.5,
    subCategoryId: 'go-fondations',
    laborRatio: 0.35,
    materialRatio: 0.55,
    equipmentRatio: 0.1,
    specifications: 'Ferraillage HA 12 et 8, béton C25/30',
    notes: 'Prix incluant coffrage et ferraillage',
    isActive: true
  },
  {
    id: 'go-fon-003',
    name: 'Arase étanche',
    description: 'Arase étanche en mortier hydrofuge + membrane',
    unit: 'm²',
    unitPriceCDF: 12500,
    unitPriceUSD: 6.25,
    subCategoryId: 'go-fondations',
    laborRatio: 0.5,
    materialRatio: 0.5,
    equipmentRatio: 0.0,
    specifications: 'Mortier dosé 400kg/m³ + hydrofuge, membrane bitumineuse',
    isActive: true
  },

  // GROS ŒUVRE - MAÇONNERIE
  {
    id: 'go-mac-001',
    name: 'Mur parpaing 15x20x40',
    description: 'Mur en parpaings creux 15x20x40, mortier 350kg/m³',
    unit: 'm²',
    unitPriceCDF: 28500,
    unitPriceUSD: 14.25,
    subCategoryId: 'go-maconnerie',
    laborRatio: 0.45,
    materialRatio: 0.55,
    equipmentRatio: 0.0,
    specifications: '12.5 parpaings/m², mortier ciment-sable 1:4',
    notes: 'Parpaings fabriqués localement',
    isActive: true
  },
  {
    id: 'go-mac-002',
    name: 'Mur parpaing 20x20x40',
    description: 'Mur en parpaings creux 20x20x40, mortier 350kg/m³',
    unit: 'm²',
    unitPriceCDF: 32500,
    unitPriceUSD: 16.25,
    subCategoryId: 'go-maconnerie',
    laborRatio: 0.45,
    materialRatio: 0.55,
    equipmentRatio: 0.0,
    specifications: '12.5 parpaings/m², mortier ciment-sable 1:4',
    notes: 'Pour murs porteurs',
    isActive: true
  },
  {
    id: 'go-mac-003',
    name: 'Chaînage horizontal béton armé',
    description: 'Chaînage horizontal 15x20cm, béton armé 350kg/m³',
    unit: 'ml',
    unitPriceCDF: 18500,
    unitPriceUSD: 9.25,
    subCategoryId: 'go-maconnerie',
    laborRatio: 0.4,
    materialRatio: 0.5,
    equipmentRatio: 0.1,
    specifications: '4 HA 12 + cadres HA 6 tous les 20cm',
    isActive: true
  },

  // SECOND ŒUVRE - ENDUITS
  {
    id: 'so-end-001',
    name: 'Enduit ciment intérieur',
    description: 'Enduit ciment lissé intérieur, 2 couches',
    unit: 'm²',
    unitPriceCDF: 4500,
    unitPriceUSD: 2.25,
    subCategoryId: 'so-enduits',
    laborRatio: 0.6,
    materialRatio: 0.4,
    equipmentRatio: 0.0,
    specifications: 'Mortier ciment-sable 1:3, finition lissée',
    isActive: true
  },
  {
    id: 'so-end-002',
    name: 'Enduit ciment extérieur',
    description: 'Enduit ciment taloché extérieur, 2 couches',
    unit: 'm²',
    unitPriceCDF: 5500,
    unitPriceUSD: 2.75,
    subCategoryId: 'so-enduits',
    laborRatio: 0.6,
    materialRatio: 0.4,
    equipmentRatio: 0.0,
    specifications: 'Mortier ciment-sable 1:3, finition talochée',
    notes: 'Résistant aux intempéries tropicales',
    isActive: true
  },

  // SECOND ŒUVRE - CARRELAGE
  {
    id: 'so-car-001',
    name: 'Carrelage sol 30x30',
    description: 'Carrelage grès cérame 30x30cm, pose collée',
    unit: 'm²',
    unitPriceCDF: 18500,
    unitPriceUSD: 9.25,
    subCategoryId: 'so-carrelage',
    laborRatio: 0.4,
    materialRatio: 0.6,
    equipmentRatio: 0.0,
    specifications: 'Colle carrelage, joints 2mm, plinthe incluse',
    notes: 'Carrelage importé, qualité standard',
    isActive: true
  },
  {
    id: 'so-car-002',
    name: 'Carrelage mural 20x25',
    description: 'Carrelage faïence 20x25cm, pose collée',
    unit: 'm²',
    unitPriceCDF: 22500,
    unitPriceUSD: 11.25,
    subCategoryId: 'so-carrelage',
    laborRatio: 0.45,
    materialRatio: 0.55,
    equipmentRatio: 0.0,
    specifications: 'Colle carrelage, joints 1.5mm',
    notes: 'Pour salles d\'eau',
    isActive: true
  },

  // SECOND ŒUVRE - PEINTURE
  {
    id: 'so-pei-001',
    name: 'Peinture acrylique intérieure',
    description: 'Peinture acrylique mate, 2 couches sur enduit',
    unit: 'm²',
    unitPriceCDF: 3500,
    unitPriceUSD: 1.75,
    subCategoryId: 'so-peinture',
    laborRatio: 0.5,
    materialRatio: 0.5,
    equipmentRatio: 0.0,
    specifications: 'Sous-couche + 2 couches de finition',
    isActive: true
  },
  {
    id: 'so-pei-002',
    name: 'Peinture glycéro extérieure',
    description: 'Peinture glycérophtalique extérieure, 2 couches',
    unit: 'm²',
    unitPriceCDF: 4500,
    unitPriceUSD: 2.25,
    subCategoryId: 'so-peinture',
    laborRatio: 0.5,
    materialRatio: 0.5,
    equipmentRatio: 0.0,
    specifications: 'Sous-couche antirouille + 2 couches de finition',
    notes: 'Résistante aux UV et à l\'humidité',
    isActive: true
  },

  // TOITURE - CHARPENTE
  {
    id: 'toi-cha-001',
    name: 'Charpente bois résineux',
    description: 'Charpente traditionnelle en bois résineux traité',
    unit: 'm²',
    unitPriceCDF: 45000,
    unitPriceUSD: 22.5,
    subCategoryId: 'toi-charpente',
    laborRatio: 0.5,
    materialRatio: 0.5,
    equipmentRatio: 0.0,
    specifications: 'Bois traité classe 2, section selon calculs',
    notes: 'Bois importé, traitement anti-termites obligatoire',
    isActive: true
  },
  {
    id: 'toi-cha-002',
    name: 'Charpente métallique',
    description: 'Charpente en profilés métalliques galvanisés',
    unit: 'kg',
    unitPriceCDF: 3500,
    unitPriceUSD: 1.75,
    subCategoryId: 'toi-charpente',
    laborRatio: 0.4,
    materialRatio: 0.6,
    equipmentRatio: 0.0,
    specifications: 'Profilés IPE, UPN, cornières selon plans',
    notes: 'Galvanisation à chaud recommandée',
    isActive: true
  },

  // TOITURE - COUVERTURE
  {
    id: 'toi-cou-001',
    name: 'Tôle ondulée galvanisée',
    description: 'Couverture tôle ondulée galvanisée épaisseur 0.32mm',
    unit: 'm²',
    unitPriceCDF: 12500,
    unitPriceUSD: 6.25,
    subCategoryId: 'toi-couverture',
    laborRatio: 0.3,
    materialRatio: 0.7,
    equipmentRatio: 0.0,
    specifications: 'Recouvrement 15cm, fixation tire-fond',
    notes: 'Tôle fabriquée localement',
    isActive: true
  },
  {
    id: 'toi-cou-002',
    name: 'Tuile béton',
    description: 'Couverture tuiles béton, pose sur liteaux',
    unit: 'm²',
    unitPriceCDF: 18500,
    unitPriceUSD: 9.25,
    subCategoryId: 'toi-couverture',
    laborRatio: 0.4,
    materialRatio: 0.6,
    equipmentRatio: 0.0,
    specifications: '10.5 tuiles/m², liteaux 40x27mm',
    notes: 'Tuiles fabriquées localement',
    isActive: true
  }
];

// Données des sous-catégories
export const subCategoriesData: SubCategory[] = [
  // GROS ŒUVRE
  {
    id: 'go-terrassement',
    name: 'Terrassement',
    description: 'Travaux de terrassement et préparation du terrain',
    categoryId: 'gros-oeuvre',
    workItems: workItemsData.filter(item => item.subCategoryId === 'go-terrassement')
  },
  {
    id: 'go-fondations',
    name: 'Fondations',
    description: 'Fondations superficielles et profondes',
    categoryId: 'gros-oeuvre',
    workItems: workItemsData.filter(item => item.subCategoryId === 'go-fondations')
  },
  {
    id: 'go-maconnerie',
    name: 'Maçonnerie',
    description: 'Murs, cloisons et ouvrages en maçonnerie',
    categoryId: 'gros-oeuvre',
    workItems: workItemsData.filter(item => item.subCategoryId === 'go-maconnerie')
  },

  // SECOND ŒUVRE
  {
    id: 'so-enduits',
    name: 'Enduits',
    description: 'Enduits intérieurs et extérieurs',
    categoryId: 'second-oeuvre',
    workItems: workItemsData.filter(item => item.subCategoryId === 'so-enduits')
  },
  {
    id: 'so-carrelage',
    name: 'Carrelage',
    description: 'Revêtements céramiques sols et murs',
    categoryId: 'second-oeuvre',
    workItems: workItemsData.filter(item => item.subCategoryId === 'so-carrelage')
  },
  {
    id: 'so-peinture',
    name: 'Peinture',
    description: 'Peintures intérieures et extérieures',
    categoryId: 'second-oeuvre',
    workItems: workItemsData.filter(item => item.subCategoryId === 'so-peinture')
  },

  // TOITURE
  {
    id: 'toi-charpente',
    name: 'Charpente',
    description: 'Charpentes bois et métalliques',
    categoryId: 'toiture',
    workItems: workItemsData.filter(item => item.subCategoryId === 'toi-charpente')
  },
  {
    id: 'toi-couverture',
    name: 'Couverture',
    description: 'Matériaux de couverture et étanchéité',
    categoryId: 'toiture',
    workItems: workItemsData.filter(item => item.subCategoryId === 'toi-couverture')
  }
];

// Données des catégories principales
export const categoriesData: Category[] = [
  {
    id: 'gros-oeuvre',
    name: 'Gros Œuvre',
    description: 'Travaux de structure : terrassement, fondations, maçonnerie',
    subCategories: subCategoriesData.filter(sub => sub.categoryId === 'gros-oeuvre')
  },
  {
    id: 'second-oeuvre',
    name: 'Second Œuvre',
    description: 'Travaux de finition : enduits, carrelage, peinture',
    subCategories: subCategoriesData.filter(sub => sub.categoryId === 'second-oeuvre')
  },
  {
    id: 'toiture',
    name: 'Toiture',
    description: 'Charpente et couverture',
    subCategories: subCategoriesData.filter(sub => sub.categoryId === 'toiture')
  }
];

// Export par défaut de toutes les données
export const devisDatabase = {
  categories: categoriesData,
  subCategories: subCategoriesData,
  workItems: workItemsData
};

export default devisDatabase;