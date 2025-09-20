'use client';

import { useState, useEffect, useMemo } from 'react';
import { Client, ClientFilters } from '../types/client';
import { clientService } from '../services/clientService';
import { useNotifications } from './ToastNotification';
import { FadeIn, StaggerContainer, AnimatedCard } from './AnimatedComponents';

interface ClientListProps {
  onEditClient: (client: Client) => void;
  onSelectClient?: (client: Client) => void;
  selectionMode?: boolean;
  selectedClientId?: string;
}

export default function ClientList({ 
  onEditClient, 
  onSelectClient, 
  selectionMode = false,
  selectedClientId 
}: ClientListProps) {
  const { addNotification } = useNotifications();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ClientFilters>({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = () => {
    setLoading(true);
    try {
      const allClients = clientService.getClients();
      setClients(allClients);
    } catch (error) {
      console.error('Erreur lors du chargement des clients:', error);
      addNotification('Erreur lors du chargement des clients', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = useMemo(() => {
    return clientService.searchClients(filters);
  }, [filters, clients]);

  const handleDeleteClient = async (clientId: string) => {
    try {
      const success = clientService.deleteClient(clientId);
      if (success) {
        setClients(prev => prev.filter(c => c.id !== clientId));
        addNotification('Client supprimé avec succès', 'success');
      } else {
        addNotification('Erreur lors de la suppression', 'error');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      addNotification('Erreur lors de la suppression du client', 'error');
    }
    setShowDeleteConfirm(null);
  };

  const handleStatusChange = (clientId: string, newStatus: Client['statut']) => {
    try {
      const updatedClient = clientService.updateClientStatus(clientId, newStatus);
      if (updatedClient) {
        setClients(prev => prev.map(c => c.id === clientId ? updatedClient : c));
        addNotification('Statut mis à jour', 'success');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      addNotification('Erreur lors de la mise à jour', 'error');
    }
  };

  const getStatusColor = (statut: Client['statut']) => {
    switch (statut) {
      case 'actif': return 'bg-green-100 text-green-800';
      case 'prospect': return 'bg-yellow-100 text-yellow-800';
      case 'inactif': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: Client['typeClient']) => {
    return type === 'professionnel' ? (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ) : (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtres et recherche */}
      <FadeIn>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Recherche */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rechercher
              </label>
              <input
                type="text"
                placeholder="Nom, email, téléphone..."
                value={filters.search || ''}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filtre par statut */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Statut
              </label>
              <select
                value={filters.statut || ''}
                onChange={(e) => setFilters(prev => ({ 
                  ...prev, 
                  statut: e.target.value as Client['statut'] || undefined 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tous les statuts</option>
                <option value="actif">Actif</option>
                <option value="prospect">Prospect</option>
                <option value="inactif">Inactif</option>
              </select>
            </div>

            {/* Filtre par type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={filters.typeClient || ''}
                onChange={(e) => setFilters(prev => ({ 
                  ...prev, 
                  typeClient: e.target.value as Client['typeClient'] || undefined 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tous les types</option>
                <option value="particulier">Particulier</option>
                <option value="professionnel">Professionnel</option>
              </select>
            </div>

            {/* Filtre par ville */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ville
              </label>
              <input
                type="text"
                placeholder="Filtrer par ville"
                value={filters.ville || ''}
                onChange={(e) => setFilters(prev => ({ ...prev, ville: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Bouton reset */}
          {Object.keys(filters).some(key => filters[key as keyof ClientFilters]) && (
            <div className="mt-4">
              <button
                onClick={() => setFilters({})}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </div>
      </FadeIn>

      {/* Résultats */}
      <div className="text-sm text-gray-600">
        {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''} trouvé{filteredClients.length > 1 ? 's' : ''}
      </div>

      {/* Liste des clients */}
      <StaggerContainer>
        {filteredClients.length === 0 ? (
          <FadeIn>
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun client trouvé</h3>
              <p className="mt-1 text-sm text-gray-500">
                {Object.keys(filters).some(key => filters[key as keyof ClientFilters]) 
                  ? 'Aucun client ne correspond à vos critères de recherche.'
                  : 'Commencez par ajouter votre premier client.'
                }
              </p>
            </div>
          </FadeIn>
        ) : (
          <div className="grid gap-4">
            {filteredClients.map((client, index) => (
              <AnimatedCard 
                key={client.id} 
                delay={index * 0.1}
                className={`p-4 ${
                  selectionMode && selectedClientId === client.id 
                    ? 'ring-2 ring-blue-500 bg-blue-50' 
                    : 'hover:shadow-md'
                } transition-all cursor-pointer`}
                onClick={() => selectionMode && onSelectClient?.(client)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Avatar/Icône */}
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        {getTypeIcon(client.typeClient)}
                      </div>
                    </div>

                    {/* Informations principales */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {client.typeClient === 'professionnel' && client.entreprise 
                            ? client.entreprise 
                            : `${client.nom} ${client.prenom || ''}`.trim()
                          }
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(client.statut)}`}>
                          {client.statut}
                        </span>
                      </div>
                      
                      <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                        <span>{client.email}</span>
                        <span>{client.telephone}</span>
                        <span>{client.adresse.ville}</span>
                      </div>
                      
                      {client.typeClient === 'professionnel' && (
                        <div className="mt-1 text-xs text-gray-400">
                          Contact: {client.nom} {client.prenom}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {!selectionMode && (
                    <div className="flex items-center space-x-2">
                      {/* Changement de statut */}
                      <select
                        value={client.statut}
                        onChange={(e) => handleStatusChange(client.id, e.target.value as Client['statut'])}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="prospect">Prospect</option>
                        <option value="actif">Actif</option>
                        <option value="inactif">Inactif</option>
                      </select>

                      {/* Modifier */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditClient(client);
                        }}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Modifier"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>

                      {/* Supprimer */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteConfirm(client.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Supprimer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              </AnimatedCard>
            ))}
          </div>
        )}
      </StaggerContainer>

      {/* Modal de confirmation de suppression */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Confirmer la suppression
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer ce client ? Cette action est irréversible.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeleteClient(showDeleteConfirm)}
                className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}