'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BillingService } from '@/services/billingService';
import { Invoice } from '@/types/billing';
import { FadeIn } from '@/components/ui/FadeIn';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Edit, 
  Download, 
  Send, 
  Trash2,
  CheckCircle,
  AlertTriangle,
  Clock,
  FileText,
  User,
  Building,
  Calendar,
  Euro,
  CreditCard,
  Printer
} from 'lucide-react';

export default function FactureDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  const billingService = BillingService.getInstance();

  useEffect(() => {
    if (params.id) {
      loadInvoice(params.id as string);
    }
  }, [params.id]);

  const loadInvoice = (invoiceId: string) => {
    setLoading(true);
    const foundInvoice = billingService.getInvoiceById(invoiceId);
    setInvoice(foundInvoice);
    setLoading(false);
  };

  const getStatusIcon = (statut: Invoice['statut']) => {
    switch (statut) {
      case 'brouillon':
        return <Edit className="w-5 h-5 text-gray-500" />;
      case 'envoyee':
        return <Send className="w-5 h-5 text-blue-500" />;
      case 'payee':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'en_retard':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'annulee':
        return <Clock className="w-5 h-5 text-gray-400" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (statut: Invoice['statut']) => {
    const labels = {
      brouillon: 'Brouillon',
      envoyee: 'Envoyée',
      payee: 'Payée',
      en_retard: 'En retard',
      annulee: 'Annulée'
    };
    return labels[statut];
  };

  const getStatusColor = (statut: Invoice['statut']) => {
    switch (statut) {
      case 'brouillon':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      case 'envoyee':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'payee':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'en_retard':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'annulee':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatCurrency = (amount: number, devise: 'EUR' | 'XOF') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: devise
    }).format(amount);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    // Ici on implémenterait la génération PDF
    console.log('Téléchargement PDF de la facture:', invoice?.numeroFacture);
  };

  const handleSendEmail = () => {
    // Ici on implémenterait l'envoi par email
    console.log('Envoi par email de la facture:', invoice?.numeroFacture);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement de la facture...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Facture introuvable
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            La facture demandée n'existe pas ou a été supprimée.
          </p>
          <Link
            href="/facturation"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à la facturation
          </Link>
        </div>
      </div>
    );
  }

  const totalPaid = invoice.paiements.reduce((acc, payment) => acc + payment.montant, 0);
  const remainingAmount = invoice.totalTTC - totalPaid;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <FadeIn>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Link
                href="/facturation"
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {invoice.numeroFacture}
                </h1>
                <div className="flex items-center gap-3 mt-2">
                  {getStatusIcon(invoice.statut)}
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(invoice.statut)}`}>
                    {getStatusLabel(invoice.statut)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                title="Imprimer"
              >
                <Printer className="w-5 h-5" />
              </button>
              <button
                onClick={handleDownloadPDF}
                className="p-2 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                title="Télécharger PDF"
              >
                <Download className="w-5 h-5" />
              </button>
              <button
                onClick={handleSendEmail}
                className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                title="Envoyer par email"
              >
                <Send className="w-5 h-5" />
              </button>
              <Link
                href={`/facturation/${invoice.id}/edit`}
                className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                title="Modifier"
              >
                <Edit className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </FadeIn>

        <div className="space-y-6">
          {/* Informations générales */}
          <FadeIn delay={0.1}>
            <AnimatedCard className="bg-white dark:bg-gray-800">
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Building className="w-5 h-5" />
                      Émetteur
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p className="font-medium text-gray-900 dark:text-white">{invoice.entreprise.nom}</p>
                      <p className="text-gray-600 dark:text-gray-400">{invoice.entreprise.adresse.rue}</p>
                      <p className="text-gray-600 dark:text-gray-400">
                        {invoice.entreprise.adresse.codePostal} {invoice.entreprise.adresse.ville}
                      </p>
                      <p className="text-gray-600 dark:text-gray-400">{invoice.entreprise.email}</p>
                      <p className="text-gray-600 dark:text-gray-400">{invoice.entreprise.telephone}</p>
                      {invoice.entreprise.siret && (
                        <p className="text-gray-600 dark:text-gray-400">SIRET: {invoice.entreprise.siret}</p>
                      )}
                      {invoice.entreprise.tva && (
                        <p className="text-gray-600 dark:text-gray-400">TVA: {invoice.entreprise.tva}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <User className="w-5 h-5" />
                      Client
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p className="font-medium text-gray-900 dark:text-white">{invoice.client.nom}</p>
                      {invoice.client.adresse.rue && (
                        <p className="text-gray-600 dark:text-gray-400">{invoice.client.adresse.rue}</p>
                      )}
                      {(invoice.client.adresse.codePostal || invoice.client.adresse.ville) && (
                        <p className="text-gray-600 dark:text-gray-400">
                          {invoice.client.adresse.codePostal} {invoice.client.adresse.ville}
                        </p>
                      )}
                      {invoice.client.email && (
                        <p className="text-gray-600 dark:text-gray-400">{invoice.client.email}</p>
                      )}
                      {invoice.client.telephone && (
                        <p className="text-gray-600 dark:text-gray-400">{invoice.client.telephone}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Date d'émission</span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {invoice.dateEmission.toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Date d'échéance</span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {invoice.dateEcheance.toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Conditions de paiement</span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {invoice.conditionsPaiement}
                    </p>
                  </div>
                </div>

                {(invoice.numeroDevis || invoice.numeroProjet) && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                    {invoice.numeroDevis && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Basée sur le devis: <span className="font-medium">{invoice.numeroDevis}</span>
                      </p>
                    )}
                    {invoice.numeroProjet && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Projet associé: <span className="font-medium">{invoice.numeroProjet}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </AnimatedCard>
          </FadeIn>

          {/* Lignes de facturation */}
          <FadeIn delay={0.2}>
            <AnimatedCard className="bg-white dark:bg-gray-800">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Détail de la facturation
                </h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-600">
                        <th className="text-left py-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                          Description
                        </th>
                        <th className="text-right py-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                          Qté
                        </th>
                        <th className="text-right py-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                          Prix unitaire
                        </th>
                        <th className="text-right py-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                          TVA
                        </th>
                        <th className="text-right py-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                          Total HT
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.lignes.map((ligne) => (
                        <tr key={ligne.id} className="border-b border-gray-100 dark:border-gray-700">
                          <td className="py-4 text-gray-900 dark:text-white">
                            <div>
                              <p className="font-medium">{ligne.description}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Unité: {ligne.unite}
                              </p>
                            </div>
                          </td>
                          <td className="py-4 text-right text-gray-900 dark:text-white">
                            {ligne.quantite}
                          </td>
                          <td className="py-4 text-right text-gray-900 dark:text-white">
                            {formatCurrency(ligne.prixUnitaire, invoice.devise)}
                          </td>
                          <td className="py-4 text-right text-gray-900 dark:text-white">
                            {ligne.tva}%
                          </td>
                          <td className="py-4 text-right font-medium text-gray-900 dark:text-white">
                            {formatCurrency(ligne.sousTotal, invoice.devise)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totaux */}
                <div className="mt-6 flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Sous-total HT:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatCurrency(invoice.sousTotal, invoice.devise)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">TVA:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatCurrency(invoice.totalTVA, invoice.devise)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 dark:border-gray-600 pt-2">
                      <span className="font-semibold text-gray-900 dark:text-white">Total TTC:</span>
                      <span className="font-bold text-lg text-gray-900 dark:text-white">
                        {formatCurrency(invoice.totalTTC, invoice.devise)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedCard>
          </FadeIn>

          {/* Paiements */}
          {invoice.paiements.length > 0 && (
            <FadeIn delay={0.3}>
              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Paiements reçus
                  </h3>
                  
                  <div className="space-y-3">
                    {invoice.paiements.map((paiement) => (
                      <div key={paiement.id} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {formatCurrency(paiement.montant, invoice.devise)}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {paiement.datePaiement.toLocaleDateString('fr-FR')} • {paiement.methodePaiement}
                          </p>
                          {paiement.reference && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Réf: {paiement.reference}
                            </p>
                          )}
                        </div>
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-900 dark:text-white">
                        Montant restant dû:
                      </span>
                      <span className={`font-bold text-lg ${
                        remainingAmount > 0 
                          ? 'text-red-600 dark:text-red-400' 
                          : 'text-green-600 dark:text-green-400'
                      }`}>
                        {formatCurrency(remainingAmount, invoice.devise)}
                      </span>
                    </div>
                  </div>
                </div>
              </AnimatedCard>
            </FadeIn>
          )}

          {/* Notes et mentions légales */}
          {(invoice.notes || invoice.mentionsLegales) && (
            <FadeIn delay={0.4}>
              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  {invoice.notes && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        Notes
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                        {invoice.notes}
                      </p>
                    </div>
                  )}
                  
                  {invoice.mentionsLegales && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        Mentions légales
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 whitespace-pre-wrap">
                        {invoice.mentionsLegales}
                      </p>
                    </div>
                  )}
                </div>
              </AnimatedCard>
            </FadeIn>
          )}
        </div>
      </div>
    </div>
  );
}