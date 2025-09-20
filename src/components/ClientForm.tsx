'use client';

import { useState, useEffect } from 'react';
import { Client, ClientFormData } from '../types/client';
import { clientService } from '../services/clientService';
import { useNotifications } from './ToastNotification';
import { FadeIn, AnimatedButton, AnimatedCard } from './AnimatedComponents';
import FormField from './FormField';

interface ClientFormProps {
  client?: Client;
  onSave: (client: Client) => void;
  onCancel: () => void;
}

export default function ClientForm({ client, onSave, onCancel }: ClientFormProps) {
  const { addNotification } = useNotifications();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<ClientFormData>({
    nom: '',
    prenom: '',
    entreprise: '',
    email: '',
    telephone: '',
    rue: '',
    ville: '',
    codePostal: '',
    pays: 'France',
    siret: '',
    tva: '',
    notes: '',
    typeClient: 'particulier'
  });

  const [errors, setErrors] = useState<Partial<ClientFormData>>({});

  useEffect(() => {
    if (client) {
      setFormData({
        nom: client.nom,
        prenom: client.prenom || '',
        entreprise: client.entreprise || '',
        email: client.email,
        telephone: client.telephone,
        rue: client.adresse.rue,
        ville: client.adresse.ville,
        codePostal: client.adresse.codePostal,
        pays: client.adresse.pays,
        siret: client.siret || '',
        tva: client.tva || '',
        notes: client.notes || '',
        typeClient: client.typeClient
      });
    }
  }, [client]);

  const validateForm = (): boolean => {
    const newErrors: Partial<ClientFormData> = {};

    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom est obligatoire';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est obligatoire';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format d\'email invalide';
    }

    if (!formData.telephone.trim()) {
      newErrors.telephone = 'Le téléphone est obligatoire';
    }

    if (!formData.rue.trim()) {
      newErrors.rue = 'L\'adresse est obligatoire';
    }

    if (!formData.ville.trim()) {
      newErrors.ville = 'La ville est obligatoire';
    }

    if (!formData.codePostal.trim()) {
      newErrors.codePostal = 'Le code postal est obligatoire';
    }

    if (formData.typeClient === 'professionnel' && !formData.entreprise?.trim()) {
      newErrors.entreprise = 'Le nom d\'entreprise est obligatoire pour un professionnel';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      addNotification('Veuillez corriger les erreurs du formulaire', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      let savedClient: Client;
      
      if (client) {
        savedClient = clientService.updateClient(client.id, formData)!;
        addNotification('Client modifié avec succès', 'success');
      } else {
        savedClient = clientService.createClient(formData);
        addNotification('Client créé avec succès', 'success');
      }

      onSave(savedClient);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      addNotification('Erreur lors de la sauvegarde du client', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof ClientFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <AnimatedCard className="max-w-4xl mx-auto">
      <FadeIn>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {client ? 'Modifier le client' : 'Nouveau client'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Type de client */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type de client *
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="typeClient"
                    value="particulier"
                    checked={formData.typeClient === 'particulier'}
                    onChange={(e) => handleInputChange('typeClient', e.target.value as 'particulier' | 'professionnel')}
                    className="mr-2"
                  />
                  Particulier
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="typeClient"
                    value="professionnel"
                    checked={formData.typeClient === 'professionnel'}
                    onChange={(e) => handleInputChange('typeClient', e.target.value as 'particulier' | 'professionnel')}
                    className="mr-2"
                  />
                  Professionnel
                </label>
              </div>
            </div>

            {/* Informations personnelles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Nom *"
                value={formData.nom}
                onChange={(value) => handleInputChange('nom', value)}
                error={errors.nom}
                placeholder="Nom du client"
              />
              
              <FormField
                label="Prénom"
                value={formData.prenom || ''}
                onChange={(value) => handleInputChange('prenom', value)}
                error={errors.prenom}
                placeholder="Prénom du client"
              />
            </div>

            {/* Entreprise (si professionnel) */}
            {formData.typeClient === 'professionnel' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Entreprise *"
                  value={formData.entreprise || ''}
                  onChange={(value) => handleInputChange('entreprise', value)}
                  error={errors.entreprise}
                  placeholder="Nom de l'entreprise"
                />
                
                <FormField
                  label="SIRET"
                  value={formData.siret || ''}
                  onChange={(value) => handleInputChange('siret', value)}
                  error={errors.siret}
                  placeholder="Numéro SIRET"
                />
              </div>
            )}

            {/* Contact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Email *"
                type="email"
                value={formData.email}
                onChange={(value) => handleInputChange('email', value)}
                error={errors.email}
                placeholder="email@exemple.com"
              />
              
              <FormField
                label="Téléphone *"
                type="tel"
                value={formData.telephone}
                onChange={(value) => handleInputChange('telephone', value)}
                error={errors.telephone}
                placeholder="01 23 45 67 89"
              />
            </div>

            {/* Adresse */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Adresse</h3>
              
              <FormField
                label="Rue *"
                value={formData.rue}
                onChange={(value) => handleInputChange('rue', value)}
                error={errors.rue}
                placeholder="Numéro et nom de rue"
              />
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  label="Ville *"
                  value={formData.ville}
                  onChange={(value) => handleInputChange('ville', value)}
                  error={errors.ville}
                  placeholder="Ville"
                />
                
                <FormField
                  label="Code postal *"
                  value={formData.codePostal}
                  onChange={(value) => handleInputChange('codePostal', value)}
                  error={errors.codePostal}
                  placeholder="75000"
                />
                
                <FormField
                  label="Pays"
                  value={formData.pays}
                  onChange={(value) => handleInputChange('pays', value)}
                  placeholder="France"
                />
              </div>
            </div>

            {/* TVA (si professionnel) */}
            {formData.typeClient === 'professionnel' && (
              <FormField
                label="Numéro de TVA"
                value={formData.tva || ''}
                onChange={(value) => handleInputChange('tva', value)}
                error={errors.tva}
                placeholder="FR12345678901"
              />
            )}

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes || ''}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Notes additionnelles..."
              />
            </div>

            {/* Boutons */}
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              
              <AnimatedButton
                type="submit"
                disabled={isSubmitting}
                className={`px-6 py-2 text-white font-medium rounded-md transition-colors ${
                  isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSubmitting ? 'Sauvegarde...' : (client ? 'Modifier' : 'Créer')}
              </AnimatedButton>
            </div>
          </form>
        </div>
      </FadeIn>
    </AnimatedCard>
  );
}