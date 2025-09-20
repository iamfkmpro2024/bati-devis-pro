'use client';

import React, { useState, useEffect } from 'react';
import { DevisTemplate, TemplateCategory, CreateTemplateData, TEMPLATE_CATEGORIES } from '../types/template';
import { templateService } from '../services/templateService';
import { Devis } from '../types/devis';
import { useNotifications } from './ToastNotification';
import { FadeIn, SlideIn, StaggerContainer, AnimatedCard } from './AnimatedComponents';
import { Plus, Edit, Trash2, Copy, Share2, Eye, Save, X, AlertTriangle } from 'lucide-react';

interface TemplateManagerProps {
  currentDevis?: Devis;
  onClose: () => void;
  isOpen: boolean;
}

export default function TemplateManager({ currentDevis, onClose, isOpen }: TemplateManagerProps) {
  const notifications = useNotifications();
  const [templates, setTemplates] = useState<DevisTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<DevisTemplate | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  
  // Formulaire de création/édition
  const [formData, setFormData] = useState<Partial<CreateTemplateData>>({
    name: '',
    description: '',
    category: 'construction',
    tags: [],
    isPublic: false
  });
  const [isEditing, setIsEditing] = useState(false);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen]);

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

  const handleCreateFromDevis = () => {
    if (!currentDevis) return;
    
    setFormData({
      name: `Template - ${currentDevis.projectInfo.projectName || 'Nouveau projet'}`,
      description: `Template créé à partir du devis ${currentDevis.id}`,
      category: 'construction',
      tags: [],
      isPublic: false
    });
    setIsEditing(false);
    setShowCreateForm(true);
  };

  const handleEditTemplate = (template: DevisTemplate) => {
    setFormData({
      name: template.name,
      description: template.description,
      category: template.category,
      tags: [...template.tags],
      isPublic: template.isPublic
    });
    setSelectedTemplate(template);
    setIsEditing(true);
    setShowCreateForm(true);
  };

  const handleSaveTemplate = async () => {
    try {
      if (!formData.name || !formData.description) {
        alert('Veuillez remplir tous les champs obligatoires');
        return;
      }

      if (isEditing && selectedTemplate) {
        // Mise à jour
        const updatedTemplate = await templateService.updateTemplate(selectedTemplate.id, {
          name: formData.name,
          description: formData.description,
          category: formData.category!,
          tags: formData.tags || [],
          isPublic: formData.isPublic || false
        });
        
        setTemplates(prev => prev.map(t => t.id === selectedTemplate.id ? updatedTemplate : t));
      } else {
        // Création
        let templateData: CreateTemplateData;
        
        if (currentDevis) {
          // Créer à partir du devis actuel
          templateData = {
            name: formData.name,
            description: formData.description,
            category: formData.category!,
            tags: formData.tags || [],
            isPublic: formData.isPublic || false,
            items: currentDevis.items.map(item => ({
              id: crypto.randomUUID(),
              name: item.name,
              description: item.description,
              category: item.category,
              unit: item.unit,
              unitPriceCDF: item.unitPriceCDF,
              unitPriceUSD: item.unitPriceUSD,
              defaultQuantity: item.quantity,
              isOptional: false
            })),
            clientInfo: currentDevis.clientInfo,
            projectInfo: currentDevis.projectInfo
          };
        } else {
          // Créer template vide
          templateData = {
            name: formData.name,
            description: formData.description,
            category: formData.category!,
            tags: formData.tags || [],
            isPublic: formData.isPublic || false,
            items: []
          };
        }

        const newTemplate = await templateService.createTemplate(templateData);
        setTemplates(prev => [newTemplate, ...prev]);
      }

      setShowCreateForm(false);
      resetForm();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      alert('Erreur lors de la sauvegarde du template');
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      await templateService.deleteTemplate(templateId);
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression du template');
    }
  };

  const handleDuplicateTemplate = async (template: DevisTemplate) => {
    try {
      const duplicateData: CreateTemplateData = {
        name: `${template.name} (Copie)`,
        description: template.description,
        category: template.category,
        tags: [...template.tags],
        isPublic: false,
        items: template.items.map(item => ({ ...item, id: crypto.randomUUID() })),
        clientInfo: template.clientInfo,
        projectInfo: template.projectInfo
      };

      const newTemplate = await templateService.createTemplate(duplicateData);
      setTemplates(prev => [newTemplate, ...prev]);
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
      alert('Erreur lors de la duplication du template');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'construction',
      tags: [],
      isPublic: false
    });
    setSelectedTemplate(null);
    setIsEditing(false);
    setTagInput('');
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Gestion des templates</h2>
            <p className="text-gray-600 mt-1">Créez et gérez vos modèles de devis réutilisables</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Liste des templates */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Actions */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    resetForm();
                    setShowCreateForm(true);
                  }}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau template
                </button>
                
                {currentDevis && (
                  <button
                    onClick={handleCreateFromDevis}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Créer depuis ce devis
                  </button>
                )}
              </div>

              <div className="text-sm text-gray-600">
                {templates.length} template{templates.length > 1 ? 's' : ''}
              </div>
            </div>

            {/* Templates */}
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Chargement...</span>
              </div>
            ) : templates.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun template</h3>
                <p className="text-gray-600 mb-4">Créez votre premier template pour gagner du temps</p>
                <button
                  onClick={() => {
                    resetForm();
                    setShowCreateForm(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Créer un template
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">
                          {TEMPLATE_CATEGORIES[template.category].icon}
                        </span>
                        <div>
                          <h3 className="font-medium text-gray-900 truncate">{template.name}</h3>
                          <p className="text-sm text-gray-500">
                            {TEMPLATE_CATEGORIES[template.category].label}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        {template.isPublic && (
                          <Share2 className="w-4 h-4 text-green-500" title="Public" />
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {template.description}
                    </p>

                    {/* Tags */}
                    {template.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {template.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                          >
                            {tag}
                          </span>
                        ))}
                        {template.tags.length > 2 && (
                          <span className="text-xs text-gray-500">
                            +{template.tags.length - 2}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Métadonnées */}
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <div>{template.items.length} éléments</div>
                      <div>{template.usageCount} utilisations</div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedTemplate(template)}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Voir
                      </button>
                      
                      <button
                        onClick={() => handleEditTemplate(template)}
                        className="flex items-center justify-center px-3 py-2 text-sm text-blue-700 bg-blue-100 rounded hover:bg-blue-200 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => handleDuplicateTemplate(template)}
                        className="flex items-center justify-center px-3 py-2 text-sm text-green-700 bg-green-100 rounded hover:bg-green-200 transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => setShowDeleteConfirm(template.id)}
                        className="flex items-center justify-center px-3 py-2 text-sm text-red-700 bg-red-100 rounded hover:bg-red-200 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar - Détails/Formulaire */}
          {(showCreateForm || selectedTemplate) && (
            <div className="w-96 border-l bg-gray-50 p-6 overflow-y-auto">
              {showCreateForm ? (
                /* Formulaire de création/édition */
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {isEditing ? 'Modifier le template' : 'Nouveau template'}
                    </h3>
                    <button
                      onClick={() => {
                        setShowCreateForm(false);
                        resetForm();
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Nom */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom du template *
                      </label>
                      <input
                        type="text"
                        value={formData.name || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Ex: Rénovation salle de bain"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                      </label>
                      <textarea
                        value={formData.description || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Décrivez ce template..."
                      />
                    </div>

                    {/* Catégorie */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Catégorie
                      </label>
                      <select
                        value={formData.category || 'construction'}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as TemplateCategory }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {Object.entries(TEMPLATE_CATEGORIES).map(([key, category]) => (
                          <option key={key} value={key}>
                            {category.icon} {category.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tags
                      </label>
                      <div className="flex space-x-2 mb-2">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Ajouter un tag..."
                        />
                        <button
                          onClick={addTag}
                          className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {formData.tags && formData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {formData.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {tag}
                              <button
                                onClick={() => removeTag(tag)}
                                className="ml-1 text-blue-600 hover:text-blue-800"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Public */}
                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.isPublic || false}
                          onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">
                          Template public (visible par tous)
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-3 mt-6">
                    <button
                      onClick={() => {
                        setShowCreateForm(false);
                        resetForm();
                      }}
                      className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleSaveTemplate}
                      className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                    >
                      {isEditing ? 'Mettre à jour' : 'Créer'}
                    </button>
                  </div>
                </div>
              ) : selectedTemplate && (
                /* Détails du template */
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Détails du template
                    </h3>
                    <button
                      onClick={() => setSelectedTemplate(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900">{selectedTemplate.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{selectedTemplate.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Catégorie:</span>
                        <div className="font-medium">
                          {TEMPLATE_CATEGORIES[selectedTemplate.category].icon}{' '}
                          {TEMPLATE_CATEGORIES[selectedTemplate.category].label}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Utilisations:</span>
                        <div className="font-medium">{selectedTemplate.usageCount}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Éléments:</span>
                        <div className="font-medium">{selectedTemplate.items.length}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Visibilité:</span>
                        <div className="font-medium">
                          {selectedTemplate.isPublic ? 'Public' : 'Privé'}
                        </div>
                      </div>
                    </div>

                    {selectedTemplate.tags.length > 0 && (
                      <div>
                        <span className="text-sm text-gray-500">Tags:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedTemplate.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Éléments */}
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">
                        Éléments ({selectedTemplate.items.length})
                      </h5>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {selectedTemplate.items.map((item) => (
                          <div key={item.id} className="p-2 bg-white rounded border text-sm">
                            <div className="font-medium">{item.name}</div>
                            <div className="text-gray-600">
                              {item.defaultQuantity} {item.unit} × {item.unitPriceCDF.toLocaleString()} CDF
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Confirmation de suppression */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">Confirmer la suppression</h3>
              </div>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer ce template ? Cette action est irréversible.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={() => handleDeleteTemplate(showDeleteConfirm)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}