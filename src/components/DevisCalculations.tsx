'use client';

import React, { useState } from 'react';
import { Devis } from '../types/devis';
import { devisService } from '../services/devisService';

interface DevisCalculationsProps {
  devis: Devis;
  onUpdate: (updatedDevis: Devis) => void;
  className?: string;
}

export default function DevisCalculations({ devis, onUpdate, className = '' }: DevisCalculationsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempDiscountRate, setTempDiscountRate] = useState(devis.discountRate);
  const [tempSurchargeRate, setTempSurchargeRate] = useState(devis.surchargeRate);
  const [tempTvaRate, setTempTvaRate] = useState(devis.tvaRate * 100);

  const handleSaveChanges = () => {
    const updatedDevis = {
      ...devis,
      discountRate: tempDiscountRate,
      surchargeRate: tempSurchargeRate,
      tvaRate: tempTvaRate / 100,
      updatedAt: new Date()
    };
    
    // Recalculer les totaux
    const recalculatedDevis = devisService.updateDevis(updatedDevis.id, updatedDevis);
    onUpdate(recalculatedDevis);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempDiscountRate(devis.discountRate);
    setTempSurchargeRate(devis.surchargeRate);
    setTempTvaRate(devis.tvaRate * 100);
    setIsEditing(false);
  };

  const formatCurrency = (amount: number, currency: 'CDF' | 'USD') => {
    // S'assurer que amount est un nombre valide
    const validAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
    return devisService.formatCurrency(validAmount, currency);
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Calculs du Devis</h3>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Modifier
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSaveChanges}
              className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
            >
              Sauvegarder
            </button>
            <button
              onClick={handleCancel}
              className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              Annuler
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {/* Sous-total */}
        <div className="flex justify-between items-center py-2 border-b border-gray-200">
          <span className="font-medium text-gray-700">Sous-total:</span>
          <div className="text-right">
            <div className="text-gray-800">{formatCurrency(devis.subtotalCDF, 'CDF')}</div>
            <div className="text-sm text-gray-500">{formatCurrency(devis.subtotalUSD, 'USD')}</div>
          </div>
        </div>

        {/* Remise */}
        <div className="flex justify-between items-center py-2">
          <div className="flex items-center gap-2">
            <span className="text-gray-700">Remise:</span>
            {isEditing ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={tempDiscountRate}
                  onChange={(e) => setTempDiscountRate(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                  className="w-16 px-2 py-1 text-sm border border-gray-300 rounded"
                  min="0"
                  max="100"
                  step="0.1"
                />
                <span className="text-sm text-gray-500">%</span>
              </div>
            ) : (
              <span className="text-sm text-gray-500">({devis.discountRate}%)</span>
            )}
          </div>
          <div className="text-right">
            <div className="text-red-600">-{formatCurrency(devis.discountAmount, 'CDF')}</div>
            <div className="text-sm text-red-400">-{formatCurrency(devis.discountAmount / devis.exchangeRate, 'USD')}</div>
          </div>
        </div>

        {/* Majoration */}
        <div className="flex justify-between items-center py-2">
          <div className="flex items-center gap-2">
            <span className="text-gray-700">Majoration:</span>
            {isEditing ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={tempSurchargeRate}
                  onChange={(e) => setTempSurchargeRate(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-16 px-2 py-1 text-sm border border-gray-300 rounded"
                  min="0"
                  step="0.1"
                />
                <span className="text-sm text-gray-500">%</span>
              </div>
            ) : (
              <span className="text-sm text-gray-500">({devis.surchargeRate}%)</span>
            )}
          </div>
          <div className="text-right">
            <div className="text-green-600">+{formatCurrency(devis.surchargeAmount, 'CDF')}</div>
            <div className="text-sm text-green-400">+{formatCurrency(devis.surchargeAmount / devis.exchangeRate, 'USD')}</div>
          </div>
        </div>

        {/* TVA */}
        <div className="flex justify-between items-center py-2 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-gray-700">TVA:</span>
            {isEditing ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={tempTvaRate}
                  onChange={(e) => setTempTvaRate(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-16 px-2 py-1 text-sm border border-gray-300 rounded"
                  min="0"
                  step="0.1"
                />
                <span className="text-sm text-gray-500">%</span>
              </div>
            ) : (
              <span className="text-sm text-gray-500">({(devis.tvaRate * 100).toFixed(1)}%)</span>
            )}
          </div>
          <div className="text-right">
            <div className="text-gray-800">{formatCurrency(devis.tvaCDF, 'CDF')}</div>
            <div className="text-sm text-gray-500">{formatCurrency(devis.tvaUSD, 'USD')}</div>
          </div>
        </div>

        {/* Total */}
        <div className="flex justify-between items-center py-3 border-t-2 border-gray-300 bg-gray-50 rounded px-3">
          <span className="font-bold text-lg text-gray-800">Total TTC:</span>
          <div className="text-right">
            <div className="font-bold text-lg text-gray-800">{formatCurrency(devis.totalCDF, 'CDF')}</div>
            <div className="text-sm text-gray-600">{formatCurrency(devis.totalUSD, 'USD')}</div>
          </div>
        </div>

        {/* Taux de change */}
        <div className="text-center text-sm text-gray-500 pt-2">
          Taux de change: 1 USD = {(devis.exchangeRate || 0).toLocaleString()} CDF
        </div>
      </div>
    </div>
  );
}