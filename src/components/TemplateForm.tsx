'use client';

import React, { useState, useEffect } from 'react';
import { 
  DevisTemplate, 
  CreateTemplateRequest, 
  TemplateItem, 
  TemplateCategory,
  TEMPLATE_CATEGORIES 
} from '../types/template';
import { templateService } from '../services/templateService';

interface TemplateFormProps {
  template?: DevisTemplate;
  onSave: (template: DevisTemplate) => void;
  onCancel: () => void;
}

export default function TemplateForm({ template, onSave, onCancel }: TemplateFormProps) {
  const [formData, setFormData] = useState<CreateTemplateRequest>({
    name: '',
    description: '',
    category: 'residential',
    tags: [],
    items: [],
    currency: 'BOTH',
    taxRate: 16,
    isPublic: false,
    defaultProject: {
      name: '',
      description: ''
    },
    defaultConditions: {
      validityDays: 30,
      paymentTerms: '',
      warranty: '',
      notes: ''
    }
  });

  const [newTag, setNewTag] = useState('');
  const [newItem, setNewItem] = useState<Omit<TemplateItem, 'id'>>({
    workItemId: '',
    name: '',
    description: '',
    unit: 'm²',
    unitPriceCDF: 0,
    unitPriceUSD: 0,
    defaultQuantity: 1,
    categoryName: '',
    subCategoryName: '',
    isOptional: false
  });
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        description: template.description,
        category: template.category,
        tags: [...template.tags],
        items: template.items.map(item => ({ ...item })),
        currency: template.currency,
        taxRate: template.taxRate,
        isPublic: template.isPublic,
        defaultProject: template.defaultProject ? { ...template.defaultProject } : {
          name: '',
          description: ''
        },
        defaultConditions: template.defaultConditions ? { ...template.defaultConditions } : {
          validityDays: 30,
          paymentTerms: '',
          warranty: '',
          notes: ''
        }
      });
    }
  }, [template]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom du template est requis';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'La description est requise';
    }

    if (formData.items.length === 0) {
      newErrors.items = 'Au moins un élément est requis';
    }

    if (formData.taxRate < 0 || formData.taxRate > 100) {
      newErrors.taxRate = 'Le taux de TVA doit être entre 0 et 100%';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      let savedTemplate: DevisTemplate;
      
      if (template) {
        savedTemplate = await templateService.updateTemplate(template.id, formData) as DevisTemplate;
      } else {
        savedTemplate = await templateService.createTemplate(formData);
      }
      
      onSave(savedTemplate);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      setErrors({ general: 'Erreur lors de la sauvegarde du template' });
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleAddItem = () => {
    if (!newItem.name.trim() || !newItem.categoryName.trim()) return;

    const itemWithId = {
      ...newItem,
      id: Date.now().toString()
    };

    if (editingItemIndex !== null) {
      const updatedItems = [...formData.items];
      updatedItems[editingItemIndex] = itemWithId;
      setFormData(prev => ({ ...prev, items: updatedItems }));
      setEditingItemIndex(null);
    } else {
      setFormData(prev => ({
        ...prev,
        items: [...prev.items, itemWithId]
      }));
    }

    setNewItem({
      workItemId: '',
      name: '',
      description: '',
      unit: 'm²',
      unitPriceCDF: 0,
      unitPriceUSD: 0,
      defaultQuantity: 1,
      categoryName: '',
      subCategoryName: '',
      isOptional: false
    });
    setShowItemForm(false);
  };

  const handleEditItem = (index: number) => {
    const item = formData.items[index];
    setNewItem({ ...item });
    setEditingItemIndex(index);
    setShowItemForm(true);
  };

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const units = ['m²', 'm³', 'ml', 'u', 'kg', 'h', 'forfait'];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {template ? 'Modifier le template' : 'Nouveau template'}
        </h2>
        <button
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      {errors.general && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations générales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du template *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ex: Villa moderne standard"
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catégorie *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as TemplateCategory }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.entries(TEMPLATE_CATEGORIES).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.icon} {value.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Description détaillée du template..."
          />
          {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ajouter un tag..."
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Ajouter
            </button>
          </div>
        </div>

        {/* Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Devise
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="CDF">CDF uniquement</option>
              <option value="USD">USD uniquement</option>
              <option value="BOTH">CDF et USD</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Taux de TVA (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={formData.taxRate}
              onChange={(e) => setFormData(prev => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.taxRate ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.taxRate && <p className="mt-1 text-sm text-red-600">{errors.taxRate}</p>}
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isPublic"
              checked={formData.isPublic}
              onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="isPublic" className="ml-2 block text-sm text-gray-900">
              Template public
            </label>
          </div>
        </div>

        {/* Éléments du template */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Éléments du template</h3>
            <button
              type="button"
              onClick={() => setShowItemForm(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              + Ajouter un élément
            </button>
          </div>

          {errors.items && <p className="mb-4 text-sm text-red-600">{errors.items}</p>}

          {/* Liste des éléments */}
          <div className="space-y-2 mb-4">
            {formData.items.map((item, index) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div className="flex-1">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-gray-600">
                    {item.categoryName} • {item.defaultQuantity} {item.unit} • 
                    {formData.currency !== 'USD' && ` ${item.unitPriceCDF.toLocaleString()} CDF`}
                    {formData.currency === 'BOTH' && ' / '}
                    {formData.currency !== 'CDF' && ` ${item.unitPriceUSD} USD`}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditItem(index)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Formulaire d'ajout/édition d'élément */}
          {showItemForm && (
            <div className="p-4 border border-gray-300 rounded-md bg-gray-50">
              <h4 className="font-medium mb-3">
                {editingItemIndex !== null ? 'Modifier l\'élément' : 'Nouvel élément'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom *
                  </label>
                  <input
                    type="text"
                    value={newItem.name}
                    onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Catégorie *
                  </label>
                  <input
                    type="text"
                    value={newItem.categoryName}
                    onChange={(e) => setNewItem(prev => ({ ...prev, categoryName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sous-catégorie
                  </label>
                  <input
                    type="text"
                    value={newItem.subCategoryName}
                    onChange={(e) => setNewItem(prev => ({ ...prev, subCategoryName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unité
                  </label>
                  <select
                    value={newItem.unit}
                    onChange={(e) => setNewItem(prev => ({ ...prev, unit: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {units.map(unit => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantité par défaut
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newItem.defaultQuantity}
                    onChange={(e) => setNewItem(prev => ({ ...prev, defaultQuantity: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {formData.currency !== 'USD' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix unitaire CDF
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newItem.unitPriceCDF}
                      onChange={(e) => setNewItem(prev => ({ ...prev, unitPriceCDF: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}
                {formData.currency !== 'CDF' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix unitaire USD
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newItem.unitPriceUSD}
                      onChange={(e) => setNewItem(prev => ({ ...prev, unitPriceUSD: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newItem.description}
                  onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mt-4 flex items-center">
                <input
                  type="checkbox"
                  id="isOptional"
                  checked={newItem.isOptional}
                  onChange={(e) => setNewItem(prev => ({ ...prev, isOptional: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isOptional" className="ml-2 block text-sm text-gray-900">
                  Élément optionnel
                </label>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {editingItemIndex !== null ? 'Modifier' : 'Ajouter'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowItemForm(false);
                    setEditingItemIndex(null);
                    setNewItem({
                      workItemId: '',
                      name: '',
                      description: '',
                      unit: 'm²',
                      unitPriceCDF: 0,
                      unitPriceUSD: 0,
                      defaultQuantity: 1,
                      categoryName: '',
                      subCategoryName: '',
                      isOptional: false
                    });
                  }}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {template ? 'Modifier' : 'Créer'} le template
          </button>
        </div>
      </form>
    </div>
  );
}