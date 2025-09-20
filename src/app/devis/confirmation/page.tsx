'use client';

import { useState, useEffect } from 'react';
import { FadeIn } from '@/components/ui/FadeIn';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import Link from 'next/link';
import { 
  CheckCircle, 
  Download, 
  Mail, 
  Calendar, 
  FileText, 
  ArrowRight,
  Home,
  Building2
} from 'lucide-react';

export default function DevisConfirmationPage() {
  const [isGeneratingDocuments, setIsGeneratingDocuments] = useState(true);

  // Données du contrat (en production, récupérées depuis l'API)
  const contractData = {
    numeroContrat: 'CONT-2024-001',
    numeroDevis: 'DEV-2024-001',
    clientName: 'Jean Dupont',
    totalTTC: 77100,
    dateSignature: new Date(),
    dateDebutPrevue: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Dans 7 jours
    dureeEstimee: '6 semaines'
  };

  useEffect(() => {
    // Simulation de la génération des documents
    const timer = setTimeout(() => {
      setIsGeneratingDocuments(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleDownloadContract = () => {
    // Ici vous déclencheriez le téléchargement du contrat signé
    console.log('Téléchargement du contrat...');
  };

  const handleSendByEmail = () => {
    // Ici vous déclencheriez l'envoi par email
    console.log('Envoi par email...');
  };

  const handleCreateProject = () => {
    // Ici vous créeriez automatiquement le projet
    console.log('Création du projet...');
  };

  if (isGeneratingDocuments) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <FadeIn>
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Génération des documents...
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Nous préparons votre contrat signé et les documents associés.
            </p>
          </div>
        </FadeIn>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête de confirmation */}
        <FadeIn>
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Contrat signé avec succès !
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Votre devis a été transformé en contrat officiel
            </p>
          </div>
        </FadeIn>

        {/* Informations du contrat */}
        <FadeIn delay={0.1}>
          <AnimatedCard className="mb-8 bg-white dark:bg-gray-800">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Détails du contrat
              </h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Numéro de contrat</span>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {contractData.numeroContrat}
                    </p>
                  </div>
                  
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Client</span>
                    <p className="text-lg font-medium text-gray-900 dark:text-white">
                      {contractData.clientName}
                    </p>
                  </div>
                  
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Montant total</span>
                    <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(contractData.totalTTC)}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Date de signature</span>
                    <p className="text-lg font-medium text-gray-900 dark:text-white">
                      {contractData.dateSignature.toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Début prévu</span>
                    <p className="text-lg font-medium text-gray-900 dark:text-white">
                      {contractData.dateDebutPrevue.toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Durée estimée</span>
                    <p className="text-lg font-medium text-gray-900 dark:text-white">
                      {contractData.dureeEstimee}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </AnimatedCard>
        </FadeIn>

        {/* Actions principales */}
        <FadeIn delay={0.2}>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <AnimatedCard className="bg-white dark:bg-gray-800 hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <Download className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Télécharger le contrat
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Obtenez une copie PDF du contrat signé avec toutes les signatures électroniques.
                </p>
                <button
                  onClick={handleDownloadContract}
                  className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Télécharger PDF
                </button>
              </div>
            </AnimatedCard>

            <AnimatedCard className="bg-white dark:bg-gray-800 hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Envoyer par email
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Envoyez automatiquement le contrat signé au client et conservez une copie.
                </p>
                <button
                  onClick={handleSendByEmail}
                  className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Envoyer maintenant
                </button>
              </div>
            </AnimatedCard>
          </div>
        </FadeIn>

        {/* Prochaines étapes */}
        <FadeIn delay={0.3}>
          <AnimatedCard className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Prochaines étapes
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                    1
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      Création automatique du projet
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Le système va automatiquement créer un projet de suivi avec toutes les informations du contrat.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                    2
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      Planification des travaux
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Organisez le planning et les ressources nécessaires pour le début des travaux.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                    3
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      Suivi et facturation
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Utilisez les outils de suivi intégrés et la facturation automatique.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <button
                  onClick={handleCreateProject}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
                >
                  <Building2 className="w-4 h-4" />
                  Créer le projet maintenant
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </AnimatedCard>
        </FadeIn>

        {/* Navigation */}
        <FadeIn delay={0.4}>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/projets"
              className="inline-flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4" />
              Voir mes projets
            </Link>
            
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium px-6 py-3 rounded-lg transition-colors"
            >
              <Home className="w-4 h-4" />
              Retour à l'accueil
            </Link>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}