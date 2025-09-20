import { DevisItem } from './devis';

// Type pour un template de devis
export interface DevisTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  tags: string[];
  
  // Informations par défaut
  defaultClient?: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
  };
  
  defaultProject?: {
    name?: string;
    description?: string;
    location?: string;
  };
  
  // Éléments pré-configurés
  items: TemplateItem[];
  
  // Configuration
  currency: 'CDF' | 'USD' | 'BOTH';
  taxRate: number;
  discountRate?: number;
  
  // Métadonnées
  isPublic: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  usageCount: number;
  
  // Conditions par défaut
  defaultConditions?: {
    validityDays?: number;
    paymentTerms?: string;
    warranty?: string;
    notes?: string;
  };
}

// Type pour un élément de template
export interface TemplateItem {
  id: string;
  workItemId: string;
  name: string;
  description: string;
  unit: string;
  unitPriceCDF: number;
  unitPriceUSD?: number;
  defaultQuantity: number;
  categoryName: string;
  subCategoryName: string;
  isOptional: boolean; // L'utilisateur peut choisir d'inclure ou non
  notes?: string;
}

// Catégories de templates
export type TemplateCategory = 
  | 'residential' // Résidentiel
  | 'commercial' // Commercial
  | 'industrial' // Industriel
  | 'renovation' // Rénovation
  | 'infrastructure' // Infrastructure
  | 'custom'; // Personnalisé

// Interface pour créer un template
export interface CreateTemplateRequest {
  name: string;
  description: string;
  category: TemplateCategory;
  tags: string[];
  items: Omit<TemplateItem, 'id'>[];
  currency: 'CDF' | 'USD' | 'BOTH';
  taxRate: number;
  discountRate?: number;
  isPublic: boolean;
  defaultClient?: DevisTemplate['defaultClient'];
  defaultProject?: DevisTemplate['defaultProject'];
  defaultConditions?: DevisTemplate['defaultConditions'];
}

// Interface pour les filtres de templates
export interface TemplateFilter {
  category?: TemplateCategory;
  tags?: string[];
  searchTerm?: string;
  isPublic?: boolean;
  createdBy?: string;
  minUsageCount?: number;
}

// Interface pour les statistiques de templates
export interface TemplateStats {
  totalTemplates: number;
  publicTemplates: number;
  privateTemplates: number;
  categoryBreakdown: Record<TemplateCategory, number>;
  mostUsedTemplates: Array<{
    id: string;
    name: string;
    usageCount: number;
  }>;
  recentTemplates: Array<{
    id: string;
    name: string;
    createdAt: Date;
  }>;
}

// Interface pour l'application d'un template
export interface ApplyTemplateOptions {
  templateId: string;
  overrideClient?: boolean;
  overrideProject?: boolean;
  selectedItems?: string[]; // IDs des éléments à inclure
  customQuantities?: Record<string, number>; // Quantités personnalisées
}

// Templates prédéfinis pour différents types de projets
export const PREDEFINED_TEMPLATES: Partial<DevisTemplate>[] = [
  {
    name: 'Villa Moderne Standard',
    description: 'Template pour une villa moderne de 150-200m²',
    category: 'residential',
    tags: ['villa', 'moderne', 'standard'],
    currency: 'BOTH',
    taxRate: 16,
    defaultProject: {
      name: 'Construction Villa Moderne',
      description: 'Construction d\'une villa moderne avec finitions standard'
    }
  },
  {
    name: 'Rénovation Appartement',
    description: 'Template pour la rénovation complète d\'un appartement',
    category: 'renovation',
    tags: ['appartement', 'rénovation', 'intérieur'],
    currency: 'BOTH',
    taxRate: 16,
    defaultProject: {
      name: 'Rénovation Appartement',
      description: 'Rénovation complète avec mise aux normes'
    }
  },
  {
    name: 'Bureau Commercial',
    description: 'Template pour l\'aménagement d\'un bureau commercial',
    category: 'commercial',
    tags: ['bureau', 'commercial', 'aménagement'],
    currency: 'BOTH',
    taxRate: 16,
    defaultProject: {
      name: 'Aménagement Bureau Commercial',
      description: 'Aménagement complet d\'un espace de bureau'
    }
  }
];

// Utilitaires pour les templates
export const TEMPLATE_CATEGORIES: Record<TemplateCategory, { label: string; icon: string; description: string }> = {
  residential: {
    label: 'Résidentiel',
    icon: '🏠',
    description: 'Maisons, villas, appartements'
  },
  commercial: {
    label: 'Commercial',
    icon: '🏢',
    description: 'Bureaux, magasins, restaurants'
  },
  industrial: {
    label: 'Industriel',
    icon: '🏭',
    description: 'Usines, entrepôts, ateliers'
  },
  renovation: {
    label: 'Rénovation',
    icon: '🔨',
    description: 'Rénovation et réhabilitation'
  },
  infrastructure: {
    label: 'Infrastructure',
    icon: '🛣️',
    description: 'Routes, ponts, réseaux'
  },
  custom: {
    label: 'Personnalisé',
    icon: '⚙️',
    description: 'Templates personnalisés'
  }
};