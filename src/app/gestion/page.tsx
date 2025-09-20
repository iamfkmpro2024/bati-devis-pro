'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Devis, DevisFilter, Currency } from '../../types/devis';
import { devisService } from '../../services/devisService';
import { useNotifications } from '../../components/ToastNotification';
import { FadeIn, SlideIn, StaggerContainer, AnimatedCard } from '../../components/AnimatedComponents';
import DevisCard from '../../components/DevisCard';
import DevisFilters, { FilterOptions } from '../../components/DevisFilters';
import DevisActions from '../../components/DevisActions';

export default function GestionPage() {
  const notifications = useNotifications();
  const [devisList, setDevisList] = useState<Devis[]>([]);
  const [filteredDevis, setFilteredDevis] = useState<Devis[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedDevis, setSelectedDevis] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: '',
    status: 'all',
    dateRange: { start: '', end: '' },
    amountRange: { min: '', max: '' },
    client: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });

  // Simulation de données de devis existants
  useEffect(() => {
    const loadDevis = async () => {
      setLoading(true);
      try {
        // Simulation de devis existants pour la démonstration
        const mockDevis: Devis[] = [
          devisService.createNewDevis(
            'Rénovation Villa Gombe',
            'Jean Mukendi',
            'Gombe, Kinshasa',
            'USD'
          ),
          devisService.createNewDevis(
            'Construction Maison Familiale',
            'Marie Kabila',
            'Lemba, Kinshasa',
            'CDF'
          ),
          devisService.createNewDevis(
            'Extension Bureau Commercial',
            'Pierre Tshisekedi',
            'Bandalungwa, Kinshasa',
            'USD'
          ),
        ];

        // Ajout d'éléments aux devis pour simulation
        mockDevis[0] = devisService.addItemToDevis(mockDevis[0], 'go-ter-001', 50);
        mockDevis[0] = devisService.addItemToDevis(mockDevis[0], 'go-mac-001', 100);
        mockDevis[0].status = 'sent';

        mockDevis[1] = devisService.addItemToDevis(mockDevis[1], 'go-fon-001', 30);
        mockDevis[1] = devisService.addItemToDevis(mockDevis[1], 'toi-cha-001', 1);
        mockDevis[1].status = 'approved';

        mockDevis[2] = devisService.addItemToDevis(mockDevis[2], 'electricite-001', 20);
        mockDevis[2].status = 'draft';

        setDevisList(mockDevis);
        setFilteredDevis(mockDevis);
      } catch (error) {
        console.error('Erreur lors du chargement des devis:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDevis();
  }, []);

  // Fonction de filtrage des devis
  useEffect(() => {
    let filtered = [...devisList];

    // Filtre par terme de recherche
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(devis => 
        devis.numero.toLowerCase().includes(searchLower) ||
        devis.clientName.toLowerCase().includes(searchLower) ||
        devis.projectName.toLowerCase().includes(searchLower)
      );
    }

    // Filtre par statut
    if (filters.status !== 'all') {
      filtered = filtered.filter(devis => devis.status === filters.status);
    }

    // Filtre par client
    if (filters.client) {
      const clientLower = filters.client.toLowerCase();
      filtered = filtered.filter(devis => 
        devis.clientName.toLowerCase().includes(clientLower)
      );
    }

    // Filtre par plage de dates
    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start);
      filtered = filtered.filter(devis => devis.createdAt >= startDate);
    }

    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(devis => devis.createdAt <= endDate);
    }

    // Filtre par plage de montants
    if (filters.amountRange.min) {
      const minAmount = parseFloat(filters.amountRange.min);
      const total = devis => devis.currency === 'USD' ? devis.totalUSD : devis.totalCDF;
      filtered = filtered.filter(devis => total(devis) >= minAmount);
    }

    if (filters.amountRange.max) {
      const maxAmount = parseFloat(filters.amountRange.max);
      const total = devis => devis.currency === 'USD' ? devis.totalUSD : devis.totalCDF;
      filtered = filtered.filter(devis => total(devis) <= maxAmount);
    }

    // Tri
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (filters.sortBy) {
        case 'date':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case 'amount':
          const totalA = a.currency === 'USD' ? a.totalUSD : a.totalCDF;
          const totalB = b.currency === 'USD' ? b.totalUSD : b.totalCDF;
          comparison = totalA - totalB;
          break;
        case 'client':
          comparison = a.clientName.localeCompare(b.clientName);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        default:
          comparison = 0;
      }

      return filters.sortOrder === 'desc' ? -comparison : comparison;
    });

    setFilteredDevis(filtered);
  }, [devisList, filters]);

  const handleFiltersChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const handleFiltersReset = () => {
    setFilters({
      searchTerm: '',
      status: 'all',
      dateRange: { start: '', end: '' },
      amountRange: { min: '', max: '' },
      client: '',
      sortBy: 'date',
      sortOrder: 'desc'
    });
  };

  const handleDevisEdit = (id: string) => {
    window.location.href = `/gestion/${id}/edit`;
  };

  const handleDevisDuplicate = (id: string) => {
    const devis = devisList.find(d => d.id === id);
    if (devis) {
      const duplicated = { ...devis, id: Date.now().toString(), numero: `${devis.numero}-COPY` };
      setDevisList(prev => [duplicated, ...prev]);
    }
  };

  const handleDevisDelete = (id: string) => {
    setDevisList(prev => prev.filter(d => d.id !== id));
    setSelectedDevis(prev => prev.filter(selectedId => selectedId !== id));
  };

  const handleDevisArchive = (id: string) => {
    setDevisList(prev => prev.map(d => 
      d.id === id ? { ...d, status: 'archived' as const } : d
    ));
  };

  const handleDevisView = (id: string) => {
    window.location.href = `/devis/${id}`;
  };

  const handleDevisSend = (id: string) => {
    setDevisList(prev => prev.map(d => 
      d.id === id ? { ...d, status: 'sent' as const } : d
    ));
  };

  const handleDevisAccept = (id: string) => {
    setDevisList(prev => prev.map(d => 
      d.id === id ? { ...d, status: 'accepted' as const } : d
    ));
  };

  const handleDevisReject = (id: string) => {
    setDevisList(prev => prev.map(d => 
      d.id === id ? { ...d, status: 'rejected' as const } : d
    ));
  };

  const handleSelectDevis = (devisId: string) => {
    setSelectedDevis(prev => 
      prev.includes(devisId) 
        ? prev.filter(id => id !== devisId)
        : [...prev, devisId]
    );
  };

  const handleSelectAll = () => {
    setSelectedDevis(
      selectedDevis.length === filteredDevis.length 
        ? [] 
        : filteredDevis.map(devis => devis.id)
    );
  };

  const handleBulkAction = (action: 'delete' | 'archive' | 'duplicate') => {
    if (selectedDevis.length === 0) return;

    switch (action) {
      case 'delete':
        if (confirm(`Êtes-vous sûr de vouloir supprimer ${selectedDevis.length} devis ?`)) {
          const updatedList = devisList.filter(devis => !selectedDevis.includes(devis.id));
          setDevisList(updatedList);
          setFilteredDevis(updatedList);
          setSelectedDevis([]);
        }
        break;
      case 'archive':
        setDevisList(prev => prev.map(d => 
          selectedDevis.includes(d.id) ? { ...d, status: 'archived' as const } : d
        ));
        setSelectedDevis([]);
        break;
      case 'duplicate':
        const toDuplicate = devisList.filter(d => selectedDevis.includes(d.id));
        const duplicated = toDuplicate.map(devis => ({
          ...devis,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          numero: `${devis.numero}-COPY`
        }));
        setDevisList(prev => [...duplicated, ...prev]);
        setSelectedDevis([]);
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des devis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Gestion des Devis
                </h1>
                <p className="text-gray-600 mt-1">
                  {filteredDevis.length} devis trouvé{filteredDevis.length > 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Link
                  href="/devis"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Nouveau Devis
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            {/* Filtres et recherche */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filtres
              </button>
              
              {selectedDevis.length > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {selectedDevis.length} sélectionné{selectedDevis.length > 1 ? 's' : ''}
                  </span>
                  <button
                    onClick={() => handleBulkAction('duplicate')}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors"
                  >
                    Dupliquer
                  </button>
                  <button
                    onClick={() => handleBulkAction('archive')}
                    className="px-3 py-1 text-sm bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 transition-colors"
                  >
                    Archiver
                  </button>
                  <button
                    onClick={() => handleBulkAction('delete')}
                    className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              )}
            </div>

            {/* Mode d'affichage */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      {showFilters && (
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <DevisFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onReset={handleFiltersReset}
              totalCount={devisList.length}
              filteredCount={filteredDevis.length}
            />
          </div>
        </div>
      )}

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredDevis.length === 0 ? (
          <div className="text-center py-12">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun devis trouvé
            </h3>
            <p className="text-gray-600 mb-6">
              Commencez par créer votre premier devis ou ajustez vos filtres de recherche.
            </p>
            <Link
              href="/devis"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Créer un devis
            </Link>
          </div>
        ) : (
          <>
            {/* Sélection globale */}
            {viewMode === 'list' && (
              <div className="bg-white rounded-lg shadow-sm border mb-4 p-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedDevis.length === filteredDevis.length}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-600">
                    Sélectionner tous les devis
                  </span>
                </label>
              </div>
            )}

            {/* Liste des devis */}
            <StaggerContainer>
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                : "space-y-4"
              }>
                {filteredDevis.map((devis, index) => (
                  <SlideIn key={devis.id} direction="up" delay={index * 100}>
                    <div className="relative">
                      <DevisCard
                        devis={devis}
                        viewMode={viewMode}
                        isSelected={selectedDevis.includes(devis.id)}
                        onSelect={() => handleSelectDevis(devis.id)}
                        onEdit={handleDevisEdit}
                        onDuplicate={handleDevisDuplicate}
                        onDelete={handleDevisDelete}
                      />
                      <div className="absolute top-2 right-2">
                        <DevisActions
                          devisId={devis.id}
                          status={devis.status}
                          onEdit={handleDevisEdit}
                          onDuplicate={handleDevisDuplicate}
                          onDelete={handleDevisDelete}
                          onArchive={handleDevisArchive}
                          onView={handleDevisView}
                          onSend={handleDevisSend}
                          onAccept={handleDevisAccept}
                          onReject={handleDevisReject}
                          variant="compact"
                        />
                      </div>
                    </div>
                  </SlideIn>
                ))}
              </div>
            </StaggerContainer>
          </>
        )}
      </div>
    </div>
  );
}