'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Save, X, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import DevisForm from '@/components/DevisForm';
import { devisService } from '@/services/devisService';
import type { DevisData } from '@/types/devis';

interface EditPageState {
  devis: DevisData | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  hasChanges: boolean;
  lastSaved: Date | null;
}

const EditDevisPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const devisId = params.id as string;

  const [state, setState] = useState<EditPageState>({
    devis: null,
    loading: true,
    saving: false,
    error: null,
    hasChanges: false,
    lastSaved: null
  });

  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Charger le devis existant
  useEffect(() => {
    const loadDevis = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        
        // Simulation du chargement d'un devis existant
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const mockDevis: DevisData = {
          id: devisId,
          numero: `DEV-${devisId.slice(-6).toUpperCase()}`,
          client: {
            nom: 'Entreprise ABC',
            email: 'contact@entreprise-abc.cd',
            telephone: '+243 123 456 789',
            adresse: '123 Avenue de la Paix, Kinshasa'
          },
          projet: {
            nom: 'Construction Villa Moderne',
            description: 'Construction d\'une villa moderne de 200m² avec finitions haut de gamme',
            adresse: '456 Boulevard du 30 Juin, Gombe, Kinshasa',
            dateDebut: '2024-03-01',
            dateFin: '2024-08-31'
          },
          items: [
            {
              id: '1',
              description: 'Fondations et gros œuvre',
              quantite: 1,
              unite: 'forfait',
              prixUnitaire: 25000,
              total: 25000
            },
            {
              id: '2',
              description: 'Maçonnerie et élévation',
              quantite: 200,
              unite: 'm²',
              prixUnitaire: 150,
              total: 30000
            }
          ],
          conditions: {
            validite: 30,
            acompte: 30,
            delaiPaiement: 15,
            garantie: 12
          },
          notes: 'Devis établi selon les normes de construction en vigueur en RDC.',
          status: 'draft',
          dateCreation: new Date('2024-01-15'),
          dateModification: new Date('2024-01-20')
        };

        setState(prev => ({
          ...prev,
          devis: mockDevis,
          loading: false,
          lastSaved: mockDevis.dateModification
        }));
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: 'Erreur lors du chargement du devis'
        }));
      }
    };

    if (devisId) {
      loadDevis();
    }
  }, [devisId]);

  // Sauvegarde automatique
  useEffect(() => {
    if (!state.hasChanges || !state.devis) return;

    const autoSaveTimer = setTimeout(async () => {
      await handleSave(true); // Sauvegarde silencieuse
    }, 30000); // 30 secondes

    return () => clearTimeout(autoSaveTimer);
  }, [state.hasChanges, state.devis]);

  const handleDevisChange = (updatedDevis: DevisData) => {
    setState(prev => ({
      ...prev,
      devis: updatedDevis,
      hasChanges: true
    }));
  };

  const handleSave = async (silent = false) => {
    if (!state.devis) return;

    try {
      setState(prev => ({ ...prev, saving: true, error: null }));

      // Simulation de la sauvegarde
      await new Promise(resolve => setTimeout(resolve, 1000));

      const updatedDevis = {
        ...state.devis,
        dateModification: new Date()
      };

      setState(prev => ({
        ...prev,
        devis: updatedDevis,
        saving: false,
        hasChanges: false,
        lastSaved: updatedDevis.dateModification
      }));

      if (!silent) {
        // Afficher une notification de succès
        console.log('Devis sauvegardé avec succès');
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        saving: false,
        error: 'Erreur lors de la sauvegarde'
      }));
    }
  };

  const handleExit = () => {
    if (state.hasChanges) {
      setShowExitConfirm(true);
    } else {
      router.push('/gestion');
    }
  };

  const handleExitConfirm = async (saveChanges: boolean) => {
    if (saveChanges && state.hasChanges) {
      await handleSave();
    }
    setShowExitConfirm(false);
    router.push('/gestion');
  };

  const getStatusInfo = () => {
    if (state.saving) {
      return {
        icon: <Clock className="w-4 h-4 text-blue-500 animate-spin" />,
        text: 'Sauvegarde en cours...',
        color: 'text-blue-600'
      };
    }

    if (state.hasChanges) {
      return {
        icon: <AlertTriangle className="w-4 h-4 text-orange-500" />,
        text: 'Modifications non sauvegardées',
        color: 'text-orange-600'
      };
    }

    if (state.lastSaved) {
      return {
        icon: <CheckCircle className="w-4 h-4 text-green-500" />,
        text: `Sauvegardé à ${state.lastSaved.toLocaleTimeString()}`,
        color: 'text-green-600'
      };
    }

    return null;
  };

  if (state.loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du devis...</p>
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Erreur</h2>
          <p className="text-gray-600 mb-4">{state.error}</p>
          <button
            onClick={() => router.push('/gestion')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  if (!state.devis) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Devis introuvable</h2>
          <p className="text-gray-600 mb-4">Le devis demandé n'existe pas ou a été supprimé.</p>
          <button
            onClick={() => router.push('/gestion')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  const statusInfo = getStatusInfo();

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleExit}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">
                    Modifier le devis {state.devis.numero}
                  </h1>
                  <p className="text-sm text-gray-600">
                    Client: {state.devis.client.nom}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {statusInfo && (
                  <div className={`flex items-center gap-2 text-sm ${statusInfo.color}`}>
                    {statusInfo.icon}
                    <span>{statusInfo.text}</span>
                  </div>
                )}

                <button
                  onClick={() => handleSave()}
                  disabled={state.saving || !state.hasChanges}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4" />
                  {state.saving ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu principal */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DevisForm
            initialData={state.devis}
            onDataChange={handleDevisChange}
            mode="edit"
          />
        </div>
      </div>

      {/* Modal de confirmation de sortie */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Modifications non sauvegardées
                </h3>
                <p className="text-sm text-gray-600">
                  Que souhaitez-vous faire ?
                </p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6">
              Vous avez des modifications non sauvegardées. Voulez-vous les sauvegarder avant de quitter ?
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleExitConfirm(false)}
                className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
              >
                Quitter sans sauvegarder
              </button>
              <button
                onClick={() => handleExitConfirm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sauvegarder et quitter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EditDevisPage;