// Service d'accès aux données pour BatiDevis RDC
// Fournit une interface pour accéder aux données du bordereau de prix

import { 
  Category, 
  SubCategory, 
  WorkItem, 
  Devis, 
  DevisItem, 
  DevisFilter,
  DevisStats,
  Currency 
} from '../types/devis';
import { devisDatabase } from '../data/devis-data';
import { CURRENCIES, EXCHANGE_RATES, TAX_RATES } from '../config/constants';

class DevisService {
  // ===== GESTION DES CATÉGORIES =====
  
  /**
   * Récupère toutes les catégories avec leurs sous-catégories
   */
  getCategories(): Category[] {
    return devisDatabase.categories;
  }

  /**
   * Récupère une catégorie par son ID
   */
  getCategoryById(categoryId: string): Category | undefined {
    return devisDatabase.categories.find(cat => cat.id === categoryId);
  }

  /**
   * Récupère toutes les sous-catégories d'une catégorie
   */
  getSubCategoriesByCategory(categoryId: string): SubCategory[] {
    return devisDatabase.subCategories.filter(sub => sub.categoryId === categoryId);
  }

  /**
   * Récupère une sous-catégorie par son ID
   */
  getSubCategoryById(subCategoryId: string): SubCategory | undefined {
    return devisDatabase.subCategories.find(sub => sub.id === subCategoryId);
  }

  // ===== GESTION DES ÉLÉMENTS DE TRAVAUX =====

  /**
   * Récupère tous les éléments de travaux actifs
   */
  getWorkItems(): WorkItem[] {
    return devisDatabase.workItems.filter(item => item.isActive);
  }

  /**
   * Récupère un élément de travail par son ID
   */
  getWorkItemById(workItemId: string): WorkItem | undefined {
    return devisDatabase.workItems.find(item => item.id === workItemId);
  }

  /**
   * Récupère les éléments de travaux d'une sous-catégorie
   */
  getWorkItemsBySubCategory(subCategoryId: string): WorkItem[] {
    return devisDatabase.workItems.filter(
      item => item.subCategoryId === subCategoryId && item.isActive
    );
  }

  /**
   * Recherche d'éléments de travaux avec filtres
   */
  searchWorkItems(filter: DevisFilter): WorkItem[] {
    let items = this.getWorkItems();

    // Filtre par catégories
    if (filter.categoryIds && filter.categoryIds.length > 0) {
      const subCategoryIds = devisDatabase.subCategories
        .filter(sub => filter.categoryIds!.includes(sub.categoryId))
        .map(sub => sub.id);
      items = items.filter(item => subCategoryIds.includes(item.subCategoryId));
    }

    // Filtre par sous-catégories
    if (filter.subCategoryIds && filter.subCategoryIds.length > 0) {
      items = items.filter(item => filter.subCategoryIds!.includes(item.subCategoryId));
    }

    // Filtre par terme de recherche
    if (filter.searchTerm) {
      const searchTerm = filter.searchTerm.toLowerCase();
      items = items.filter(item => 
        item.name.toLowerCase().includes(searchTerm) ||
        item.description.toLowerCase().includes(searchTerm) ||
        (item.specifications && item.specifications.toLowerCase().includes(searchTerm))
      );
    }

    // Filtre par prix
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      const currency = filter.currency || 'CDF';
      items = items.filter(item => {
        const price = currency === 'USD' ? item.unitPriceUSD || 0 : item.unitPriceCDF;
        const minOk = filter.minPrice === undefined || price >= filter.minPrice;
        const maxOk = filter.maxPrice === undefined || price <= filter.maxPrice;
        return minOk && maxOk;
      });
    }

    return items;
  }

  // ===== GESTION DES DEVIS =====

  /**
   * Crée un nouveau devis vide
   */
  createNewDevis(
    title: string,
    clientName: string,
    projectLocation: string,
    currency: Currency = 'CDF'
  ): Devis {
    const now = new Date();
    const validUntil = new Date();
    validUntil.setMonth(validUntil.getMonth() + 1); // Valide 1 mois

    return {
      id: this.generateDevisId(),
      title,
      clientName,
      projectLocation,
      createdAt: now,
      updatedAt: now,
      validUntil,
      items: [],
      subtotalCDF: 0,
      subtotalUSD: 0,
      discountRate: 0,
      discountAmount: 0,
      surchargeRate: 0,
      surchargeAmount: 0,
      tvaRate: TAX_RATES.TVA,
      tvaCDF: 0,
      tvaUSD: 0,
      totalCDF: 0,
      totalUSD: 0,
      currency,
      exchangeRate: EXCHANGE_RATES.USD_TO_CDF,
      status: 'draft'
    };
  }

  /**
   * Ajoute un élément au devis
   */
  addItemToDevis(devis: Devis, workItemId: string, quantity: number): Devis {
    try {
      const workItem = this.getWorkItemById(workItemId);
      if (!workItem) {
        console.error(`Élément de travail non trouvé: ${workItemId}`);
        throw new Error(`Élément de travail non trouvé: ${workItemId}`);
      }

      if (quantity <= 0) {
        throw new Error('La quantité doit être supérieure à zéro');
      }

      const devisItem: DevisItem = {
        id: this.generateDevisItemId(),
        workItemId,
        workItem,
        quantity,
        unitPrice: workItem.unitPriceCDF,
        totalPrice: quantity * workItem.unitPriceCDF
      };

      const updatedDevis = {
        ...devis,
        items: [...devis.items, devisItem],
        updatedAt: new Date()
      };

      return this.recalculateDevis(updatedDevis);
    } catch (error) {
      console.error('Erreur lors de l\'ajout d\'un élément au devis:', error);
      throw error;
    }
  }

  /**
   * Met à jour la quantité d'un élément du devis
   */
  updateDevisItemQuantity(devis: Devis, itemId: string, quantity: number): Devis {
    try {
      if (quantity <= 0) {
        throw new Error('La quantité doit être supérieure à zéro');
      }

      const itemExists = devis.items.some(item => item.id === itemId);
      if (!itemExists) {
        throw new Error(`Élément de devis non trouvé: ${itemId}`);
      }

      const updatedItems = devis.items.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            quantity,
            totalPrice: quantity * item.unitPrice
          };
        }
        return item;
      });

      const updatedDevis = {
        ...devis,
        items: updatedItems,
        updatedAt: new Date()
      };

      return this.recalculateDevis(updatedDevis);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la quantité:', error);
      throw error;
    }
  }

  /**
   * Supprime un élément du devis
   */
  removeItemFromDevis(devis: Devis, itemId: string): Devis {
    try {
      const itemExists = devis.items.some(item => item.id === itemId);
      if (!itemExists) {
        console.warn(`Tentative de suppression d'un élément inexistant: ${itemId}`);
      }

      const updatedItems = devis.items.filter(item => item.id !== itemId);
      
      const updatedDevis = {
        ...devis,
        items: updatedItems,
        updatedAt: new Date()
      };

      return this.recalculateDevis(updatedDevis);
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'élément:', error);
      throw error;
    }
  }

  /**
   * Recalcule les totaux du devis avec remises et majorations
   */
  private recalculateDevis(devis: Devis): Devis {
    // Calcul du sous-total
    const subtotalCDF = devis.items.reduce((sum, item) => sum + item.totalPrice, 0);
    const subtotalUSD = subtotalCDF / devis.exchangeRate;
    
    // Application des remises
    const discountAmount = subtotalCDF * (devis.discountRate / 100);
    const afterDiscountCDF = subtotalCDF - discountAmount;
    const afterDiscountUSD = afterDiscountCDF / devis.exchangeRate;
    
    // Application des majorations
    const surchargeAmount = afterDiscountCDF * (devis.surchargeRate / 100);
    const afterSurchargeCDF = afterDiscountCDF + surchargeAmount;
    const afterSurchargeUSD = afterSurchargeCDF / devis.exchangeRate;
    
    // Calcul de la TVA sur le montant après remises et majorations
    const tvaCDF = afterSurchargeCDF * devis.tvaRate;
    const tvaUSD = afterSurchargeUSD * devis.tvaRate;
    
    // Calcul des totaux finaux
    const totalCDF = afterSurchargeCDF + tvaCDF;
    const totalUSD = afterSurchargeUSD + tvaUSD;

    return {
      ...devis,
      subtotalCDF,
      subtotalUSD,
      discountAmount,
      surchargeAmount,
      tvaCDF,
      tvaUSD,
      totalCDF,
      totalUSD
    };
  }

  // ===== UTILITAIRES DE CONVERSION =====

  /**
   * Convertit un prix de CDF vers USD
   */
  convertCDFToUSD(amountCDF: number, exchangeRate?: number): number {
    const rate = exchangeRate || EXCHANGE_RATES.USD_TO_CDF;
    return amountCDF / rate;
  }

  /**
   * Convertit un prix de USD vers CDF
   */
  convertUSDToCDF(amountUSD: number, exchangeRate?: number): number {
    const rate = exchangeRate || EXCHANGE_RATES.USD_TO_CDF;
    return amountUSD * rate;
  }

  /**
   * Formate un montant selon la devise
   */
  formatCurrency(amount: number, currency: Currency): string {
    // Vérifier que amount est un nombre valide
    if (typeof amount !== 'number' || isNaN(amount)) {
      amount = 0;
    }
    
    const currencyConfig = CURRENCIES[currency];
    return `${currencyConfig.symbol}${amount.toLocaleString('fr-FR', {
      minimumFractionDigits: currencyConfig.decimals,
      maximumFractionDigits: currencyConfig.decimals
    })}`;
  }

  // ===== STATISTIQUES =====

  /**
   * Calcule les statistiques d'une liste de devis
   */
  calculateStats(devisList: Devis[]): DevisStats {
    const totalDevis = devisList.length;
    const totalValueCDF = devisList.reduce((sum, devis) => sum + devis.totalCDF, 0);
    const totalValueUSD = devisList.reduce((sum, devis) => sum + devis.totalUSD, 0);
    
    const averageDevisCDF = totalDevis > 0 ? totalValueCDF / totalDevis : 0;
    const averageDevisUSD = totalDevis > 0 ? totalValueUSD / totalDevis : 0;

    // Répartition par statut
    const statusBreakdown = devisList.reduce((acc, devis) => {
      acc[devis.status] = (acc[devis.status] || 0) + 1;
      return acc;
    }, {} as Record<Devis['status'], number>);

    // Top catégories (basé sur les éléments des devis)
    const categoryStats = new Map<string, { name: string; count: number; totalValue: number }>();
    
    devisList.forEach(devis => {
      devis.items.forEach(item => {
        const subCategory = this.getSubCategoryById(item.workItem.subCategoryId);
        if (subCategory) {
          const category = this.getCategoryById(subCategory.categoryId);
          if (category) {
            const existing = categoryStats.get(category.id) || { 
              name: category.name, 
              count: 0, 
              totalValue: 0 
            };
            existing.count += 1;
            existing.totalValue += item.totalPrice;
            categoryStats.set(category.id, existing);
          }
        }
      });
    });

    const topCategories = Array.from(categoryStats.entries())
      .map(([categoryId, stats]) => ({
        categoryId,
        categoryName: stats.name,
        count: stats.count,
        totalValue: stats.totalValue
      }))
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5);

    return {
      totalDevis,
      totalValueCDF,
      totalValueUSD,
      averageDevisCDF,
      averageDevisUSD,
      statusBreakdown,
      topCategories
    };
  }

  // ===== MÉTHODES PRIVÉES =====

  private generateDevisId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `DEV-${timestamp}-${random}`.toUpperCase();
  }

  private generateDevisItemId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 3);
    return `ITEM-${timestamp}-${random}`.toUpperCase();
  }
}

// Instance singleton du service
export const devisService = new DevisService();
export default devisService;