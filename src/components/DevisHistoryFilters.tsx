'use client';

import { useState, useEffect } from 'react';
import { DevisHistoryFilters, DevisSortOptions } from '../types/devisHistory';
import { devisHistoryService } from '../services/devisHistoryService';

interface DevisHistoryFiltersProps {
  filters: DevisHistoryFilters;
  sortOptions: DevisSortOptions;
  onFiltersChange: (filters: DevisHistoryFilters) => void;
  onSortChange: (sortOptions: DevisSortOptions) => void;
  onReset: () => void;
}

export default function DevisHistoryFiltersComponent({
  filters,
  sortOptions,
  onFiltersChange,
  onSortChange,
  onReset
}: DevisHistoryFiltersProps) {
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [availableClients, setAvailableClients] = useState<Array<{ id?: string; name: string }>>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    setAvailableTags(devisHistoryService.getAllTags());
    setAvailableClients(devisHistoryService.getAllClients());
  }, []);

  const handleFilterChange = (key: keyof DevisHistoryFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const handleDateChange = (key: 'dateFrom' | 'dateTo', value: string) => {
    const date = value ? new Date(value) : undefined;
    handleFilterChange(key, date);
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    
    handleFilterChange('tags', newTags.length > 0 ? newTags : undefined);
  };

  const formatDateForInput = (date?: Date): string => {
    if (!date) return '';
    return date.toISOString().split('T')[0];
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Filtres et Recherche</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            {showAdvanced ? 'Masquer' : 'Filtres avancés'}
          </button>
          <button
            onClick={onReset}
            className="px-3 py-1 text-sm text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Recherche et tri de base */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Recherche textuelle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Recherche
            </label>
            <input
              type="text"
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value || undefined)}
              placeholder="Client, projet, description..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Statut */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Statut
            </label>
            <select
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tous les statuts</option>
              <option value="brouillon">Brouillon</option>
              <option value="envoye">Envoyé</option>
              <option value="accepte">Accepté</option>
              <option value="refuse">Refusé</option>
              <option value="expire">Expiré</option>
            </select>
          </div>

          {/* Tri */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Trier par
            </label>
            <div className="flex space-x-2">
              <select
                value={sortOptions.field}
                onChange={(e) => onSortChange({ ...sortOptions, field: e.target.value as any })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="createdAt">Date de création</option>
                <option value="updatedAt">Dernière modification</option>
                <option value="clientName">Client</option>
                <option value="totalTTC">Montant TTC</option>
                <option value="status">Statut</option>
              </select>
              <button
                onClick={() => onSortChange({ 
                  ...sortOptions, 
                  direction: sortOptions.direction === 'asc' ? 'desc' : 'asc' 
                })}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                title={sortOptions.direction === 'asc' ? 'Croissant' : 'Décroissant'}
              >
                {sortOptions.direction === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
        </div>

        {/* Filtres avancés */}
        {showAdvanced && (
          <div className="border-t pt-4 space-y-4">
            {/* Client et dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Client */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client
                </label>
                <select
                  value={filters.clientId || ''}
                  onChange={(e) => handleFilterChange('clientId', e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Tous les clients</option>
                  {availableClients.map((client) => (
                    <option key={client.id || client.name} value={client.id || client.name}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date de début */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de début
                </label>
                <input
                  type="date"
                  value={formatDateForInput(filters.dateFrom)}
                  onChange={(e) => handleDateChange('dateFrom', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Date de fin */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de fin
                </label>
                <input
                  type="date"
                  value={formatDateForInput(filters.dateTo)}
                  onChange={(e) => handleDateChange('dateTo', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Montants */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Montant minimum */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Montant minimum (€)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.minAmount || ''}
                  onChange={(e) => handleFilterChange('minAmount', e.target.value ? parseFloat(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Montant maximum */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Montant maximum (€)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.maxAmount || ''}
                  onChange={(e) => handleFilterChange('maxAmount', e.target.value ? parseFloat(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Tags */}
            {availableTags.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map((tag) => {
                    const isSelected = filters.tags?.includes(tag) || false;
                    return (
                      <button
                        key={tag}
                        onClick={() => handleTagToggle(tag)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                          isSelected
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}