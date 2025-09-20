'use client';

import React, { useState } from 'react';
import { Devis, DevisItem, Currency } from '../types/devis';
import { devisService } from '../services/devisService';

interface DevisSummaryProps {
  devis: Devis;
  currency: Currency;
  onUpdateDevis: (updatedDevis: Devis) => void;
  onRemoveItem: (itemId: string) => void;
  onUpdateItemQuantity: (itemId: string, quantity: number) => void;
}

export default function DevisSummary({
  devis,
  currency,
  onUpdateDevis,
  onRemoveItem,
  onUpdateItemQuantity
}: DevisSummaryProps) {
  const [showDetails, setShowDetails] = useState(true);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [tempQuantity, setTempQuantity] = useState<number>(0);

  // Calculs des totaux avec les nouveaux champs
  const subtotal = currency === 'CDF' ? devis.subtotalCDF : devis.subtotalUSD;
  const discountAmount = currency === 'CDF' ? devis.discountAmount : devis.discountAmount / devis.exchangeRate;
  const surchargeAmount = currency === 'CDF' ? devis.surchargeAmount : devis.surchargeAmount / devis.exchangeRate;
  const taxAmount = currency === 'CDF' ? devis.tvaCDF : devis.tvaUSD;
  const total = currency === 'CDF' ? devis.totalCDF : devis.totalUSD;

  // Statistiques par catégorie
  const categoryStats = devis.items.reduce((stats, item) => {
    const categoryName = item.categoryName || 'Autres';
    const itemTotal = (currency === 'USD' ? (item.unitPriceUSD || 0) : item.unitPriceCDF) * item.quantity;
    
    if (!stats[categoryName]) {
      stats[categoryName] = { total: 0, count: 0 };
    }
    
    stats[categoryName].total += itemTotal;
    stats[categoryName].count += 1;
    
    return stats;
  }, {} as Record<string, { total: number; count: number }>);

  const handleStartEdit = (itemId: string, currentQuantity: number) => {
    setEditingItem(itemId);
    setTempQuantity(currentQuantity);
  };

  const handleSaveEdit = () => {
    if (editingItem && tempQuantity > 0) {
      onUpdateItemQuantity(editingItem, tempQuantity);
    }
    setEditingItem(null);
    setTempQuantity(0);
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setTempQuantity(0);
  };

  const formatCurrency = (amount: number): string => {
    return devisService.formatCurrency(amount, currency === 'USD' ? 'USD' : 'CDF');
  };

  const getItemIcon = (unit: string) => {
    switch (unit.toLowerCase()) {
      case 'm²': return '📐';
      case 'm³': return '📦';
      case 'ml': return '📏';
      case 'pièce': return '🔧';
      case 'kg': return '⚖️';
      case 'tonne': return '🏗️';
      case 'sac': return '🎒';
      case 'litre': return '🪣';
      case 'forfait': return '💼';
      default: return '📋';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
            4
          </div>
          <h2 className="text-xl font-semibold text-gray-800">
            Récapitulatif du Devis
          </h2>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-sm text-blue-600 hover:text-blue-800 focus:outline-none"
        >
          {showDetails ? 'Masquer les détails' : 'Afficher les détails'}
        </button>
      </div>

      {/* Informations du devis */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">Client:</span>
            <span className="ml-2">{devis.clientName}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Projet:</span>
            <span className="ml-2">{devis.projectName}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Date:</span>
            <span className="ml-2">{new Date(devis.createdAt).toLocaleDateString('fr-FR')}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Devise:</span>
            <span className="ml-2">{currency === 'USD' ? 'Dollar US' : 'Franc Congolais'}</span>
          </div>
        </div>
      </div>

      {/* Liste des éléments */}
      {showDetails && devis.items.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4">
            Éléments du devis ({devis.items.length})
          </h3>
          <div className="space-y-3">
            {devis.items.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start mb-2">
                      <span className="text-lg mr-2">{getItemIcon(item.unit)}</span>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                        {item.categoryName && (
                          <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {item.categoryName}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <span>Prix unitaire:</span>
                        <span className="ml-1 font-medium">
                          {formatCurrency(currency === 'USD' ? (item.unitPriceUSD || 0) : item.unitPriceCDF)}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <span>Quantité:</span>
                        {editingItem === item.id ? (
                          <div className="ml-2 flex items-center space-x-2">
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={tempQuantity}
                              onChange={(e) => setTempQuantity(parseFloat(e.target.value) || 0)}
                              className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              autoFocus
                            />
                            <button
                              onClick={handleSaveEdit}
                              className="text-green-600 hover:text-green-800"
                              title="Sauvegarder"
                            >
                              ✓
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="text-red-600 hover:text-red-800"
                              title="Annuler"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartEdit(item.id, item.quantity)}
                            className="ml-1 font-medium text-blue-600 hover:text-blue-800"
                            title="Cliquer pour modifier"
                          >
                            {item.quantity} {item.unit}
                          </button>
                        )}
                      </div>
                      <div className="flex items-center">
                        <span>Total:</span>
                        <span className="ml-1 font-bold text-green-600">
                          {formatCurrency((currency === 'USD' ? (item.unitPriceUSD || 0) : item.unitPriceCDF) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="ml-4 text-red-600 hover:text-red-800 focus:outline-none"
                    title="Supprimer cet élément"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Statistiques par catégorie */}
      {Object.keys(categoryStats).length > 1 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4">
            Répartition par catégorie
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(categoryStats).map(([category, stats]) => (
              <div key={category} className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-2">{category}</h4>
                <div className="text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>{stats.count} élément{stats.count > 1 ? 's' : ''}</span>
                    <span className="font-medium">{formatCurrency(stats.total)}</span>
                  </div>
                  <div className="mt-1 text-xs">
                    {((stats.total / subtotal) * 100).toFixed(1)}% du total
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calculs financiers */}
      <div className="border-t border-gray-200 pt-6">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Sous-total ({devis.items.length} élément{devis.items.length > 1 ? 's' : ''})</span>
            <span className="font-medium">{formatCurrency(subtotal)}</span>
          </div>
          
          {devis.discountRate > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Remise ({devis.discountRate}%)</span>
              <span className="font-medium text-red-600">-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          
          {devis.surchargeRate > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Majoration ({devis.surchargeRate}%)</span>
              <span className="font-medium text-green-600">+{formatCurrency(surchargeAmount)}</span>
            </div>
          )}
          
          {devis.tvaRate > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">TVA ({(devis.tvaRate * 100).toFixed(1)}%)</span>
              <span className="font-medium">{formatCurrency(taxAmount)}</span>
            </div>
          )}
          
          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between text-lg font-bold">
              <span className="text-gray-800">Total</span>
              <span className="text-green-600">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Conversion de devise */}
      {currency !== 'BOTH' && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <div className="text-sm text-blue-800">
            <div className="font-medium mb-1">Équivalence approximative:</div>
            <div>
              {currency === 'USD' ? 
                `${formatCurrency(total)} ≈ ${devisService.formatCurrency(devisService.convertUSDToCDF(total), 'CDF')}` :
                `${formatCurrency(total)} ≈ ${devisService.formatCurrency(devisService.convertCDFToUSD(total), 'USD')}`
              }
            </div>
            <div className="text-xs mt-1 text-blue-600">
              Taux de change: 1 USD = 2800 CDF
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => {
            const updatedDevis = { ...devis, status: 'draft' as const };
            onUpdateDevis(updatedDevis);
          }}
          className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
        >
          💾 Sauvegarder comme brouillon
        </button>
        
        <button
          onClick={() => {
            const updatedDevis = { ...devis, status: 'sent' as const };
            onUpdateDevis(updatedDevis);
          }}
          disabled={devis.items.length === 0}
          className={`flex-1 py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
            devis.items.length === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
          }`}
        >
          📧 Envoyer le devis
        </button>
        
        <button
          onClick={() => {
            window.print();
          }}
          disabled={devis.items.length === 0}
          className={`flex-1 py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
            devis.items.length === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500'
          }`}
        >
          🖨️ Imprimer
        </button>
      </div>

      {/* Message d'aide */}
      {devis.items.length === 0 && (
        <div className="mt-6 p-4 bg-yellow-50 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Devis vide
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>Ajoutez des éléments de travaux pour voir le récapitulatif et pouvoir finaliser le devis.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}