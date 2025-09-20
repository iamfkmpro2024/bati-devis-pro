'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Devis, DevisItem, WorkItem, Currency } from '../../types/devis';
import { devisService } from '../../services/devisService';
import { useAutoSave, useAutoSaveRecovery } from '../../hooks/useAutoSave';
import { useNotifications } from '../../components/ToastNotification';
import { FadeIn, SlideIn, StaggerContainer, AnimatedCard } from '../../components/AnimatedComponents';
import DevisForm from '../../components/DevisForm';
import CategorySelector from '../../components/CategorySelector';
import WorkItemList from '../../components/WorkItemList';
import DevisSummary from '../../components/DevisSummary';
import DevisCalculations from '../../components/DevisCalculations';
import TemplateSelector from '../../components/TemplateSelector';
import TemplateManager from '../../components/TemplateManager';
import PDFExportModal from '../../components/PDFExportModal';
import { ApplyTemplateOptions, DevisTemplate } from '../../types/template';
import { templateService } from '../../services/templateService';

export default function DevisPage() {
  const [urlParams, setUrlParams] = useState<URLSearchParams | null>(null);

  // Initialiser les paramètres URL côté client
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUrlParams(new URLSearchParams(window.location.search));
    }
  }, []);

  // État principal du devis
  const [devis, setDevis] = useState<Devis>({
    id: `devis-${Date.now()}`,
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    projectName: '',
    projectDescription: '',
    projectLocation: '',
    items: [],
    subtotal: 0,
    taxRate: 16, // TVA standard en RDC
    discountRate: 0,
    total: 0,
    currency: 'CDF',
    status: 'draft',
    createdAt: new Date(),
    updatedAt: new Date()
  });

  // États de l'interface
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [currency, setCurrency] = useState<Currency>('CDF');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showRecoveryDialog, setShowRecoveryDialog] = useState<boolean>(false);

  // Hook pour les notifications
  const notifications = useNotifications();

  // États des templates
  const [showTemplateSelector, setShowTemplateSelector] = useState<boolean>(false);
  const [showTemplateManager, setShowTemplateManager] = useState<boolean>(false);
  
  // État du modal PDF
  const [showPDFExportModal, setShowPDFExportModal] = useState<boolean>(false);

  // Hook de récupération de sauvegarde automatique
  const { recoverAutoSave, clearRecovery } = useAutoSaveRecovery(`devis-autosave-${devis.id}`);

  // Fonction de sauvegarde automatique
  const handleAutoSave = useCallback(async (data: Partial<Devis>) => {
    try {
      // Simulation de sauvegarde (remplacer par appel API réel)
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Devis sauvegardé automatiquement:', data);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde automatique:', error);
      throw error;
    }
  }, []);

  // Hook de sauvegarde automatique
  const { saveNow, clearAutoSave, lastSaved, isSaving, hasUnsavedChanges } = useAutoSave({
    data: devis,
    onSave: handleAutoSave,
    delay: 3000, // Sauvegarde après 3 secondes d'inactivité
    enabled: true,
    storageKey: `devis-autosave-${devis.id}`
  });

  // Vérification de récupération au chargement
  useEffect(() => {
    const recovery = recoverAutoSave();
    if (recovery.data && recovery.timestamp) {
      const recoveryDate = new Date(recovery.timestamp);
      const timeDiff = Date.now() - recoveryDate.getTime();
      
      // Proposer la récupération si la sauvegarde a moins de 24h
      if (timeDiff < 24 * 60 * 60 * 1000) {
        setShowRecoveryDialog(true);
      }
    }
  }, [recoverAutoSave]);

  // Appliquer un template si spécifié dans l'URL
  useEffect(() => {
    const applyTemplateFromUrl = async () => {
      if (!urlParams) return;
      
      const templateId = urlParams.get('template');
      if (templateId) {
        try {
          const template = await templateService.getTemplate(templateId);
          if (template) {
            await handleApplyTemplate(template, {
              includeClientInfo: true,
              includeProjectInfo: true,
              includeConditions: true,
              resetExistingItems: true
            });
            showNotification('success', `Template "${template.name}" appliqué avec succès !`);
          }
        } catch (error) {
          console.error('Erreur lors de l\'application du template:', error);
          showNotification('error', 'Erreur lors de l\'application du template');
        }
      }
    };

    applyTemplateFromUrl();
  }, [urlParams]);

  // Fonction pour afficher les notifications (remplacée par le hook)
  const showNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    switch (type) {
      case 'success':
        notifications.success('Succès', message);
        break;
      case 'error':
        notifications.error('Erreur', message);
        break;
      case 'info':
        notifications.info('Information', message);
        break;
    }
  }, [notifications]);

  // Fonction de récupération des données sauvegardées
  const handleRecoverData = useCallback(() => {
    const recovery = recoverAutoSave();
    if (recovery.data) {
      setDevis(recovery.data as Devis);
      showNotification('success', 'Données récupérées avec succès !');
    }
    setShowRecoveryDialog(false);
  }, [recoverAutoSave, showNotification]);

  // Fonction pour ignorer la récupération
  const handleIgnoreRecovery = useCallback(() => {
    clearRecovery();
    setShowRecoveryDialog(false);
  }, [clearRecovery]);

  // Fonction de sauvegarde manuelle
  const handleManualSave = useCallback(async () => {
    try {
      await saveNow();
      showNotification('success', 'Devis sauvegardé !');
    } catch (error) {
      showNotification('error', 'Erreur lors de la sauvegarde');
    }
  }, [saveNow, showNotification]);

  // Mise à jour des informations du devis
  const handleUpdateDevis = useCallback((updatedFields: Partial<Devis>) => {
    setDevis(prev => {
      const updated = {
        ...prev,
        ...updatedFields,
        updatedAt: new Date()
      };
      
      // Recalculer les totaux
      const subtotal = updated.items.reduce((sum, item) => {
        const price = currency === 'USD' ? (item.unitPriceUSD || 0) : item.unitPriceCDF;
        return sum + (price * item.quantity);
      }, 0);
      
      const taxAmount = subtotal * (updated.taxRate / 100);
      const discountAmount = subtotal * (updated.discountRate / 100);
      const total = subtotal + taxAmount - discountAmount;
      
      return {
        ...updated,
        subtotal,
        total
      };
    });
  }, [currency]);

  // Ajout d'un élément au devis
  const handleAddItem = useCallback(async (workItem: WorkItem, quantity: number) => {
    setIsLoading(true);
    try {
      const newItem: DevisItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        workItemId: workItem.id,
        name: workItem.name,
        description: workItem.description,
        unit: workItem.unit,
        unitPriceCDF: workItem.unitPriceCDF,
        unitPriceUSD: workItem.unitPriceUSD,
        quantity,
        categoryName: workItem.categoryName,
        subCategoryName: workItem.subCategoryName
      };

      setDevis(prev => ({
        ...prev,
        items: [...prev.items, newItem],
        updatedAt: new Date()
      }));

      showNotification('success', `${workItem.name} ajouté au devis (${quantity} ${workItem.unit})`);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'élément:', error);
      showNotification('error', 'Erreur lors de l\'ajout de l\'élément');
    } finally {
      setIsLoading(false);
    }
  }, [showNotification]);

  // Suppression d'un élément du devis
  const handleRemoveItem = useCallback((itemId: string) => {
    const item = devis.items.find(i => i.id === itemId);
    if (item) {
      setDevis(prev => ({
        ...prev,
        items: prev.items.filter(i => i.id !== itemId),
        updatedAt: new Date()
      }));
      showNotification('info', `${item.name} supprimé du devis`);
    }
  }, [devis.items, showNotification]);

  // Mise à jour de la quantité d'un élément
  const handleUpdateItemQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(itemId);
      return;
    }

    setDevis(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      ),
      updatedAt: new Date()
    }));
    
    showNotification('success', 'Quantité mise à jour');
  }, [handleRemoveItem, showNotification]);

  // Gestionnaires de templates
  const handleApplyTemplate = useCallback(async (template: DevisTemplate, options: ApplyTemplateOptions) => {
    try {
      setIsLoading(true);
      const appliedDevis = await templateService.applyTemplate(template, devis, options);
      
      setDevis(appliedDevis);
      showNotification('success', 'Template appliqué avec succès');
      setShowTemplateSelector(false);
    } catch (error) {
      console.error('Erreur lors de l\'application du template:', error);
      showNotification('error', 'Erreur lors de l\'application du template');
    } finally {
      setIsLoading(false);
    }
  }, [devis, showNotification]);

  const handleOpenTemplateSelector = () => {
    setShowTemplateSelector(true);
  };

  const handleOpenTemplateManager = () => {
    setShowTemplateManager(true);
  };

  // Gestionnaire du modal PDF
  const handleOpenPDFExport = () => {
    setShowPDFExportModal(true);
  };

  const handleClosePDFExport = () => {
    setShowPDFExportModal(false);
  };

  // Navigation entre les étapes
  const handleNextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Validation des étapes
  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(devis.clientName && devis.projectName);
      case 2:
        return true; // La sélection de catégorie est optionnelle
      case 3:
        return true; // L'ajout d'éléments est optionnel à cette étape
      case 4:
        return devis.items.length > 0;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <FadeIn>
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">
                  Création de Devis
                </h1>
                <div className="ml-4 text-sm text-gray-600">
                  {devis.projectName && `- ${devis.projectName}`}
                </div>
              </div>
              
              {/* Sélecteur de devise et actions */}
              <div className="flex items-center space-x-4">
                {/* Boutons Templates */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleOpenTemplateSelector}
                    className="flex items-center px-3 py-2 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Templates
                  </button>
                  
                  <button
                    onClick={handleOpenTemplateManager}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Gérer
                  </button>
              </div>

              {/* Bouton Export PDF */}
              {devis.items.length > 0 && (
                <button
                  onClick={handleOpenPDFExport}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export PDF
                </button>
              )}

              <div className="flex items-center space-x-2">
                <label htmlFor="currency" className="text-sm font-medium text-gray-700">
                  Devise:
                </label>
                <select
                  id="currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="CDF">Franc Congolais (CDF)</option>
                  <option value="USD">Dollar US (USD)</option>
                </select>
              </div>
              
              {devis.items.length > 0 && (
                <div className="text-sm font-medium text-green-600">
                  Total: {devisService.formatCurrency(devis.total, currency === 'USD' ? 'USD' : 'CDF')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Indicateur de progression */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-8">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    step === currentStep
                      ? 'bg-blue-600 text-white'
                      : step < currentStep
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}>
                    {step < currentStep ? '✓' : step}
                  </div>
                  <div className={`ml-2 text-sm font-medium ${
                    step === currentStep ? 'text-blue-600' : step < currentStep ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {step === 1 && 'Informations'}
                    {step === 2 && 'Catégories'}
                    {step === 3 && 'Éléments'}
                    {step === 4 && 'Récapitulatif'}
                  </div>
                  {step < 4 && (
                    <div className={`ml-4 w-8 h-0.5 ${
                      step < currentStep ? 'bg-green-600' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            
            {/* Navigation */}
            <div className="flex items-center space-x-3">
              {/* Indicateur de sauvegarde */}
              <div className="flex items-center space-x-2 text-sm">
                {isSaving && (
                  <div className="flex items-center text-blue-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-1"></div>
                    Sauvegarde...
                  </div>
                )}
                {!isSaving && lastSaved && (
                  <div className="text-green-600">
                    ✓ Sauvegardé à {lastSaved.toLocaleTimeString()}
                  </div>
                )}
                {!isSaving && hasUnsavedChanges && (
                  <div className="text-orange-600">
                    ● Modifications non sauvegardées
                  </div>
                )}
                <button
                  onClick={handleManualSave}
                  disabled={isSaving}
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  Sauvegarder maintenant
                </button>
              </div>
              
              <button
                onClick={handlePrevStep}
                disabled={currentStep === 1}
                className={`px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  currentStep === 1
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-600 text-white hover:bg-gray-700'
                }`}
              >
                Précédent
              </button>
              
              <button
                onClick={handleNextStep}
                disabled={currentStep === 4 || !isStepValid(currentStep)}
                className={`px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  currentStep === 4 || !isStepValid(currentStep)
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {currentStep === 4 ? 'Terminé' : 'Suivant'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-8">
            {/* Étape 1: Informations du devis */}
            {currentStep >= 1 && (
              <SlideIn direction="left" delay={100}>
                <DevisForm
                  devis={devis}
                  onUpdateDevis={handleUpdateDevis}
                  isActive={currentStep === 1}
                />
              </SlideIn>
            )}

            {/* Étape 2: Sélection des catégories */}
            {currentStep >= 2 && (
              <SlideIn direction="left" delay={200}>
                <div className={currentStep !== 2 ? 'opacity-50' : ''}>
                  <CategorySelector
                    selectedCategoryId={selectedCategoryId}
                    selectedSubCategoryId={selectedSubCategoryId}
                    onCategorySelect={setSelectedCategoryId}
                    onSubCategorySelect={setSelectedSubCategoryId}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                  />
                </div>
              </SlideIn>
            )}

            {/* Étape 3: Liste des éléments */}
            {currentStep >= 3 && (
              <SlideIn direction="left" delay={300}>
                <div className={currentStep !== 3 ? 'opacity-50' : ''}>
                  <WorkItemList
                    categoryId={selectedCategoryId}
                    subCategoryId={selectedSubCategoryId}
                    currency={currency}
                    onAddItem={handleAddItem}
                    searchTerm={searchTerm}
                  />
                </div>
              </SlideIn>
            )}
          </div>

          {/* Colonne latérale - Récapitulatif */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              <SlideIn direction="right" delay={400}>
                <DevisCalculations
                  devis={devis}
                  onUpdate={handleUpdateDevis}
                />
              </SlideIn>
              
              <SlideIn direction="right" delay={500}>
                <DevisSummary
                  devis={devis}
                  currency={currency}
                  onUpdateDevis={handleUpdateDevis}
                  onRemoveItem={handleRemoveItem}
                  onUpdateItemQuantity={handleUpdateItemQuantity}
                />
              </SlideIn>
            </div>
          </div>
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-4">
            <svg className="animate-spin h-6 w-6 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-gray-700">Traitement en cours...</span>
          </div>
        </div>
      )}

      {/* Boîte de dialogue de récupération */}
      {showRecoveryDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">
                  Récupération de données
                </h3>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-sm text-gray-600">
                Nous avons trouvé une sauvegarde automatique de votre devis. 
                Souhaitez-vous récupérer ces données ?
              </p>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleIgnoreRecovery}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                Ignorer
              </button>
              <button
                onClick={handleRecoverData}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Récupérer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Composants de templates */}
      <TemplateSelector
        isOpen={showTemplateSelector}
        onClose={() => setShowTemplateSelector(false)}
        onApplyTemplate={handleApplyTemplate}
      />

      <TemplateManager
        isOpen={showTemplateManager}
        onClose={() => setShowTemplateManager(false)}
        currentDevis={devis}
      />

      {/* Modal d'export PDF */}
      <PDFExportModal
        devis={devis}
        isOpen={showPDFExportModal}
        onClose={handleClosePDFExport}
      />
      </FadeIn>
    </div>
  );
}