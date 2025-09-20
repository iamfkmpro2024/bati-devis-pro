'use client';

import { useState } from 'react';
import { DevisHistoryItem } from '../types/devisHistory';
import { devisHistoryService } from '../services/devisHistoryService';
import { useNotifications } from './ToastNotification';
import { AnimatedCard } from './AnimatedComponents';

interface DevisHistoryListProps {
  devis: DevisHistoryItem[];
  onEdit: (devis: DevisHistoryItem) => void;
  onView: (devis: DevisHistoryItem) => void;
  onRefresh: () => void;
}

export default function DevisHistoryList({ 
  devis, 
  onEdit, 
  onView, 
  onRefresh 
}: DevisHistoryListProps) {
  const { addNotification } = useNotifications();
  const [selectedDevis, setSelectedDevis] = useState<string[]>([]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'brouillon':
        return 'bg-gray-100 text-gray-800';
      case 'envoye':
        return 'bg-blue-100 text-blue-800';
      case 'accepte':
        return 'bg-green-100 text-green-800';
      case 'refuse':
        return 'bg-red-100 text-red-800';
      case 'expire':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'brouillon':
        return 'Brouillon';
      case 'envoye':
        return 'Envoyé';
      case 'accepte':
        return 'Accepté';
      case 'refuse':
        return 'Refusé';
      case 'expire':
        return 'Expiré';
      default:
        return status;
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const handleDuplicate = async (devis: DevisHistoryItem) => {
    try {
      const duplicated = devisHistoryService.duplicateDevis(devis.id);
      if (duplicated) {
        addNotification('Devis dupliqué avec succès', 'success');
        onRefresh();
      } else {
        addNotification('Erreur lors de la duplication', 'error');
      }
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
      addNotification('Erreur lors de la duplication', 'error');
    }
  };

  const handleDelete = async (devis: DevisHistoryItem) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le devis "${devis.projectTitle}" ?`)) {
      return;
    }

    try {
      const success = devisHistoryService.deleteDevis(devis.id);
      if (success) {
        addNotification('Devis supprimé avec succès', 'success');
        onRefresh();
      } else {
        addNotification('Erreur lors de la suppression', 'error');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      addNotification('Erreur lors de la suppression', 'error');
    }
  };

  const handleSelectDevis = (devisId: string) => {
    setSelectedDevis(prev => 
      prev.includes(devisId)
        ? prev.filter(id => id !== devisId)
        : [...prev, devisId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDevis.length === devis.length) {
      setSelectedDevis([]);
    } else {
      setSelectedDevis(devis.map(d => d.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedDevis.length === 0) return;
    
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${selectedDevis.length} devis ?`)) {
      return;
    }

    try {
      let deletedCount = 0;
      for (const devisId of selectedDevis) {
        if (devisHistoryService.deleteDevis(devisId)) {
          deletedCount++;
        }
      }
      
      if (deletedCount > 0) {
        addNotification(`${deletedCount} devis supprimé(s) avec succès`, 'success');
        setSelectedDevis([]);
        onRefresh();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression en lot:', error);
      addNotification('Erreur lors de la suppression en lot', 'error');
    }
  };

  if (devis.length === 0) {
    return (
      <AnimatedCard className="text-center py-12">
        <div className="text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun devis trouvé</h3>
          <p className="text-gray-500">Aucun devis ne correspond aux critères de recherche.</p>
        </div>
      </AnimatedCard>
    );
  }

  return (
    <div className="space-y-4">
      {/* Actions en lot */}
      {selectedDevis.length > 0 && (
        <AnimatedCard className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-800">
              {selectedDevis.length} devis sélectionné(s)
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1 text-sm text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition-colors"
              >
                Supprimer la sélection
              </button>
              <button
                onClick={() => setSelectedDevis([])}
                className="px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
            </div>
          </div>
        </AnimatedCard>
      )}

      {/* En-tête du tableau */}
      <AnimatedCard className="overflow-hidden">
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={selectedDevis.length === devis.length && devis.length > 0}
              onChange={handleSelectAll}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-3 text-sm font-medium text-gray-700">
              Sélectionner tout
            </span>
          </div>
        </div>

        {/* Liste des devis */}
        <div className="divide-y divide-gray-200">
          {devis.map((devisItem) => (
            <div key={devisItem.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start space-x-4">
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedDevis.includes(devisItem.id)}
                  onChange={() => handleSelectDevis(devisItem.id)}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />

                {/* Contenu principal */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900 truncate">
                          {devisItem.projectTitle}
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(devisItem.status)}`}>
                          {getStatusLabel(devisItem.status)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Client:</span> {devisItem.clientName}
                        </div>
                        <div>
                          <span className="font-medium">Créé le:</span> {formatDate(devisItem.createdAt)}
                        </div>
                        <div>
                          <span className="font-medium">Modifié le:</span> {formatDate(devisItem.updatedAt)}
                        </div>
                        <div>
                          <span className="font-medium">Montant TTC:</span> {formatCurrency(devisItem.totalTTC)}
                        </div>
                      </div>

                      {devisItem.description && (
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                          {devisItem.description}
                        </p>
                      )}

                      {devisItem.tags && devisItem.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {devisItem.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {devisItem.validUntil && (
                        <div className="mt-2 text-sm text-orange-600">
                          <span className="font-medium">Valide jusqu'au:</span> {formatDate(devisItem.validUntil)}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => onView(devisItem)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Voir le devis"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>

                      <button
                        onClick={() => onEdit(devisItem)}
                        className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                        title="Modifier le devis"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleDuplicate(devisItem)}
                        className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
                        title="Dupliquer le devis"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleDelete(devisItem)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="Supprimer le devis"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </AnimatedCard>
    </div>
  );
}