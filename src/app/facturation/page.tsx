'use client';

import { useState, useEffect } from 'react';
import { BillingService } from '@/services/billingService';
import { Invoice, BillingStats, BillingFilter, BillingSortOptions } from '@/types/billing';
import { FadeIn } from '@/components/ui/FadeIn';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  TrendingUp, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Send,
  Eye,
  Edit,
  Download,
  MoreHorizontal,
  Euro,
  Calendar
} from 'lucide-react';

export default function FacturationPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stats, setStats] = useState<BillingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<Invoice['statut'] | 'tous'>('tous');
  const [sortBy, setSortBy] = useState<BillingSortOptions>({
    champ: 'dateCreation',
    ordre: 'desc'
  });

  const billingService = BillingService.getInstance();

  useEffect(() => {
    loadInvoices();
    loadStats();
  }, [searchTerm, selectedStatus, sortBy]);

  const loadInvoices = () => {
    setLoading(true);
    
    const filter: BillingFilter = {};
    if (searchTerm) {
      filter.recherche = searchTerm;
    }
    if (selectedStatus !== 'tous') {
      filter.statut = [selectedStatus];
    }

    const filteredInvoices = billingService.getInvoices(filter, sortBy);
    setInvoices(filteredInvoices);
    setLoading(false);
  };

  const loadStats = () => {
    const billingStats = billingService.getBillingStats();
    setStats(billingStats);
  };

  const getStatusIcon = (statut: Invoice['statut']) => {
    switch (statut) {
      case 'brouillon':
        return <Edit className="w-4 h-4 text-gray-500" />;
      case 'envoyee':
        return <Send className="w-4 h-4 text-blue-500" />;
      case 'payee':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'en_retard':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'annulee':
        return <Clock className="w-4 h-4 text-gray-400" />;
      default:
        return <FileText className="w-4 h-4 text-gray-500" />;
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

  const getTypeLabel = (type: Invoice['type']) => {
    const labels = {
      facture: 'Facture',
      facture_acompte: 'Facture d\'acompte',
      facture_solde: 'Facture de solde',
      avoir: 'Avoir'
    };
    return labels[type];
  };

  const formatCurrency = (amount: number, devise: 'EUR' | 'XOF') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: devise
    }).format(amount);
  };

  const isOverdue = (invoice: Invoice) => {
    return invoice.statut !== 'payee' && invoice.statut !== 'brouillon' && new Date() > invoice.dateEcheance;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <FadeIn>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Facturation
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Gérez vos factures et suivez vos paiements
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/facturation/nouvelle"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white font-medium px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nouvelle Facture
              </Link>
              <Link
                href="/facturation/templates"
                className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium px-4 py-2 rounded-lg transition-colors"
              >
                <FileText className="w-4 h-4" />
                Modèles
              </Link>
            </div>
          </div>
        </FadeIn>

        {/* Statistiques */}
        {stats && (
          <FadeIn delay={0.1}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Factures</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {stats.totalFactures}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>

              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">CA Total</p>
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(stats.chiffresAffaires.total, stats.chiffresAffaires.devise)}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>

              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">En Attente</p>
                      <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                        {formatCurrency(stats.creancesEnCours, stats.chiffresAffaires.devise)}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                      <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>

              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">En Retard</p>
                      <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                        {stats.facturesEnRetard}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>
            </div>
          </FadeIn>
        )}

        {/* Filtres et recherche */}
        <FadeIn delay={0.2}>
          <AnimatedCard className="mb-6 bg-white dark:bg-gray-800">
            <div className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Recherche */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher une facture..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Filtre par statut */}
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as Invoice['statut'] | 'tous')}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="tous">Tous les statuts</option>
                  <option value="brouillon">Brouillons</option>
                  <option value="envoyee">Envoyées</option>
                  <option value="payee">Payées</option>
                  <option value="en_retard">En retard</option>
                  <option value="annulee">Annulées</option>
                </select>

                {/* Tri */}
                <select
                  value={`${sortBy.champ}-${sortBy.ordre}`}
                  onChange={(e) => {
                    const [champ, ordre] = e.target.value.split('-');
                    setSortBy({
                      champ: champ as BillingSortOptions['champ'],
                      ordre: ordre as 'asc' | 'desc'
                    });
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="dateCreation-desc">Plus récentes</option>
                  <option value="dateCreation-asc">Plus anciennes</option>
                  <option value="numeroFacture-asc">Numéro croissant</option>
                  <option value="numeroFacture-desc">Numéro décroissant</option>
                  <option value="client-asc">Client A-Z</option>
                  <option value="client-desc">Client Z-A</option>
                  <option value="totalTTC-desc">Montant décroissant</option>
                  <option value="totalTTC-asc">Montant croissant</option>
                  <option value="dateEcheance-asc">Échéance proche</option>
                  <option value="dateEcheance-desc">Échéance lointaine</option>
                </select>
              </div>
            </div>
          </AnimatedCard>
        </FadeIn>

        {/* Liste des factures */}
        <FadeIn delay={0.3}>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement des factures...</p>
            </div>
          ) : invoices.length === 0 ? (
            <AnimatedCard className="text-center py-12 bg-white dark:bg-gray-800">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Aucune facture trouvée
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {searchTerm || selectedStatus !== 'tous' 
                  ? 'Aucune facture ne correspond à vos critères de recherche.'
                  : 'Vous n\'avez pas encore de facture. Créez votre première facture maintenant.'
                }
              </p>
              <Link
                href="/facturation/nouvelle"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Créer une facture
              </Link>
            </AnimatedCard>
          ) : (
            <div className="space-y-4">
              {invoices.map((invoice, index) => (
                <AnimatedCard key={invoice.id} delay={index * 0.05} className="bg-white dark:bg-gray-800 hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusIcon(invoice.statut)}
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {invoice.numeroFacture}
                          </h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.statut)}`}>
                            {getStatusLabel(invoice.statut)}
                          </span>
                          {isOverdue(invoice) && (
                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                              En retard
                            </span>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {getTypeLabel(invoice.type)} • {invoice.client.nom}
                        </p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4">
                          <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Émission</span>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {invoice.dateEmission.toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Échéance</span>
                            <p className={`text-sm font-medium ${
                              isOverdue(invoice) 
                                ? 'text-red-600 dark:text-red-400' 
                                : 'text-gray-900 dark:text-white'
                            }`}>
                              {invoice.dateEcheance.toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Montant TTC</span>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {formatCurrency(invoice.totalTTC, invoice.devise)}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Paiements</span>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {formatCurrency(
                                invoice.paiements.reduce((acc, p) => acc + p.montant, 0), 
                                invoice.devise
                              )}
                            </p>
                          </div>
                        </div>

                        {invoice.numeroDevis && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Basée sur le devis: {invoice.numeroDevis}
                          </p>
                        )}
                        {invoice.numeroProjet && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Projet: {invoice.numeroProjet}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        <Link
                          href={`/facturation/${invoice.id}`}
                          className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          title="Voir la facture"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/facturation/${invoice.id}/edit`}
                          className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                          title="Modifier la facture"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          className="p-2 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                          title="Télécharger PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          title="Plus d'options"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </AnimatedCard>
              ))}
            </div>
          )}
        </FadeIn>
      </div>
    </div>
  );
}