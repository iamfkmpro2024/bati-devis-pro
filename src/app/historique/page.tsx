'use client';

import { useState, useEffect } from 'react';
import { DevisHistoryItem, DevisHistoryFilters, DevisHistoryStats, DevisSortOptions } from '../../types/devisHistory';
import { devisHistoryService } from '../../services/devisHistoryService';
import { useNotifications } from '../../components/ToastNotification';
import { FadeIn, SlideIn, AnimatedCard } from '../../components/AnimatedComponents';
import DevisHistoryFiltersComponent from '../../components/DevisHistoryFilters';
import DevisHistoryList from '../../components/DevisHistoryList';

export default function HistoriquePage() {
  const { addNotification } = useNotifications();
  const [devis, setDevis] = useState<DevisHistoryItem[]>([]);
  const [filteredDevis, setFilteredDevis] = useState<DevisHistoryItem[]>([]);
  const [stats, setStats] = useState<DevisHistoryStats>({
    total: 0,
    brouillon: 0,
    envoye: 0,
    accepte: 0,
    refuse: 0,
    expire: 0,
    totalValueHT: 0,
    totalValueTTC: 0,
    averageValue: 0
  });

  const [filters, setFilters] = useState<DevisHistoryFilters>({});
  const [sortOptions, setSortOptions] = useState<DevisSortOptions>({
    field: 'createdAt',
    direction: 'desc'
  });

  const [showViewer, setShowViewer] = useState(false);
  const [viewingDevis, setViewingDevis] = useState<DevisHistoryItem | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [devis, filters, sortOptions]);

  const loadData = () => {
    const allDevis = devisHistoryService.getAllDevis();
    const devisStats = devisHistoryService.getDevisStats();
    
    setDevis(allDevis);
    setStats(devisStats);
  };

  const applyFiltersAndSort = () => {
    const filtered = devisHistoryService.searchDevis(filters, sortOptions);
    setFilteredDevis(filtered);
  };

  const handleFiltersChange = (newFilters: DevisHistoryFilters) => {
    setFilters(newFilters);
  };

  const handleSortChange = (newSortOptions: DevisSortOptions) => {
    setSortOptions(newSortOptions);
  };

  const handleResetFilters = () => {
    setFilters({});
    setSortOptions({
      field: 'createdAt',
      direction: 'desc'
    });
  };

  const handleViewDevis = (devis: DevisHistoryItem) => {
    setViewingDevis(devis);
    setShowViewer(true);
  };

  const handleEditDevis = (devis: DevisHistoryItem) => {
    // Rediriger vers la page de création/édition de devis
    // Pour l'instant, on affiche une notification
    addNotification('Fonctionnalité d\'édition en cours de développement', 'info');
  };

  const handleExportFiltered = () => {
    try {
      const exportData = devisHistoryService.exportDevis(filters);
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `devis-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addNotification('Export réalisé avec succès', 'success');
    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
      addNotification('Erreur lors de l\'export', 'error');
    }
  };

  const handleImportDevis = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const success = devisHistoryService.importDevis(content);
        if (success) {
          addNotification('Import réalisé avec succès', 'success');
          loadData();
        } else {
          addNotification('Erreur lors de l\'import: format invalide', 'error');
        }
      } catch (error) {
        console.error('Erreur lors de l\'import:', error);
        addNotification('Erreur lors de l\'import du fichier', 'error');
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  const handleCleanExpired = () => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer tous les devis expirés ?')) {
      return;
    }

    try {
      const removedCount = devisHistoryService.cleanExpiredDevis();
      if (removedCount > 0) {
        addNotification(`${removedCount} devis expirés supprimés`, 'success');
        loadData();
      } else {
        addNotification('Aucun devis expiré trouvé', 'info');
      }
    } catch (error) {
      console.error('Erreur lors du nettoyage:', error);
      addNotification('Erreur lors du nettoyage', 'error');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  if (showViewer && viewingDevis) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <button
              onClick={() => setShowViewer(false)}
              className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Retour à l'historique
            </button>
          </div>
          
          {/* Affichage détaillé du devis */}
          <AnimatedCard className="p-8">
            <div className="border-b pb-6 mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {viewingDevis.projectTitle}
              </h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div><span className="font-medium">Client:</span> {viewingDevis.clientName}</div>
                <div><span className="font-medium">Email:</span> {viewingDevis.clientEmail || 'Non renseigné'}</div>
                <div><span className="font-medium">Téléphone:</span> {viewingDevis.clientPhone || 'Non renseigné'}</div>
                <div><span className="font-medium">Statut:</span> {viewingDevis.status}</div>
              </div>
            </div>

            {viewingDevis.description && (
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700">{viewingDevis.description}</p>
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Éléments du devis</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quantité
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Prix unitaire
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {viewingDevis.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border-t pt-6">
              <div className="flex justify-end">
                <div className="text-right">
                  <div className="text-sm text-gray-600 mb-1">
                    Total HT: {formatCurrency(viewingDevis.totalHT)}
                  </div>
                  <div className="text-sm text-gray-600 mb-1">
                    TVA ({viewingDevis.tvaRate}%): {formatCurrency(viewingDevis.totalTTC - viewingDevis.totalHT)}
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    Total TTC: {formatCurrency(viewingDevis.totalTTC)}
                  </div>
                </div>
              </div>
            </div>

            {viewingDevis.notes && (
              <div className="mt-6 pt-6 border-t">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Notes</h3>
                <p className="text-gray-700">{viewingDevis.notes}</p>
              </div>
            )}
          </AnimatedCard>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <FadeIn>
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">
                  Historique des Devis
                </h1>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Actions */}
                <div className="flex items-center space-x-2">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportDevis}
                    className="hidden"
                    id="import-devis"
                  />
                  <label
                    htmlFor="import-devis"
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                    </svg>
                    Importer
                  </label>
                  
                  <button
                    onClick={handleExportFiltered}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Exporter
                  </button>

                  <button
                    onClick={handleCleanExpired}
                    className="flex items-center px-3 py-2 text-sm font-medium text-orange-700 bg-orange-100 rounded-md hover:bg-orange-200 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Nettoyer expirés
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistiques */}
        <SlideIn direction="up" delay={0.2}>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
            <AnimatedCard className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-xs text-gray-600 mt-1">Total</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-600">{stats.brouillon}</div>
              <div className="text-xs text-gray-600 mt-1">Brouillons</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.envoye}</div>
              <div className="text-xs text-gray-600 mt-1">Envoyés</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.accepte}</div>
              <div className="text-xs text-gray-600 mt-1">Acceptés</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.refuse}</div>
              <div className="text-xs text-gray-600 mt-1">Refusés</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.expire}</div>
              <div className="text-xs text-gray-600 mt-1">Expirés</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-4 text-center">
              <div className="text-lg font-bold text-purple-600">{formatCurrency(stats.totalValueTTC)}</div>
              <div className="text-xs text-gray-600 mt-1">CA Total</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-4 text-center">
              <div className="text-lg font-bold text-indigo-600">{formatCurrency(stats.averageValue)}</div>
              <div className="text-xs text-gray-600 mt-1">Moyenne</div>
            </AnimatedCard>
          </div>
        </SlideIn>

        {/* Filtres */}
        <SlideIn direction="up" delay={0.4}>
          <DevisHistoryFiltersComponent
            filters={filters}
            sortOptions={sortOptions}
            onFiltersChange={handleFiltersChange}
            onSortChange={handleSortChange}
            onReset={handleResetFilters}
          />
        </SlideIn>

        {/* Liste des devis */}
        <SlideIn direction="up" delay={0.6}>
          <DevisHistoryList
            devis={filteredDevis}
            onEdit={handleEditDevis}
            onView={handleViewDevis}
            onRefresh={loadData}
          />
        </SlideIn>
      </div>
    </div>
  );
}