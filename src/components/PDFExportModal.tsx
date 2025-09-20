'use client';

import React, { useState } from 'react';
import { Devis } from '../types/devis';
import { pdfService, PDFExportOptions, PDFTemplate } from '../services/pdfService';
import { Download, Eye, Settings, FileText, Printer, X } from 'lucide-react';

interface PDFExportModalProps {
  devis: Devis;
  isOpen: boolean;
  onClose: () => void;
}

export default function PDFExportModal({ devis, isOpen, onClose }: PDFExportModalProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportOptions, setExportOptions] = useState<PDFExportOptions>({
    format: 'A4',
    orientation: 'portrait',
    includeHeader: true,
    includeFooter: true,
    includeSignature: true,
    quality: 1.0
  });
  const [selectedTemplate, setSelectedTemplate] = useState<string>('default');
  const [watermark, setWatermark] = useState<string>('');

  const templates: PDFTemplate[] = [
    {
      id: 'default',
      name: 'Standard',
      description: 'Template classique avec header et footer',
      headerHeight: 80,
      footerHeight: 40,
      margins: { top: 20, right: 20, bottom: 20, left: 20 },
      colors: {
        primary: '#2563eb',
        secondary: '#64748b',
        text: '#1f2937',
        border: '#e5e7eb'
      },
      fonts: {
        title: { size: 20, weight: 'bold' },
        subtitle: { size: 16, weight: 'bold' },
        body: { size: 12, weight: 'normal' },
        small: { size: 10, weight: 'normal' }
      }
    },
    {
      id: 'minimal',
      name: 'Minimal',
      description: 'Design épuré sans fioritures',
      headerHeight: 60,
      footerHeight: 30,
      margins: { top: 15, right: 15, bottom: 15, left: 15 },
      colors: {
        primary: '#000000',
        secondary: '#666666',
        text: '#333333',
        border: '#cccccc'
      },
      fonts: {
        title: { size: 18, weight: 'bold' },
        subtitle: { size: 14, weight: 'bold' },
        body: { size: 11, weight: 'normal' },
        small: { size: 9, weight: 'normal' }
      }
    },
    {
      id: 'professional',
      name: 'Professionnel',
      description: 'Template élégant pour clients corporate',
      headerHeight: 100,
      footerHeight: 50,
      margins: { top: 25, right: 25, bottom: 25, left: 25 },
      colors: {
        primary: '#1e40af',
        secondary: '#475569',
        text: '#0f172a',
        border: '#cbd5e1'
      },
      fonts: {
        title: { size: 22, weight: 'bold' },
        subtitle: { size: 18, weight: 'bold' },
        body: { size: 13, weight: 'normal' },
        small: { size: 11, weight: 'normal' }
      }
    }
  ];

  const handleExport = async (action: 'download' | 'preview') => {
    try {
      setIsExporting(true);
      
      const template = templates.find(t => t.id === selectedTemplate) || templates[0];
      const options: PDFExportOptions = {
        ...exportOptions,
        watermark: watermark || undefined
      };

      const pdfBlob = await pdfService.exportDevisToPDF(devis, options, template);

      if (action === 'download') {
        const filename = pdfService.generateFilename(devis);
        pdfService.downloadPDF(pdfBlob, filename);
      } else {
        pdfService.previewPDF(pdfBlob);
      }

    } catch (error) {
      console.error('Erreur lors de l\'export PDF:', error);
      alert('Erreur lors de la génération du PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = async () => {
    try {
      setIsExporting(true);
      
      const template = templates.find(t => t.id === selectedTemplate) || templates[0];
      const pdfBlob = await pdfService.exportDevisToPDF(devis, exportOptions, template);
      
      // Créer une URL pour le blob et l'ouvrir dans une nouvelle fenêtre pour impression
      const url = URL.createObjectURL(pdfBlob);
      const printWindow = window.open(url, '_blank');
      
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }
      
    } catch (error) {
      console.error('Erreur lors de l\'impression:', error);
      alert('Erreur lors de la préparation de l\'impression');
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Export PDF</h2>
              <p className="text-sm text-gray-600">Devis #{devis.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Aperçu du devis */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Aperçu du devis</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Client:</span>
                <div className="font-medium">{devis.clientName}</div>
              </div>
              <div>
                <span className="text-gray-600">Projet:</span>
                <div className="font-medium">{devis.projectName}</div>
              </div>
              <div>
                <span className="text-gray-600">Éléments:</span>
                <div className="font-medium">{devis.items.length} éléments</div>
              </div>
              <div>
                <span className="text-gray-600">Total:</span>
                <div className="font-medium text-blue-600">
                  {devis.total.toLocaleString()} {devis.currency}
                </div>
              </div>
            </div>
          </div>

          {/* Templates */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Template</h3>
            <div className="grid grid-cols-1 gap-3">
              {templates.map((template) => (
                <label
                  key={template.id}
                  className={`flex items-start p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedTemplate === template.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="template"
                    value={template.id}
                    checked={selectedTemplate === template.id}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="mt-1 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="ml-3">
                    <div className="font-medium text-gray-900">{template.name}</div>
                    <div className="text-sm text-gray-600">{template.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Options de format */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Format et orientation</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Format
                </label>
                <select
                  value={exportOptions.format}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    format: e.target.value as 'A4' | 'letter' 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="A4">A4</option>
                  <option value="letter">Letter</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Orientation
                </label>
                <select
                  value={exportOptions.orientation}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    orientation: e.target.value as 'portrait' | 'landscape' 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Paysage</option>
                </select>
              </div>
            </div>
          </div>

          {/* Options d'inclusion */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Éléments à inclure</h3>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={exportOptions.includeHeader || false}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    includeHeader: e.target.checked 
                  }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">En-tête avec logo et informations</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={exportOptions.includeFooter || false}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    includeFooter: e.target.checked 
                  }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Pied de page</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={exportOptions.includeSignature || false}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    includeSignature: e.target.checked 
                  }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Section signatures et conditions</span>
              </label>
            </div>
          </div>

          {/* Filigrane */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Filigrane (optionnel)</h3>
            <input
              type="text"
              value={watermark}
              onChange={(e) => setWatermark(e.target.value)}
              placeholder="Ex: BROUILLON, CONFIDENTIEL..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Le filigrane apparaîtra en arrière-plan sur toutes les pages
            </p>
          </div>

          {/* Qualité */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Qualité</h3>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={exportOptions.quality}
                onChange={(e) => setExportOptions(prev => ({ 
                  ...prev, 
                  quality: parseFloat(e.target.value) 
                }))}
                className="flex-1"
              />
              <span className="text-sm text-gray-600 min-w-0">
                {exportOptions.quality}x
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Rapide</span>
              <span>Haute qualité</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Annuler
          </button>
          
          <div className="flex space-x-3">
            <button
              onClick={() => handleExport('preview')}
              disabled={isExporting}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </button>
            
            <button
              onClick={handlePrint}
              disabled={isExporting}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer className="w-4 h-4 mr-2" />
              Imprimer
            </button>
            
            <button
              onClick={() => handleExport('download')}
              disabled={isExporting}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Génération...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}