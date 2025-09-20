'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ElectronicSignature, SignatureDisplay } from '@/components/ElectronicSignature';
import { FadeIn } from '@/components/ui/FadeIn';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import Link from 'next/link';
import { ArrowLeft, FileCheck, Send, Download } from 'lucide-react';

interface SignatureData {
  clientSignature?: string;
  clientSignatureDate?: Date;
  companySignature?: string;
  companySignatureDate?: Date;
}

export default function DevisSignaturePage() {
  const router = useRouter();
  const [signatures, setSignatures] = useState<SignatureData>({});
  const [currentStep, setCurrentStep] = useState<'client' | 'company' | 'completed'>('client');
  const [isProcessing, setIsProcessing] = useState(false);

  // Données du devis (en production, récupérées depuis l'API)
  const devisData = {
    numeroDevis: 'DEV-2024-001',
    clientName: 'Jean Dupont',
    totalTTC: 77100,
    dateCreation: new Date(),
    validite: 30
  };

  const handleClientSignature = (signatureData: string) => {
    setSignatures(prev => ({
      ...prev,
      clientSignature: signatureData,
      clientSignatureDate: new Date()
    }));
    setCurrentStep('company');
  };

  const handleCompanySignature = (signatureData: string) => {
    setSignatures(prev => ({
      ...prev,
      companySignature: signatureData,
      companySignatureDate: new Date()
    }));
    setCurrentStep('completed');
  };

  const handleFinalizeContract = async () => {
    setIsProcessing(true);
    
    try {
      // Ici vous enverriez les signatures à votre API
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulation
      
      // Redirection vers la page de confirmation
      router.push('/devis/confirmation');
    } catch (error) {
      console.error('Erreur lors de la finalisation:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetSignatures = () => {
    setSignatures({});
    setCurrentStep('client');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <FadeIn>
          <div className="mb-8">
            <Link
              href="/devis/preview"
              className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour à la prévisualisation
            </Link>
          </div>
        </FadeIn>

        {/* En-tête */}
        <FadeIn delay={0.1}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Signature électronique du devis
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Devis N° {devisData.numeroDevis} - {devisData.clientName}
            </p>
          </div>
        </FadeIn>

        {/* Indicateur de progression */}
        <FadeIn delay={0.2}>
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  currentStep === 'client' 
                    ? 'bg-blue-600 text-white' 
                    : signatures.clientSignature 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-300 text-gray-600'
                }`}>
                  1
                </div>
                <span className={`text-sm font-medium ${
                  currentStep === 'client' || signatures.clientSignature 
                    ? 'text-gray-900 dark:text-white' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}>
                  Signature client
                </span>
              </div>

              <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600 mx-4"></div>

              <div className="flex items-center space-x-4">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  currentStep === 'company' 
                    ? 'bg-blue-600 text-white' 
                    : signatures.companySignature 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-300 text-gray-600'
                }`}>
                  2
                </div>
                <span className={`text-sm font-medium ${
                  currentStep === 'company' || signatures.companySignature 
                    ? 'text-gray-900 dark:text-white' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}>
                  Signature entreprise
                </span>
              </div>

              <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600 mx-4"></div>

              <div className="flex items-center space-x-4">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  currentStep === 'completed' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-300 text-gray-600'
                }`}>
                  3
                </div>
                <span className={`text-sm font-medium ${
                  currentStep === 'completed' 
                    ? 'text-gray-900 dark:text-white' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}>
                  Finalisation
                </span>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Résumé du devis */}
        <FadeIn delay={0.3}>
          <AnimatedCard className="mb-8 bg-white dark:bg-gray-800">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Résumé du devis
              </h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Numéro :</span>
                  <p className="font-medium text-gray-900 dark:text-white">{devisData.numeroDevis}</p>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Client :</span>
                  <p className="font-medium text-gray-900 dark:text-white">{devisData.clientName}</p>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Montant TTC :</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(devisData.totalTTC)}
                  </p>
                </div>
              </div>
            </div>
          </AnimatedCard>
        </FadeIn>

        {/* Étape 1: Signature client */}
        {currentStep === 'client' && (
          <FadeIn delay={0.4}>
            <ElectronicSignature
              title="Signature du client"
              subtitle="En tant que client, signez ci-dessous pour accepter les termes et conditions de ce devis."
              onSignatureComplete={handleClientSignature}
              required={true}
            />
          </FadeIn>
        )}

        {/* Étape 2: Signature entreprise */}
        {currentStep === 'company' && (
          <div className="space-y-6">
            <FadeIn delay={0.4}>
              <SignatureDisplay
                signatureData={signatures.clientSignature!}
                signerName={devisData.clientName}
                signatureDate={signatures.clientSignatureDate}
              />
            </FadeIn>

            <FadeIn delay={0.5}>
              <ElectronicSignature
                title="Signature de l'entreprise"
                subtitle="En tant que représentant de l'entreprise, signez ci-dessous pour confirmer l'acceptation du devis."
                onSignatureComplete={handleCompanySignature}
                required={true}
              />
            </FadeIn>
          </div>
        )}

        {/* Étape 3: Finalisation */}
        {currentStep === 'completed' && (
          <div className="space-y-6">
            <FadeIn delay={0.4}>
              <div className="grid md:grid-cols-2 gap-6">
                <SignatureDisplay
                  signatureData={signatures.clientSignature!}
                  signerName={devisData.clientName}
                  signatureDate={signatures.clientSignatureDate}
                />
                <SignatureDisplay
                  signatureData={signatures.companySignature!}
                  signerName="Bâti Devis"
                  signatureDate={signatures.companySignatureDate}
                />
              </div>
            </FadeIn>

            <FadeIn delay={0.5}>
              <AnimatedCard className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <div className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileCheck className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-green-800 dark:text-green-300 mb-2">
                    Devis signé avec succès !
                  </h3>
                  <p className="text-green-700 dark:text-green-400 mb-6">
                    Le devis a été signé par toutes les parties. Vous pouvez maintenant procéder à la finalisation du contrat.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={handleFinalizeContract}
                      disabled={isProcessing}
                      className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white font-medium px-6 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Finalisation...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Finaliser le contrat
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 bg-gray-600 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Imprimer le contrat
                    </button>
                  </div>
                </div>
              </AnimatedCard>
            </FadeIn>
          </div>
        )}

        {/* Actions */}
        {currentStep !== 'completed' && (
          <FadeIn delay={0.6}>
            <div className="mt-8 flex justify-between">
              <button
                onClick={resetSignatures}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium transition-colors"
              >
                Recommencer
              </button>
              
              {signatures.clientSignature && currentStep === 'company' && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Signature client validée ✓
                </p>
              )}
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}