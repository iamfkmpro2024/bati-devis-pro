'use client';

import React, { useState } from 'react';
import { Devis, Currency } from '../types/devis';
import { devisService } from '../services/devisService';
import { useFormValidation } from '../hooks/useFormValidation';
import { devisValidationSchema } from '../utils/validation';
import { useNotifications } from './ToastNotification';
import { FadeIn, AnimatedButton, AnimatedCard } from './AnimatedComponents';
import FormField from './FormField';

interface DevisFormProps {
  onDevisCreate: (devis: Devis) => void;
  initialData?: Partial<Devis>;
}

export default function DevisForm({ onDevisCreate, initialData }: DevisFormProps) {
  const [formData, setFormData] = useState({
    clientName: initialData?.clientName || '',
    clientEmail: initialData?.clientEmail || '',
    clientPhone: initialData?.clientPhone || '',
    clientAddress: initialData?.clientAddress || '',
    projectName: initialData?.projectName || '',
    projectDescription: initialData?.projectDescription || '',
    projectLocation: initialData?.projectLocation || '',
    currency: (initialData?.currency || 'CDF') as Currency
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Hook pour les notifications
  const notifications = useNotifications();

  // Utilisation du hook de validation avancée
  const {
    errors,
    isValid,
    validate,
    validateField,
    clearErrors,
    getFieldError,
    hasFieldError
  } = useFormValidation(formData, {
    schema: {
      clientName: devisValidationSchema.clientName,
      clientEmail: devisValidationSchema.clientEmail,
      clientPhone: devisValidationSchema.clientPhone,
      clientAddress: devisValidationSchema.clientAddress,
      projectName: devisValidationSchema.projectName,
      projectDescription: devisValidationSchema.projectDescription,
      projectLocation: devisValidationSchema.projectLocation
    },
    validateOnChange: false,
    validateOnBlur: true,
    sanitizeOnChange: true
  });

  const handleInputChange = (name: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFieldBlur = (fieldName: string) => {
    validateField(fieldName, formData[fieldName as keyof typeof formData]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation complète du formulaire
    const validationResult = validate(formData);
    if (!validationResult.isValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const newDevis = devisService.createNewDevis(
        formData.projectName,
        formData.clientName,
        formData.projectLocation,
        formData.currency
      );

      // Ajouter les informations complètes
      const completeDevis: Devis = {
        ...newDevis,
        clientEmail: formData.clientEmail,
        clientPhone: formData.clientPhone,
        clientAddress: formData.clientAddress,
        projectDescription: formData.projectDescription
      };

      onDevisCreate(completeDevis);
      clearErrors();
      
      // Notification de succès
      notifications.devisCreated(newDevis.id);
    } catch (error) {
      console.error('Erreur lors de la création du devis:', error);
      // Notification d'erreur
      notifications.error(
        'Erreur de création',
        'Une erreur est survenue lors de la création du devis. Veuillez réessayer.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatedCard className="p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <FadeIn>
        <div className="flex items-center mb-6">
          <div className="w-8 h-8 bg-blue-600 dark:bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
            1
          </div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            Informations du Devis
          </h2>
        </div>
      </FadeIn>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations client */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Nom du client"
            name="clientName"
            type="text"
            value={formData.clientName}
            onChange={(value) => handleInputChange('clientName', value)}
            onBlur={() => handleFieldBlur('clientName')}
            error={getFieldError('clientName')}
            placeholder="Nom complet du client"
            required
          />

          <FormField
            label="Email du client"
            name="clientEmail"
            type="email"
            value={formData.clientEmail}
            onChange={(value) => handleInputChange('clientEmail', value)}
            onBlur={() => handleFieldBlur('clientEmail')}
            error={getFieldError('clientEmail')}
            placeholder="email@exemple.com"
            required
          />

          <FormField
            label="Téléphone du client"
            name="clientPhone"
            type="tel"
            value={formData.clientPhone}
            onChange={(value) => handleInputChange('clientPhone', value)}
            onBlur={() => handleFieldBlur('clientPhone')}
            error={getFieldError('clientPhone')}
            placeholder="+243 XXX XXX XXX"
          />

          <FormField
            label="Devise"
            name="currency"
            type="select"
            value={formData.currency}
            onChange={(value) => handleInputChange('currency', value)}
            options={[
              { value: 'CDF', label: 'Franc Congolais (CDF)' },
              { value: 'USD', label: 'Dollar US (USD)' }
            ]}
            required
          />
        </div>

        <FormField
          label="Adresse du client"
          name="clientAddress"
          type="textarea"
          value={formData.clientAddress}
          onChange={(value) => handleInputChange('clientAddress', value)}
          onBlur={() => handleFieldBlur('clientAddress')}
          error={getFieldError('clientAddress')}
          placeholder="Adresse complète du client"
          rows={2}
          required
        />

        {/* Informations projet */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Informations du projet</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              label="Nom du projet"
              name="projectName"
              type="text"
              value={formData.projectName}
              onChange={(value) => handleInputChange('projectName', value)}
              onBlur={() => handleFieldBlur('projectName')}
              error={getFieldError('projectName')}
              placeholder="Ex: Construction villa 4 chambres"
              required
            />

            <FormField
              label="Localisation du projet"
              name="projectLocation"
              type="text"
              value={formData.projectLocation}
              onChange={(value) => handleInputChange('projectLocation', value)}
              onBlur={() => handleFieldBlur('projectLocation')}
              error={getFieldError('projectLocation')}
              placeholder="Adresse du chantier"
              required
            />
          </div>

          <FormField
            label="Description du projet"
            name="projectDescription"
            type="textarea"
            value={formData.projectDescription}
            onChange={(value) => handleInputChange('projectDescription', value)}
            onBlur={() => handleFieldBlur('projectDescription')}
            error={getFieldError('projectDescription')}
            placeholder="Description détaillée du projet (optionnel)"
            rows={3}
          />
        </div>

        {/* Message d'erreur général */}
        {!isValid && Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-600">
              Veuillez corriger les erreurs ci-dessus avant de continuer.
            </p>
          </div>
        )}

        {/* Bouton de soumission */}
        <div className="flex justify-end">
          <AnimatedButton
            type="submit"
            disabled={isSubmitting || !isValid}
            loading={isSubmitting}
            className={`px-6 py-2 text-white font-medium rounded-md transition-colors ${
              isSubmitting || !isValid
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isSubmitting ? 'Création...' : 'Créer le devis'}
          </AnimatedButton>
        </div>
      </form>

      {/* Informations d'aide */}
      <FadeIn delay={0.3}>
        <div className="mt-6 p-4 bg-blue-50 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Informations importantes
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Les champs marqués d'un * sont obligatoires</li>
                  <li>La devise peut être changée plus tard</li>
                  <li>Le devis sera valide pendant 30 jours par défaut</li>
                  <li>Vous pourrez ajouter des éléments après la création</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>
    </AnimatedCard>
  );
}