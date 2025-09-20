import { 
  DevisTemplate, 
  TemplateItem, 
  CreateTemplateRequest, 
  TemplateFilter, 
  TemplateStats,
  ApplyTemplateOptions,
  TemplateCategory,
  PREDEFINED_TEMPLATES
} from '../types/template';
import { Devis, DevisItem } from '../types/devis';

class TemplateService {
  private templates: DevisTemplate[] = [];
  private readonly STORAGE_KEY = 'devis-templates';

  constructor() {
    this.loadTemplates();
    this.initializePredefinedTemplates();
  }

  // ===== GESTION DU STOCKAGE =====

  private loadTemplates(): void {
    try {
      // Vérifier si localStorage est disponible (côté client uniquement)
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.templates = parsed.map((t: any) => ({
            ...t,
            createdAt: new Date(t.createdAt),
            updatedAt: new Date(t.updatedAt)
          }));
        }
      }
    } catch (error) {
      console.warn('Erreur lors du chargement des templates:', error);
      this.templates = [];
    }
  }

  private saveTemplates(): void {
    try {
      // Vérifier si localStorage est disponible (côté client uniquement)
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.templates));
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des templates:', error);
    }
  }

  // ===== INITIALISATION =====

  private initializePredefinedTemplates(): void {
    // Ajouter les templates prédéfinis s'ils n'existent pas
    PREDEFINED_TEMPLATES.forEach((templateData, index) => {
      const existingTemplate = this.templates.find(t => t.name === templateData.name);
      if (!existingTemplate) {
        const template: DevisTemplate = {
          id: `predefined-${index + 1}`,
          name: templateData.name!,
          description: templateData.description!,
          category: templateData.category!,
          tags: templateData.tags!,
          items: this.generateDefaultItems(templateData.category!),
          currency: templateData.currency!,
          taxRate: templateData.taxRate!,
          isPublic: true,
          createdBy: 'system',
          createdAt: new Date(),
          updatedAt: new Date(),
          usageCount: 0,
          defaultProject: templateData.defaultProject
        };
        this.templates.push(template);
      }
    });
    this.saveTemplates();
  }

  private generateDefaultItems(category: TemplateCategory): TemplateItem[] {
    const baseItems: Record<TemplateCategory, TemplateItem[]> = {
      residential: [
        {
          id: 'res-1',
          workItemId: 'foundation-work',
          name: 'Fondations et terrassement',
          description: 'Excavation et coulage des fondations',
          unit: 'm³',
          unitPriceCDF: 45000,
          unitPriceUSD: 18,
          defaultQuantity: 50,
          categoryName: 'Gros œuvre',
          subCategoryName: 'Fondations',
          isOptional: false
        },
        {
          id: 'res-2',
          workItemId: 'masonry-work',
          name: 'Maçonnerie et élévation',
          description: 'Construction des murs porteurs',
          unit: 'm²',
          unitPriceCDF: 25000,
          unitPriceUSD: 10,
          defaultQuantity: 200,
          categoryName: 'Gros œuvre',
          subCategoryName: 'Maçonnerie',
          isOptional: false
        },
        {
          id: 'res-3',
          workItemId: 'roofing-work',
          name: 'Charpente et couverture',
          description: 'Structure de toit et couverture',
          unit: 'm²',
          unitPriceCDF: 35000,
          unitPriceUSD: 14,
          defaultQuantity: 180,
          categoryName: 'Couverture',
          subCategoryName: 'Charpente',
          isOptional: false
        }
      ],
      commercial: [
        {
          id: 'com-1',
          workItemId: 'office-partition',
          name: 'Cloisons de bureau',
          description: 'Cloisons modulaires pour espaces de travail',
          unit: 'm²',
          unitPriceCDF: 15000,
          unitPriceUSD: 6,
          defaultQuantity: 100,
          categoryName: 'Aménagement',
          subCategoryName: 'Cloisons',
          isOptional: false
        },
        {
          id: 'com-2',
          workItemId: 'suspended-ceiling',
          name: 'Faux plafond suspendu',
          description: 'Plafond suspendu avec éclairage intégré',
          unit: 'm²',
          unitPriceCDF: 12000,
          unitPriceUSD: 5,
          defaultQuantity: 150,
          categoryName: 'Finitions',
          subCategoryName: 'Plafonds',
          isOptional: true
        }
      ],
      industrial: [
        {
          id: 'ind-1',
          workItemId: 'steel-structure',
          name: 'Structure métallique',
          description: 'Charpente métallique industrielle',
          unit: 'tonne',
          unitPriceCDF: 2500000,
          unitPriceUSD: 1000,
          defaultQuantity: 10,
          categoryName: 'Structure',
          subCategoryName: 'Métallique',
          isOptional: false
        }
      ],
      renovation: [
        {
          id: 'ren-1',
          workItemId: 'demolition-work',
          name: 'Démolition et dépose',
          description: 'Démolition des éléments existants',
          unit: 'm²',
          unitPriceCDF: 8000,
          unitPriceUSD: 3,
          defaultQuantity: 80,
          categoryName: 'Démolition',
          subCategoryName: 'Dépose',
          isOptional: false
        },
        {
          id: 'ren-2',
          workItemId: 'renovation-painting',
          name: 'Peinture de rénovation',
          description: 'Préparation et peinture des surfaces',
          unit: 'm²',
          unitPriceCDF: 5000,
          unitPriceUSD: 2,
          defaultQuantity: 120,
          categoryName: 'Finitions',
          subCategoryName: 'Peinture',
          isOptional: true
        }
      ],
      infrastructure: [
        {
          id: 'inf-1',
          workItemId: 'road-construction',
          name: 'Construction de voirie',
          description: 'Terrassement et revêtement routier',
          unit: 'ml',
          unitPriceCDF: 150000,
          unitPriceUSD: 60,
          defaultQuantity: 500,
          categoryName: 'Voirie',
          subCategoryName: 'Construction',
          isOptional: false
        }
      ],
      custom: []
    };

    return baseItems[category] || [];
  }

  // ===== CRUD OPERATIONS =====

  /**
   * Crée un nouveau template
   */
  async createTemplate(request: CreateTemplateRequest): Promise<DevisTemplate> {
    const template: DevisTemplate = {
      id: `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...request,
      items: request.items.map((item, index) => ({
        ...item,
        id: `item-${Date.now()}-${index}`
      })),
      createdBy: 'user', // À remplacer par l'ID utilisateur réel
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0
    };

    this.templates.push(template);
    this.saveTemplates();
    return template;
  }

  /**
   * Récupère tous les templates avec filtres optionnels
   */
  async getTemplates(filter?: TemplateFilter): Promise<DevisTemplate[]> {
    let filtered = [...this.templates];

    if (filter) {
      if (filter.category) {
        filtered = filtered.filter(t => t.category === filter.category);
      }
      
      if (filter.tags && filter.tags.length > 0) {
        filtered = filtered.filter(t => 
          filter.tags!.some(tag => t.tags.includes(tag))
        );
      }
      
      if (filter.searchTerm) {
        const searchLower = filter.searchTerm.toLowerCase();
        filtered = filtered.filter(t => 
          t.name.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower) ||
          t.tags.some(tag => tag.toLowerCase().includes(searchLower))
        );
      }
      
      if (filter.isPublic !== undefined) {
        filtered = filtered.filter(t => t.isPublic === filter.isPublic);
      }
      
      if (filter.createdBy) {
        filtered = filtered.filter(t => t.createdBy === filter.createdBy);
      }
      
      if (filter.minUsageCount !== undefined) {
        filtered = filtered.filter(t => t.usageCount >= filter.minUsageCount!);
      }
    }

    // Trier par usage puis par date de création
    return filtered.sort((a, b) => {
      if (a.usageCount !== b.usageCount) {
        return b.usageCount - a.usageCount;
      }
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
  }

  /**
   * Récupère un template par son ID
   */
  async getTemplateById(id: string): Promise<DevisTemplate | null> {
    return this.templates.find(t => t.id === id) || null;
  }

  /**
   * Met à jour un template
   */
  async updateTemplate(id: string, updates: Partial<DevisTemplate>): Promise<DevisTemplate | null> {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return null;

    this.templates[index] = {
      ...this.templates[index],
      ...updates,
      updatedAt: new Date()
    };

    this.saveTemplates();
    return this.templates[index];
  }

  /**
   * Supprime un template
   */
  async deleteTemplate(id: string): Promise<boolean> {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return false;

    this.templates.splice(index, 1);
    this.saveTemplates();
    return true;
  }

  // ===== APPLICATION DE TEMPLATES =====

  /**
   * Applique un template à un devis
   */
  async applyTemplate(devis: Devis, options: ApplyTemplateOptions): Promise<Devis> {
    const template = await this.getTemplateById(options.templateId);
    if (!template) {
      throw new Error('Template non trouvé');
    }

    // Incrémenter le compteur d'usage
    await this.updateTemplate(template.id, { 
      usageCount: template.usageCount + 1 
    });

    const updatedDevis: Devis = { ...devis };

    // Appliquer les informations client si demandé
    if (options.overrideClient && template.defaultClient) {
      if (template.defaultClient.name) updatedDevis.clientName = template.defaultClient.name;
      if (template.defaultClient.email) updatedDevis.clientEmail = template.defaultClient.email;
      if (template.defaultClient.phone) updatedDevis.clientPhone = template.defaultClient.phone;
      if (template.defaultClient.address) updatedDevis.clientAddress = template.defaultClient.address;
    }

    // Appliquer les informations projet si demandé
    if (options.overrideProject && template.defaultProject) {
      if (template.defaultProject.name) updatedDevis.projectName = template.defaultProject.name;
      if (template.defaultProject.description) updatedDevis.projectDescription = template.defaultProject.description;
      if (template.defaultProject.location) updatedDevis.projectLocation = template.defaultProject.location;
    }

    // Appliquer les éléments sélectionnés
    const itemsToAdd = template.items.filter(item => {
      if (options.selectedItems) {
        return options.selectedItems.includes(item.id);
      }
      return !item.isOptional; // Par défaut, inclure tous les éléments non optionnels
    });

    const newDevisItems: DevisItem[] = itemsToAdd.map(templateItem => {
      const quantity = options.customQuantities?.[templateItem.id] || templateItem.defaultQuantity;
      
      return {
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        workItemId: templateItem.workItemId,
        name: templateItem.name,
        description: templateItem.description,
        unit: templateItem.unit,
        unitPriceCDF: templateItem.unitPriceCDF,
        unitPriceUSD: templateItem.unitPriceUSD,
        quantity,
        categoryName: templateItem.categoryName,
        subCategoryName: templateItem.subCategoryName
      };
    });

    // Ajouter les nouveaux éléments
    updatedDevis.items = [...updatedDevis.items, ...newDevisItems];

    // Appliquer la configuration du template
    updatedDevis.currency = template.currency;
    updatedDevis.taxRate = template.taxRate;
    if (template.discountRate) {
      updatedDevis.discountRate = template.discountRate;
    }

    updatedDevis.updatedAt = new Date();

    return updatedDevis;
  }

  // ===== STATISTIQUES =====

  /**
   * Récupère les statistiques des templates
   */
  async getTemplateStats(): Promise<TemplateStats> {
    const templates = await this.getTemplates();
    
    const categoryBreakdown = templates.reduce((acc, template) => {
      acc[template.category] = (acc[template.category] || 0) + 1;
      return acc;
    }, {} as Record<any, number>);

    const mostUsedTemplates = templates
      .filter(t => t.usageCount > 0)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 5)
      .map(t => ({
        id: t.id,
        name: t.name,
        usageCount: t.usageCount
      }));

    const recentTemplates = templates
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5)
      .map(t => ({
        id: t.id,
        name: t.name,
        createdAt: t.createdAt
      }));

    return {
      totalTemplates: templates.length,
      publicTemplates: templates.filter(t => t.isPublic).length,
      privateTemplates: templates.filter(t => !t.isPublic).length,
      categoryBreakdown,
      mostUsedTemplates,
      recentTemplates
    };
  }

  // ===== UTILITAIRES =====

  /**
   * Crée un template à partir d'un devis existant
   */
  async createTemplateFromDevis(
    devis: Devis, 
    templateData: Omit<CreateTemplateRequest, 'items'>
  ): Promise<DevisTemplate> {
    const templateItems: Omit<TemplateItem, 'id'>[] = devis.items.map(item => ({
      workItemId: item.workItemId,
      name: item.name,
      description: item.description,
      unit: item.unit,
      unitPriceCDF: item.unitPriceCDF,
      unitPriceUSD: item.unitPriceUSD,
      defaultQuantity: item.quantity,
      categoryName: item.categoryName,
      subCategoryName: item.subCategoryName,
      isOptional: false
    }));

    return this.createTemplate({
      ...templateData,
      items: templateItems,
      defaultClient: {
        name: devis.clientName,
        email: devis.clientEmail,
        phone: devis.clientPhone,
        address: devis.clientAddress
      },
      defaultProject: {
        name: devis.projectName,
        description: devis.projectDescription,
        location: devis.projectLocation
      }
    });
  }
}

export const templateService = new TemplateService();