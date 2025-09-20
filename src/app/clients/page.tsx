'use client';

import { useState, useEffect } from 'react';
import { Client, ClientStats } from '../../types/client';
import { clientService } from '../../services/clientService';
import { useNotifications } from '../../components/ToastNotification';
import { FadeIn, SlideIn, StaggerContainer, AnimatedCard } from '../../components/AnimatedComponents';
import ClientForm from '../../components/ClientForm';
import ClientList from '../../components/ClientList';

export default function ClientsPage() {
  const { addNotification } = useNotifications();
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | undefined>();
  const [stats, setStats] = useState<ClientStats>({
    total: 0,
    actifs: 0,
    prospects: 0,
    particuliers: 0,
    professionnels: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = () => {
    const clientStats = clientService.getClientStats();
    setStats(clientStats);
  };

  const handleNewClient = () => {
    setEditingClient(undefined);
    setShowForm(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setShowForm(true);
  };

  const handleSaveClient = (client: Client) => {
    setShowForm(false);
    setEditingClient(undefined);
    loadStats(); // Recharger les statistiques
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingClient(undefined);
  };

  const handleExportClients = () => {
    try {
      const exportData = clientService.exportClients();
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clients-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addNotification('Export réalisé avec succès', 'success');
    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
      addNotification('Erreur lors de l\'export', 'error');
    }
  };

  const handleImportClients = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const success = clientService.importClients(content);
        if (success) {
          addNotification('Import réalisé avec succès', 'success');
          loadStats();
        } else {
          addNotification('Erreur lors de l\'import: format invalide', 'error');
        }
      } catch (error) {
        console.error('Erreur lors de l\'import:', error);
        addNotification('Erreur lors de l\'import du fichier', 'error');
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  if (showForm) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ClientForm
            client={editingClient}
            onSave={handleSaveClient}
            onCancel={handleCancelForm}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <FadeIn>
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">
                  Gestion des Clients
                </h1>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Import/Export */}
                <div className="flex items-center space-x-2">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportClients}
                    className="hidden"
                    id="import-clients"
                  />
                  <label
                    htmlFor="import-clients"
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                    </svg>
                    Importer
                  </label>
                  
                  <button
                    onClick={handleExportClients}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Exporter
                  </button>
                </div>

                {/* Nouveau client */}
                <button
                  onClick={handleNewClient}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Nouveau Client
                </button>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistiques */}
        <SlideIn direction="up" delay={0.2}>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <AnimatedCard className="p-6 text-center">
              <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600 mt-1">Total Clients</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600">{stats.actifs}</div>
              <div className="text-sm text-gray-600 mt-1">Actifs</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-6 text-center">
              <div className="text-3xl font-bold text-yellow-600">{stats.prospects}</div>
              <div className="text-sm text-gray-600 mt-1">Prospects</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-6 text-center">
              <div className="text-3xl font-bold text-purple-600">{stats.particuliers}</div>
              <div className="text-sm text-gray-600 mt-1">Particuliers</div>
            </AnimatedCard>
            
            <AnimatedCard className="p-6 text-center">
              <div className="text-3xl font-bold text-indigo-600">{stats.professionnels}</div>
              <div className="text-sm text-gray-600 mt-1">Professionnels</div>
            </AnimatedCard>
          </div>
        </SlideIn>

        {/* Liste des clients */}
        <SlideIn direction="up" delay={0.4}>
          <ClientList onEditClient={handleEditClient} />
        </SlideIn>
      </div>
    </div>
  );
}