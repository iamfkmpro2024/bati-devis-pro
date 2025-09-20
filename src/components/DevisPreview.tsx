'use client';

import { DevisData } from '@/types/devis';
import { ExportButtons } from './ExportButtons';
import { FadeIn } from './ui/FadeIn';
import { AnimatedCard } from './ui/AnimatedCard';
import Link from 'next/link';
import { PenTool } from 'lucide-react';

interface DevisPreviewProps {
  devisData: DevisData;
  className?: string;
}

export function DevisPreview({ devisData, className = '' }: DevisPreviewProps) {
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  return (
    <div className={className}>
      {/* Boutons d'export */}
      <FadeIn>
        <div className="mb-6">
          <ExportButtons 
            devisData={devisData} 
            elementId="devis-preview-content"
            className="justify-center sm:justify-start"
          />
        </div>
      </FadeIn>

      {/* Contenu du devis à exporter */}
      <AnimatedCard id="devis-preview-content" className="bg-white dark:bg-gray-800 shadow-lg">
        <div className="p-8">
          {/* En-tête du devis */}
          <div className="border-b border-gray-200 dark:border-gray-700 pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  DEVIS
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  N° {devisData.numeroDevis || 'DRAFT'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Date d'émission
                </p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formatDate(devisData.dateCreation || new Date())}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Valide jusqu'au
                </p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formatDate(
                    new Date(Date.now() + (devisData.validite || 30) * 24 * 60 * 60 * 1000)
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Informations client */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Informations client
              </h2>
              <div className="space-y-2">
                <p className="text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Nom :</span> {devisData.client?.nom || 'Non renseigné'}
                </p>
                <p className="text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Email :</span> {devisData.client?.email || 'Non renseigné'}
                </p>
                {devisData.client?.telephone && (
                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Téléphone :</span> {devisData.client.telephone}
                  </p>
                )}
                {devisData.client?.adresse && (
                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Adresse :</span> {devisData.client.adresse}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Détails du projet
              </h2>
              <div className="space-y-2">
                <p className="text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Type :</span> {devisData.typeProjet || 'Non spécifié'}
                </p>
                {devisData.surface && (
                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Surface :</span> {devisData.surface} m²
                  </p>
                )}
                {devisData.description && (
                  <div className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Description :</span>
                    <p className="mt-1 text-sm leading-relaxed">{devisData.description}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Prestations */}
          {devisData.prestations && devisData.prestations.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Prestations
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700">
                      <th className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">
                        Prestation
                      </th>
                      <th className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-center font-semibold text-gray-900 dark:text-white">
                        Quantité
                      </th>
                      <th className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                        Prix unitaire
                      </th>
                      <th className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {devisData.prestations.map((prestation, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-gray-900 dark:text-white">
                          {prestation.nom}
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-center text-gray-900 dark:text-white">
                          {prestation.quantite || 1}
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-right text-gray-900 dark:text-white">
                          {formatCurrency(prestation.prixUnitaire || 0)}
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(prestation.total || 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Totaux */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="flex justify-end">
              <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between text-gray-700 dark:text-gray-300">
                  <span>Sous-total HT :</span>
                  <span className="font-semibold">{formatCurrency(devisData.sousTotal || 0)}</span>
                </div>
                <div className="flex justify-between text-gray-700 dark:text-gray-300">
                  <span>TVA (20%) :</span>
                  <span className="font-semibold">{formatCurrency(devisData.tva || 0)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2">
                  <span>Total TTC :</span>
                  <span>{formatCurrency(devisData.totalTTC || 0)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Conditions générales
            </h3>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <p>• Ce devis est valable {devisData.validite || 30} jours à compter de sa date d'émission.</p>
              <p>• Les prix sont exprimés en euros TTC.</p>
              <p>• Un acompte de 30% sera demandé à la signature du devis.</p>
              <p>• Les travaux débuteront après validation du devis et réception de l'acompte.</p>
              <p>• Toute modification en cours de chantier fera l'objet d'un avenant.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/devis/signature"
                className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
              >
                <PenTool className="w-4 h-4" />
                Signer électroniquement
              </Link>
              <button className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white font-medium px-6 py-3 rounded-lg transition-colors">
                Envoyer par email
              </button>
              <button className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium px-6 py-3 rounded-lg transition-colors">
                Modifier le devis
              </button>
            </div>
          </div>

          {/* Signature */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Signature du client
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Bon pour accord, lu et approuvé
                </p>
                <div className="h-16 border border-gray-300 dark:border-gray-600 rounded"></div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Signature de l'entreprise
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Bâti Devis
                </p>
                <div className="h-16 border border-gray-300 dark:border-gray-600 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </AnimatedCard>
    </div>
  );
}