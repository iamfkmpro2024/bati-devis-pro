// Types pour le système de devis BatiDevis RDC
// Basé sur le bordereau de prix congolais

export interface Category {
  id: string;
  name: string;
  description: string;
  subCategories: SubCategory[];
}

export interface SubCategory {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  workItems: WorkItem[];
}

export interface WorkItem {
  id: string;
  name: string;
  description: string;
  unit: string; // m², m³, pièce, ml, kg, etc.
  unitPriceCDF: number; // Prix unitaire en Francs Congolais
  unitPriceUSD?: number; // Prix unitaire en USD (optionnel)
  subCategoryId: string;
  
  // Métadonnées pour le contexte RDC
  laborRatio?: number; // Pourcentage de main d'œuvre (0-1)
  materialRatio?: number; // Pourcentage de matériaux (0-1)
  equipmentRatio?: number; // Pourcentage d'équipement (0-1)
  
  // Informations techniques
  specifications?: string; // Spécifications techniques
  notes?: string; // Notes particulières pour la RDC
  isActive: boolean; // Permet de désactiver des éléments obsolètes
}

// Types pour les devis générés
export interface DevisItem {
  id: string;
  workItemId: string;
  workItem: WorkItem;
  quantity: number;
  unitPrice: number; // Prix unitaire appliqué (peut être modifié)
  totalPrice: number; // quantity * unitPrice
  notes?: string; // Notes spécifiques à cette ligne de devis
}

export interface Devis {
  id: string;
  title: string;
  description?: string;
  clientName: string;
  clientContact?: string;
  projectLocation: string;
  
  // Dates
  createdAt: Date;
  updatedAt: Date;
  validUntil?: Date;
  
  // Éléments du devis
  items: DevisItem[];
  
  // Totaux
  subtotalCDF: number; // Sous-total en CDF
  subtotalUSD: number; // Sous-total en USD
  
  // Remises et majorations
  discountRate: number; // Taux de remise en pourcentage (0-100)
  discountAmount: number; // Montant de la remise
  surchargeRate: number; // Taux de majoration en pourcentage (0-100)
  surchargeAmount: number; // Montant de la majoration
  
  // TVA
  tvaRate: number; // Taux de TVA (16% en RDC)
  tvaCDF: number; // Montant TVA en CDF
  tvaUSD: number; // Montant TVA en USD
  
  // Totaux finaux
  totalCDF: number; // Total TTC en CDF
  totalUSD: number; // Total TTC en USD
  
  // Configuration
  currency: 'CDF' | 'USD' | 'BOTH'; // Devise d'affichage
  exchangeRate: number; // Taux de change USD/CDF utilisé
  
  // Statut
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
}

// Types pour les filtres et recherche
export interface DevisFilter {
  categoryIds?: string[];
  subCategoryIds?: string[];
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  currency?: 'CDF' | 'USD';
  isActive?: boolean;
}

// Types pour les statistiques
export interface DevisStats {
  totalDevis: number;
  totalValueCDF: number;
  totalValueUSD: number;
  averageDevisCDF: number;
  averageDevisUSD: number;
  statusBreakdown: Record<Devis['status'], number>;
  topCategories: Array<{
    categoryId: string;
    categoryName: string;
    count: number;
    totalValue: number;
  }>;
}

// Types utilitaires
export type Currency = 'CDF' | 'USD';
export type DevisStatus = Devis['status'];
export type WorkItemUnit = 'm²' | 'm³' | 'pièce' | 'ml' | 'kg' | 'tonne' | 'sac' | 'litre' | 'forfait';