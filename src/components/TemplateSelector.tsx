'use client';

import React, { useState, useEffect } from 'react';
import { DevisTemplate, TemplateCategory, ApplyTemplateOptions, TEMPLATE_CATEGORIES } from '../types/template';
import { templateService } from '../services/templateService';
import { Search, Filter, Star, Users, Calendar, Tag } from 'lucide-react';

interface TemplateSelectorProps {
  onApplyTemplate: (options: ApplyTemplateOptions) => void;
  onClose: () => void;
  isOpen: boolean;
}

export default function TemplateSelector({ onApplyTemplate, onClose, isOpen }: TemplateSelectorProps) {
  const [templates, setTemplates] = useState<DevisTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<DevisTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<DevisTemplate | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  
  // Filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'all'>('all');
  const [showPublicOnly, setShowPublicOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'usage' | 'recent' | 'name'>('usage');

  // Options d'application
  const [applyOptions, setApplyOptions] = useState<Partial<ApplyTemplateOptions>>({
    overrideClient: false,
    overrideProject: true,
    selectedItems: []
  });

  // Chargement des templates
  useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen]);

  // Filtrage des templates
  useEffect(() => {
    let filtered = [...templates];

    // Filtre par terme de recherche
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(template =>
        template.name.toLowerCase().includes(searchLower) ||
        template.description.toLowerCase().includes(searchLower) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // Filtre par catégorie
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(template => template.category === selectedCategory);
    }

    // Filtre public/privé
    if (showPublicOnly) {
      filtered = filtered.filter(template => template.isPublic);
    }

    // Tri
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'usage':
          return b.usageCount - a.usageCount;
        case 'recent':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredTemplates(filtered);
  }, [templates, searchTerm, selectedCategory, showPublicOnly, sortBy]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const allTemplates = await templateService.getTemplates();
      setTemplates(allTemplates);
    } catch (error) {
      console.error('Erreur lors du chargement des templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (template: DevisTemplate) => {
    setSelectedTemplate(template);
    setApplyOptions(prev => ({
      ...prev,
      templateId: template.id,
      selectedItems: template.items.filter(item => !item.isOptional).map(item => item.id)
    }));
    setShowPreview(true);
  };

  const handleApplyTemplate = () => {
    if (selectedTemplate && applyOptions.templateId) {
      onApplyTemplate(applyOptions as ApplyTemplateOptions);
      onClose();
    }
  };

  const toggleItemSelection = (itemId: string) => {
    setApplyOptions(prev => ({
      ...prev,
      selectedItems: prev.selectedItems?.includes(itemId)
        ? prev.selectedItems.filter(id => id !== itemId)
        : [...(prev.selectedItems || []), itemId]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Choisir un template</h2>
            <p className="text-gray-600 mt-1">Sélectionnez un modèle pour démarrer rapidement votre devis</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar - Filtres */}
          <div className="w-80 border-r bg-gray-50 p-6 overflow-y-auto">
            {/* Recherche */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rechercher
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Nom, description, tags..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Catégorie */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Catégorie
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as TemplateCategory | 'all')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Toutes les catégories</option>
                {Object.entries(TEMPLATE_CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>
                    {category.icon} {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Tri */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trier par
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'usage' | 'recent' | 'name')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="usage">Plus utilisés</option>
                <option value="recent">Plus récents</option>
                <option value="name">Nom (A-Z)</option>
              </select>
            </div>

            {/* Filtres additionnels */}
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showPublicOnly}
                  onChange={(e) => setShowPublicOnly(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Templates publics uniquement</span>
              </label>
            </div>

            {/* Statistiques */}
            <div className="mt-8 p-4 bg-white rounded-lg border">
              <h3 className="font-medium text-gray-900 mb-2">Statistiques</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <div>Total: {templates.length} templates</div>
                <div>Affichés: {filteredTemplates.length}</div>
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="flex-1 flex">
            {/* Liste des templates */}
            <div className="flex-1 p-6 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">Chargement des templates...</span>
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div className="text-center py-12">
                  <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun template trouvé</h3>
                  <p className="text-gray-600">Essayez de modifier vos critères de recherche</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => handleTemplateSelect(template)}
                      className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        selectedTemplate?.id === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">
                            {TEMPLATE_CATEGORIES[template.category].icon}
                          </span>
                          <div>
                            <h3 className="font-medium text-gray-900">{template.name}</h3>
                            <p className="text-sm text-gray-500">
                              {TEMPLATE_CATEGORIES[template.category].label}
                            </p>
                          </div>
                        </div>
                        {template.isPublic && (
                          <Users className="w-4 h-4 text-green-500" title="Template public" />
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {template.description}
                      </p>

                      {/* Tags */}
                      {template.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {template.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                            >
                              <Tag className="w-3 h-3 mr-1" />
                              {tag}
                            </span>
                          ))}
                          {template.tags.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{template.tags.length - 3} autres
                            </span>
                          )}
                        </div>
                      )}

                      {/* Métadonnées */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center">
                            <Star className="w-3 h-3 mr-1" />
                            {template.usageCount} utilisations
                          </div>
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {template.createdAt.toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          {template.items.length} éléments
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Prévisualisation */}
            {showPreview && selectedTemplate && (
              <div className="w-96 border-l bg-gray-50 p-6 overflow-y-auto">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {selectedTemplate.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {selectedTemplate.description}
                  </p>

                  {/* Options d'application */}
                  <div className="space-y-4 mb-6">
                    <h4 className="font-medium text-gray-900">Options d'application</h4>
                    
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={applyOptions.overrideClient || false}
                        onChange={(e) => setApplyOptions(prev => ({
                          ...prev,
                          overrideClient: e.target.checked
                        }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Remplacer les informations client
                      </span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={applyOptions.overrideProject || false}
                        onChange={(e) => setApplyOptions(prev => ({
                          ...prev,
                          overrideProject: e.target.checked
                        }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Remplacer les informations projet
                      </span>
                    </label>
                  </div>

                  {/* Éléments du template */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Éléments ({selectedTemplate.items.length})
                    </h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {selectedTemplate.items.map((item) => (
                        <label key={item.id} className="flex items-start space-x-3 p-2 rounded border">
                          <input
                            type="checkbox"
                            checked={applyOptions.selectedItems?.includes(item.id) || false}
                            onChange={() => toggleItemSelection(item.id)}
                            className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {item.name}
                              </p>
                              {item.isOptional && (
                                <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded">
                                  Optionnel
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {item.defaultQuantity} {item.unit} × {item.unitPriceCDF.toLocaleString()} CDF
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowPreview(false)}
                    className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Retour
                  </button>
                  <button
                    onClick={handleApplyTemplate}
                    disabled={!applyOptions.selectedItems?.length}
                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Appliquer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}