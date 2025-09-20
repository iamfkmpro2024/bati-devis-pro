'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DevisTemplate, TemplateStats } from '../../types/template';
import { templateService } from '../../services/templateService';
import TemplateForm from '../../components/TemplateForm';
import TemplateList from '../../components/TemplateList';

export default function TemplatesPage() {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<DevisTemplate | undefined>();
  const [stats, setStats] = useState<TemplateStats | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    loadStats();
  }, [refreshKey]);

  const loadStats = async () => {
    try {
      const templateStats = await templateService.getStats();
      setStats(templateStats);
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  const handleCreateNew = () => {
    setEditingTemplate(undefined);
    setShowForm(true);
  };

  const handleEdit = (template: DevisTemplate) => {
    setEditingTemplate(template);
    setShowForm(true);
  };

  const handleApply = async (template: DevisTemplate) => {
    try {
      // Appliquer le template (incrémenter le compteur d'utilisation)
      await templateService.applyTemplate(template.id);
      
      // Rediriger vers la page de création de devis avec le template
      router.push(`/devis?template=${template.id}`);
    } catch (error) {
      console.error('Erreur lors de l\'application du template:', error);
      alert('Erreur lors de l\'application du template');
    }
  };

  const handleSave = (template: DevisTemplate) => {
    setShowForm(false);
    setEditingTemplate(undefined);
    setRefreshKey(prev => prev + 1);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTemplate(undefined);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleExport = async () => {
    try {
      const exportData = await templateService.exportTemplates();
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `templates-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
      alert('Erreur lors de l\'export des templates');
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const success = await templateService.importTemplates(text);
      
      if (success) {
        alert('Templates importés avec succès');
        handleRefresh();
      } else {
        alert('Erreur lors de l\'import des templates');
      }
    } catch (error) {
      console.error('Erreur lors de l\'import:', error);
      alert('Erreur lors de l\'import des templates');
    }
    
    // Reset input
    event.target.value = '';
  };

  if (showForm) {
    return (
      <TemplateForm
        template={editingTemplate}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Templates Personnalisés</h1>
              <p className="mt-2 text-gray-600">
                Créez et gérez vos templates de devis pour accélérer votre processus de création
              </p>
            </div>
            <div className="flex gap-3">
              <label className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 cursor-pointer transition-colors">
                📥 Importer
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
              <button
                onClick={handleExport}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                📤 Exporter
              </button>
              <button
                onClick={handleCreateNew}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                + Nouveau Template
              </button>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">📋</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Templates</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.totalTemplates}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-semibold">🌍</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Templates Publics</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.publicTemplates}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-semibold">🔒</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Templates Privés</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.privateTemplates}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <span className="text-orange-600 font-semibold">⭐</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Plus Utilisé</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {stats.mostUsedTemplates[0]?.usageCount || 0} fois
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Répartition par catégorie */}
        {stats && Object.keys(stats.categoryBreakdown).length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Répartition par Catégorie</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Object.entries(stats.categoryBreakdown).map(([category, count]) => (
                <div key={category} className="text-center">
                  <div className="text-2xl mb-2">
                    {/* Icône basée sur la catégorie */}
                    {category === 'residential' && '🏠'}
                    {category === 'commercial' && '🏢'}
                    {category === 'industrial' && '🏭'}
                    {category === 'renovation' && '🔨'}
                    {category === 'infrastructure' && '🛣️'}
                  </div>
                  <div className="text-sm text-gray-600 capitalize">{category}</div>
                  <div className="text-lg font-semibold text-gray-900">{count}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Templates les plus utilisés */}
        {stats && stats.mostUsedTemplates.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Templates les Plus Utilisés</h3>
              <div className="space-y-3">
                {stats.mostUsedTemplates.map((template, index) => (
                  <div key={template.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                        {index + 1}
                      </span>
                      <span className="text-gray-900">{template.name}</span>
                    </div>
                    <span className="text-sm text-gray-500">{template.usageCount} fois</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Templates Récents</h3>
              <div className="space-y-3">
                {stats.recentTemplates.map((template) => (
                  <div key={template.id} className="flex items-center justify-between">
                    <span className="text-gray-900">{template.name}</span>
                    <span className="text-sm text-gray-500">
                      {new Intl.DateTimeFormat('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      }).format(template.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Liste des templates */}
        <TemplateList
          onEdit={handleEdit}
          onApply={handleApply}
          onRefresh={handleRefresh}
        />
      </div>
    </div>
  );
}