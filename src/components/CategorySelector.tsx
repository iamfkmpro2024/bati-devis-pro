'use client';

import React, { useState, useEffect } from 'react';
import { Category, SubCategory } from '../types/devis';
import { devisService } from '../services/devisService';

interface CategorySelectorProps {
  onCategoryChange: (categoryId: string | null) => void;
  onSubCategoryChange: (subCategoryId: string | null) => void;
  selectedCategoryId?: string | null;
  selectedSubCategoryId?: string | null;
}

export default function CategorySelector({
  onCategoryChange,
  onSubCategoryChange,
  selectedCategoryId,
  selectedSubCategoryId
}: CategorySelectorProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (selectedCategoryId) {
      loadSubCategories(selectedCategoryId);
    } else {
      setSubCategories([]);
    }
  }, [selectedCategoryId]);

  const loadCategories = async () => {
    try {
      const categoriesData = devisService.getCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubCategories = async (categoryId: string) => {
    try {
      const subCategoriesData = devisService.getSubCategoriesByCategory(categoryId);
      setSubCategories(subCategoriesData);
    } catch (error) {
      console.error('Erreur lors du chargement des sous-catégories:', error);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    const newCategoryId = categoryId === selectedCategoryId ? null : categoryId;
    onCategoryChange(newCategoryId);
    onSubCategoryChange(null); // Reset sub-category when category changes
  };

  const handleSubCategorySelect = (subCategoryId: string) => {
    const newSubCategoryId = subCategoryId === selectedSubCategoryId ? null : subCategoryId;
    onSubCategoryChange(newSubCategoryId);
  };

  const getCategoryIcon = (categoryId: string) => {
    switch (categoryId) {
      case 'gros-oeuvre':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
      case 'second-oeuvre':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
          </svg>
        );
      case 'toiture':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 21l8-8-8-8" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        );
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
          2
        </div>
        <h2 className="text-xl font-semibold text-gray-800">
          Sélection des Catégories
        </h2>
      </div>

      {/* Catégories principales */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3">
          Catégories principales
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategorySelect(category.id)}
              className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                selectedCategoryId === category.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center mb-2">
                <div className={`mr-3 ${
                  selectedCategoryId === category.id ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {getCategoryIcon(category.id)}
                </div>
                <h4 className="font-medium">{category.name}</h4>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">
                {category.description}
              </p>
              <div className="mt-2 text-xs text-gray-500">
                {category.subCategories.length} sous-catégorie{category.subCategories.length > 1 ? 's' : ''}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sous-catégories */}
      {selectedCategoryId && subCategories.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            Sous-catégories
            <span className="ml-2 text-xs text-gray-500">
              ({categories.find(c => c.id === selectedCategoryId)?.name})
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {subCategories.map((subCategory) => (
              <button
                key={subCategory.id}
                onClick={() => handleSubCategorySelect(subCategory.id)}
                className={`p-3 rounded-lg border transition-all duration-200 text-left ${
                  selectedSubCategoryId === subCategory.id
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <h4 className="font-medium mb-1">{subCategory.name}</h4>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {subCategory.description}
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  {subCategory.workItems.length} élément{subCategory.workItems.length > 1 ? 's' : ''}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message d'aide */}
      {!selectedCategoryId && (
        <div className="mt-6 p-4 bg-gray-50 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-800">
                Comment utiliser cette section
              </h3>
              <div className="mt-2 text-sm text-gray-600">
                <ul className="list-disc list-inside space-y-1">
                  <li>Sélectionnez d'abord une catégorie principale</li>
                  <li>Puis choisissez une sous-catégorie pour voir les éléments disponibles</li>
                  <li>Vous pouvez naviguer entre les catégories à tout moment</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Résumé de la sélection */}
      {(selectedCategoryId || selectedSubCategoryId) && (
        <div className="mt-6 p-4 bg-blue-50 rounded-md">
          <h3 className="text-sm font-medium text-blue-800 mb-2">
            Sélection actuelle
          </h3>
          <div className="text-sm text-blue-700">
            {selectedCategoryId && (
              <div className="mb-1">
                <span className="font-medium">Catégorie:</span>{' '}
                {categories.find(c => c.id === selectedCategoryId)?.name}
              </div>
            )}
            {selectedSubCategoryId && (
              <div>
                <span className="font-medium">Sous-catégorie:</span>{' '}
                {subCategories.find(sc => sc.id === selectedSubCategoryId)?.name}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}