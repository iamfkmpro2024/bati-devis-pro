'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { WorkItem, Currency } from '../types/devis';
import { devisService } from '../services/devisService';
import { useRealTimeValidation } from '../hooks/useFormValidation';
import { devisItemValidationSchema } from '../utils/validation';
import { useDebounce, useVirtualPagination, useMemoizedCallback } from '../hooks/usePerformance';
import { VirtualizedList } from './LazyComponents';

interface WorkItemListProps {
  categoryId?: string | null;
  subCategoryId?: string | null;
  currency: Currency;
  onAddItem: (workItem: WorkItem, quantity: number) => void;
  searchTerm?: string;
}

interface ItemQuantity {
  [key: string]: number;
}

export default function WorkItemList({
  categoryId,
  subCategoryId,
  currency,
  onAddItem,
  searchTerm = ''
}: WorkItemListProps) {
  const [workItems, setWorkItems] = useState<WorkItem[]>([]);
  const [quantities, setQuantities] = useState<ItemQuantity>({});
  const [loading, setLoading] = useState(false);
  const [addingItems, setAddingItems] = useState<Set<string>>(new Set());

  // Debounce du terme de recherche pour éviter trop d'appels
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Validation en temps réel pour les quantités
  const { validateField, getFieldError, clearFieldError } = useRealTimeValidation(
    devisItemValidationSchema,
    {
      validateOnChange: true,
      validateOnBlur: true
    }
  );

  // Pagination virtuelle pour les grandes listes
  const {
    visibleItems,
    currentPage,
    totalPages,
    goToPage,
    hasNextPage,
    hasPrevPage
  } = useVirtualPagination(workItems, 20);

  // Memoization des éléments filtrés
  const filteredItems = useMemo(() => {
    if (!debouncedSearchTerm.trim()) return workItems;
    
    return workItems.filter(item =>
      item.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      item.categoryName.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [workItems, debouncedSearchTerm]);

  useEffect(() => {
    loadWorkItems();
  }, [categoryId, subCategoryId, debouncedSearchTerm]);

  const loadWorkItems = useCallback(async () => {
    setLoading(true);
    try {
      let items: WorkItem[] = [];

      if (debouncedSearchTerm.trim()) {
        // Recherche globale
        items = devisService.searchWorkItems({
          searchTerm: debouncedSearchTerm.trim(),
          categoryIds: categoryId ? [categoryId] : undefined
        });
      } else if (subCategoryId) {
        // Filtrage par sous-catégorie
        items = devisService.getWorkItemsBySubCategory(subCategoryId);
      } else if (categoryId) {
        // Filtrage par catégorie
        const subCategories = devisService.getSubCategoriesByCategory(categoryId);
        items = subCategories.flatMap(sub => sub.workItems);
      } else {
        // Tous les éléments
        items = devisService.getWorkItems();
      }

      setWorkItems(items);
    } catch (error) {
      console.error('Erreur lors du chargement des éléments:', error);
    } finally {
      setLoading(false);
    }
  }, [categoryId, subCategoryId, debouncedSearchTerm]);

  const handleQuantityChange = useCallback((itemId: string, quantity: number) => {
    const validatedQuantity = Math.max(0, quantity);
    
    setQuantities(prev => ({
      ...prev,
      [itemId]: validatedQuantity
    }));

    // Validation en temps réel
    const validationResult = validateField('quantity', validatedQuantity);
    if (!validationResult.isValid) {
      // L'erreur sera affichée via getFieldError
    } else {
      clearFieldError(`quantity_${itemId}`);
    }
  }, [validateField, clearFieldError]);

  const handleQuantityBlur = useCallback((itemId: string) => {
    const quantity = quantities[itemId] || 0;
    validateField(`quantity_${itemId}`, quantity);
  }, [quantities, validateField]);

  const handleAddItem = useCallback(async (workItem: WorkItem) => {
    const quantity = quantities[workItem.id] || 1;
    
    // Validation avant ajout
    const validationResult = validateField('quantity', quantity);
    if (!validationResult.isValid || quantity <= 0) {
      return;
    }

    setAddingItems(prev => new Set(prev).add(workItem.id));

    try {
      await onAddItem(workItem, quantity);
      // Reset quantity after successful add
      setQuantities(prev => ({
        ...prev,
        [workItem.id]: 0
      }));
      clearFieldError(`quantity_${workItem.id}`);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'élément:', error);
    } finally {
      setAddingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(workItem.id);
        return newSet;
      });
    }
  }, [quantities, validateField, onAddItem, clearFieldError]);

  const formatPrice = useCallback((item: WorkItem): string => {
    const price = currency === 'USD' ? (item.unitPriceUSD || 0) : item.unitPriceCDF;
    return devisService.formatCurrency(price, currency === 'USD' ? 'USD' : 'CDF');
  }, [currency]);

  const getUnitIcon = useCallback((unit: string) => {
    switch (unit.toLowerCase()) {
      case 'm²':
        return '📐';
      case 'm³':
        return '📦';
      case 'ml':
        return '📏';
      case 'pièce':
        return '🔧';
      case 'kg':
        return '⚖️';
      case 'tonne':
        return '🏗️';
      case 'sac':
        return '🎒';
      case 'litre':
        return '🪣';
      case 'forfait':
        return '💼';
      default:
        return '📋';
    }
  }, []);

  // Composant d'élément optimisé avec React.memo
  const WorkItemCard = React.memo(({ item }: { item: WorkItem }) => {
    const quantity = quantities[item.id] || 0;
    const isAdding = addingItems.has(item.id);
    const quantityError = getFieldError(`quantity_${item.id}`);

    return (
      <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 mb-1">{item.name}</h3>
            <p className="text-sm text-gray-600 mb-2">{item.description}</p>
            <div className="flex items-center text-xs text-gray-500 space-x-4">
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                {item.categoryName}
              </span>
              <span className="flex items-center">
                {getUnitIcon(item.unit)} {item.unit}
              </span>
            </div>
          </div>
          <div className="text-right ml-4">
            <div className="text-lg font-semibold text-gray-900">
              {formatPrice(item)}
            </div>
            <div className="text-xs text-gray-500">par {item.unit}</div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 relative">
            <label className="text-sm font-medium text-gray-700">Quantité:</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={quantity}
              onChange={(e) => handleQuantityChange(item.id, parseFloat(e.target.value) || 0)}
              onBlur={() => handleQuantityBlur(item.id)}
              className={`w-20 px-2 py-1 border rounded text-sm ${
                quantityError ? 'border-red-500' : 'border-gray-300'
              } focus:outline-none focus:ring-2 focus:ring-purple-500`}
              placeholder="0"
            />
            {quantityError && (
              <div className="absolute top-full left-0 mt-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded shadow-sm z-10">
                {quantityError}
              </div>
            )}
          </div>

          <button
            onClick={() => handleAddItem(item)}
            disabled={isAdding || quantity <= 0 || !!quantityError}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isAdding ? 'Ajout...' : 'Ajouter'}
          </button>
        </div>

        {quantity > 0 && !quantityError && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <div className="text-sm text-gray-600">
              Total: <span className="font-medium text-gray-900">
                {devisService.formatCurrency(
                  (currency === 'USD' ? (item.unitPriceUSD || 0) : item.unitPriceCDF) * quantity,
                  currency === 'USD' ? 'USD' : 'CDF'
                )}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  });

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="border rounded-lg p-4">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
            3
          </div>
          <h2 className="text-xl font-semibold text-gray-800">
            Éléments de Travaux
          </h2>
        </div>
        <div className="text-sm text-gray-600">
          {workItems.length} élément{workItems.length > 1 ? 's' : ''} trouvé{workItems.length > 1 ? 's' : ''}
        </div>
      </div>

      {workItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Aucun élément trouvé
          </h3>
          <p className="text-gray-600">
            {searchTerm ? 
              'Essayez de modifier votre recherche ou sélectionnez une catégorie différente.' :
              'Sélectionnez une catégorie pour voir les éléments disponibles.'
            }
          </p>
        </div>
      ) : (
        <>
          {/* Utilisation de VirtualizedList pour les performances */}
          <VirtualizedList
            items={filteredItems}
            itemHeight={200}
            containerHeight={600}
            renderItem={(item: WorkItem) => (
              <WorkItemCard key={item.id} item={item} />
            )}
          />

          {/* Pagination si nécessaire */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 px-4 py-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={!hasPrevPage}
                  className="px-3 py-1 text-sm bg-white border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Précédent
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} sur {totalPages}
                </span>
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={!hasNextPage}
                  className="px-3 py-1 text-sm bg-white border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Suivant
                </button>
              </div>
              <div className="text-sm text-gray-500">
                {filteredItems.length} élément{filteredItems.length > 1 ? 's' : ''} au total
              </div>
            </div>
          )}
        </>
      )}

      {/* Message d'aide */}
      {filteredItems.length > 0 && (
        <div className="mt-6 p-4 bg-yellow-50 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Conseils d'utilisation
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Saisissez la quantité souhaitée puis cliquez sur "Ajouter"</li>
                  <li>Les prix incluent la main d'œuvre, matériaux et équipement</li>
                  <li>Vous pouvez ajouter le même élément plusieurs fois</li>
                  <li>Les totaux seront calculés automatiquement</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}