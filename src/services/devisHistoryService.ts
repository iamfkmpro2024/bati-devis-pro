import { 
  DevisHistoryItem, 
  DevisHistoryFilters, 
  DevisHistoryStats, 
  DevisExportData,
  DevisSortOptions,
  DevisSortField,
  SortDirection
} from '../types/devisHistory';

class DevisHistoryService {
  private readonly STORAGE_KEY = 'bati-devis-history';
  private readonly VERSION = '1.0.0';

  // Récupérer tous les devis
  getAllDevis(): DevisHistoryItem[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return [];
      
      const data = JSON.parse(stored);
      return data.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt),
        validUntil: item.validUntil ? new Date(item.validUntil) : undefined
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des devis:', error);
      return [];
    }
  }

  // Sauvegarder un devis
  saveDevis(devis: Omit<DevisHistoryItem, 'id' | 'createdAt' | 'updatedAt'>): DevisHistoryItem {
    const newDevis: DevisHistoryItem = {
      ...devis,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const allDevis = this.getAllDevis();
    allDevis.push(newDevis);
    this.saveToStorage(allDevis);
    
    return newDevis;
  }

  // Mettre à jour un devis
  updateDevis(id: string, updates: Partial<DevisHistoryItem>): DevisHistoryItem | null {
    const allDevis = this.getAllDevis();
    const index = allDevis.findIndex(d => d.id === id);
    
    if (index === -1) return null;
    
    allDevis[index] = {
      ...allDevis[index],
      ...updates,
      updatedAt: new Date()
    };
    
    this.saveToStorage(allDevis);
    return allDevis[index];
  }

  // Supprimer un devis
  deleteDevis(id: string): boolean {
    const allDevis = this.getAllDevis();
    const filteredDevis = allDevis.filter(d => d.id !== id);
    
    if (filteredDevis.length === allDevis.length) return false;
    
    this.saveToStorage(filteredDevis);
    return true;
  }

  // Récupérer un devis par ID
  getDevisById(id: string): DevisHistoryItem | null {
    const allDevis = this.getAllDevis();
    return allDevis.find(d => d.id === id) || null;
  }

  // Rechercher et filtrer les devis
  searchDevis(filters: DevisHistoryFilters, sortOptions?: DevisSortOptions): DevisHistoryItem[] {
    let devis = this.getAllDevis();

    // Filtrage par recherche textuelle
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      devis = devis.filter(d => 
        d.clientName.toLowerCase().includes(searchTerm) ||
        d.projectTitle.toLowerCase().includes(searchTerm) ||
        d.description?.toLowerCase().includes(searchTerm) ||
        d.notes?.toLowerCase().includes(searchTerm) ||
        d.items.some(item => item.description.toLowerCase().includes(searchTerm))
      );
    }

    // Filtrage par statut
    if (filters.status) {
      devis = devis.filter(d => d.status === filters.status);
    }

    // Filtrage par client
    if (filters.clientId) {
      devis = devis.filter(d => d.clientId === filters.clientId);
    }

    // Filtrage par date
    if (filters.dateFrom) {
      devis = devis.filter(d => d.createdAt >= filters.dateFrom!);
    }
    if (filters.dateTo) {
      devis = devis.filter(d => d.createdAt <= filters.dateTo!);
    }

    // Filtrage par montant
    if (filters.minAmount !== undefined) {
      devis = devis.filter(d => d.totalTTC >= filters.minAmount!);
    }
    if (filters.maxAmount !== undefined) {
      devis = devis.filter(d => d.totalTTC <= filters.maxAmount!);
    }

    // Filtrage par tags
    if (filters.tags && filters.tags.length > 0) {
      devis = devis.filter(d => 
        d.tags && d.tags.some(tag => filters.tags!.includes(tag))
      );
    }

    // Tri
    if (sortOptions) {
      devis = this.sortDevis(devis, sortOptions);
    }

    return devis;
  }

  // Trier les devis
  private sortDevis(devis: DevisHistoryItem[], sortOptions: DevisSortOptions): DevisHistoryItem[] {
    return devis.sort((a, b) => {
      let comparison = 0;
      
      switch (sortOptions.field) {
        case 'createdAt':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case 'updatedAt':
          comparison = a.updatedAt.getTime() - b.updatedAt.getTime();
          break;
        case 'clientName':
          comparison = a.clientName.localeCompare(b.clientName);
          break;
        case 'totalTTC':
          comparison = a.totalTTC - b.totalTTC;
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
      }
      
      return sortOptions.direction === 'desc' ? -comparison : comparison;
    });
  }

  // Obtenir les statistiques
  getDevisStats(): DevisHistoryStats {
    const allDevis = this.getAllDevis();
    
    const stats: DevisHistoryStats = {
      total: allDevis.length,
      brouillon: 0,
      envoye: 0,
      accepte: 0,
      refuse: 0,
      expire: 0,
      totalValueHT: 0,
      totalValueTTC: 0,
      averageValue: 0
    };

    allDevis.forEach(devis => {
      // Compter par statut
      stats[devis.status]++;
      
      // Calculer les totaux
      stats.totalValueHT += devis.totalHT;
      stats.totalValueTTC += devis.totalTTC;
    });

    // Calculer la moyenne
    stats.averageValue = stats.total > 0 ? stats.totalValueTTC / stats.total : 0;

    return stats;
  }

  // Dupliquer un devis
  duplicateDevis(id: string): DevisHistoryItem | null {
    const originalDevis = this.getDevisById(id);
    if (!originalDevis) return null;

    const duplicatedDevis = {
      ...originalDevis,
      projectTitle: `${originalDevis.projectTitle} (Copie)`,
      status: 'brouillon' as const,
      validUntil: undefined
    };

    delete (duplicatedDevis as any).id;
    delete (duplicatedDevis as any).createdAt;
    delete (duplicatedDevis as any).updatedAt;

    return this.saveDevis(duplicatedDevis);
  }

  // Exporter les devis
  exportDevis(filters?: DevisHistoryFilters): string {
    const devis = filters ? this.searchDevis(filters) : this.getAllDevis();
    
    const exportData: DevisExportData = {
      devis,
      exportDate: new Date(),
      version: this.VERSION
    };

    return JSON.stringify(exportData, null, 2);
  }

  // Importer les devis
  importDevis(jsonData: string): boolean {
    try {
      const importData: DevisExportData = JSON.parse(jsonData);
      
      if (!importData.devis || !Array.isArray(importData.devis)) {
        return false;
      }

      const currentDevis = this.getAllDevis();
      const newDevis = importData.devis.map(devis => ({
        ...devis,
        id: this.generateId(), // Nouveau ID pour éviter les conflits
        createdAt: new Date(devis.createdAt),
        updatedAt: new Date(),
        validUntil: devis.validUntil ? new Date(devis.validUntil) : undefined
      }));

      this.saveToStorage([...currentDevis, ...newDevis]);
      return true;
    } catch (error) {
      console.error('Erreur lors de l\'import:', error);
      return false;
    }
  }

  // Obtenir les tags uniques
  getAllTags(): string[] {
    const allDevis = this.getAllDevis();
    const tagsSet = new Set<string>();
    
    allDevis.forEach(devis => {
      if (devis.tags) {
        devis.tags.forEach(tag => tagsSet.add(tag));
      }
    });
    
    return Array.from(tagsSet).sort();
  }

  // Obtenir les clients uniques
  getAllClients(): Array<{ id?: string; name: string }> {
    const allDevis = this.getAllDevis();
    const clientsMap = new Map<string, { id?: string; name: string }>();
    
    allDevis.forEach(devis => {
      const key = devis.clientId || devis.clientName;
      if (!clientsMap.has(key)) {
        clientsMap.set(key, {
          id: devis.clientId,
          name: devis.clientName
        });
      }
    });
    
    return Array.from(clientsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  // Méthodes utilitaires privées
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private saveToStorage(devis: DevisHistoryItem[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(devis));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  }

  // Nettoyer les devis expirés
  cleanExpiredDevis(): number {
    const allDevis = this.getAllDevis();
    const now = new Date();
    const validDevis = allDevis.filter(devis => 
      !devis.validUntil || devis.validUntil > now
    );
    
    const removedCount = allDevis.length - validDevis.length;
    if (removedCount > 0) {
      this.saveToStorage(validDevis);
    }
    
    return removedCount;
  }
}

export const devisHistoryService = new DevisHistoryService();