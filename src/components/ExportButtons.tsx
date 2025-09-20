'use client';

import { useState } from 'react';
import { FileText, FileSpreadsheet, FileImage, Download, Loader2 } from 'lucide-react';
import { ExportService } from '@/services/exportService';
import { DevisData } from '@/types/devis';

interface ExportButtonsProps {
  devisData: DevisData;
  elementId?: string; // ID de l'élément à exporter pour le PDF
  className?: string;
}

export function ExportButtons({ devisData, elementId, className = '' }: ExportButtonsProps) {
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const handleExport = async (format: 'pdf' | 'excel' | 'word') => {
    setIsExporting(format);
    
    try {
      switch (format) {
        case 'pdf':
          await ExportService.exportToPDF(devisData, elementId);
          break;
        case 'excel':
          await ExportService.exportToExcel(devisData);
          break;
        case 'word':
          await ExportService.exportToWord(devisData);
          break;
      }
    } catch (error) {
      console.error(`Erreur lors de l'export ${format}:`, error);
      // Ici vous pourriez ajouter une notification d'erreur
    } finally {
      setIsExporting(null);
    }
  };

  const exportButtons = [
    {
      format: 'pdf' as const,
      label: 'PDF',
      icon: FileText,
      color: 'bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700',
      description: 'Export en format PDF'
    },
    {
      format: 'excel' as const,
      label: 'Excel',
      icon: FileSpreadsheet,
      color: 'bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-700',
      description: 'Export en format Excel'
    },
    {
      format: 'word' as const,
      label: 'Word',
      icon: FileImage,
      color: 'bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700',
      description: 'Export en format Word'
    }
  ];

  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className}`}>
      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2 sm:mb-0">
        <Download className="w-4 h-4" />
        <span className="font-medium">Exporter :</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {exportButtons.map(({ format, label, icon: Icon, color, description }) => (
          <button
            key={format}
            onClick={() => handleExport(format)}
            disabled={isExporting !== null}
            className={`
              inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium
              transition-all duration-200 transform hover:scale-105 active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
              shadow-md hover:shadow-lg
              ${color}
            `}
            title={description}
          >
            {isExporting === format ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Icon className="w-4 h-4" />
            )}
            <span className="text-sm">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// Composant simplifié pour une utilisation rapide
export function QuickExportButton({ 
  devisData, 
  format = 'pdf',
  elementId,
  className = '',
  children 
}: {
  devisData: DevisData;
  format?: 'pdf' | 'excel' | 'word';
  elementId?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      switch (format) {
        case 'pdf':
          await ExportService.exportToPDF(devisData, elementId);
          break;
        case 'excel':
          await ExportService.exportToExcel(devisData);
          break;
        case 'word':
          await ExportService.exportToWord(devisData);
          break;
      }
    } catch (error) {
      console.error(`Erreur lors de l'export ${format}:`, error);
    } finally {
      setIsExporting(false);
    }
  };

  const getIcon = () => {
    switch (format) {
      case 'pdf': return FileText;
      case 'excel': return FileSpreadsheet;
      case 'word': return FileImage;
      default: return Download;
    }
  };

  const Icon = getIcon();

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className={`
        inline-flex items-center gap-2 px-4 py-2 rounded-lg
        bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800
        text-white font-medium transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95
        disabled:transform-none
        ${className}
      `}
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Icon className="w-4 h-4" />
      )}
      {children || (
        <span className="text-sm">
          Exporter {format.toUpperCase()}
        </span>
      )}
    </button>
  );
}