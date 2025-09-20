'use client';

import React, { useState } from 'react';
import { 
  MoreVertical, 
  Edit, 
  Copy, 
  Trash2, 
  Archive, 
  Eye, 
  Send, 
  Download, 
  Share2,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';

export interface DevisActionItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
  variant?: 'default' | 'danger' | 'success' | 'warning';
  disabled?: boolean;
  separator?: boolean;
}

interface DevisActionsProps {
  devisId: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
  onEdit?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onDelete?: (id: string) => void;
  onArchive?: (id: string) => void;
  onView?: (id: string) => void;
  onSend?: (id: string) => void;
  onDownload?: (id: string) => void;
  onShare?: (id: string) => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  className?: string;
  variant?: 'dropdown' | 'inline' | 'compact';
}

const DevisActions: React.FC<DevisActionsProps> = ({
  devisId,
  status,
  onEdit,
  onDuplicate,
  onDelete,
  onArchive,
  onView,
  onSend,
  onDownload,
  onShare,
  onAccept,
  onReject,
  className = '',
  variant = 'dropdown'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'text-gray-600';
      case 'sent': return 'text-blue-600';
      case 'accepted': return 'text-green-600';
      case 'rejected': return 'text-red-600';
      case 'expired': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <Clock className="w-4 h-4" />;
      case 'sent': return <Send className="w-4 h-4" />;
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'expired': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const buildActionItems = (): DevisActionItem[] => {
    const items: DevisActionItem[] = [];

    // Actions de visualisation
    if (onView) {
      items.push({
        id: 'view',
        label: 'Voir le détail',
        icon: <Eye className="w-4 h-4" />,
        action: () => onView(devisId)
      });
    }

    if (onDownload) {
      items.push({
        id: 'download',
        label: 'Télécharger PDF',
        icon: <Download className="w-4 h-4" />,
        action: () => onDownload(devisId)
      });
    }

    if (onShare) {
      items.push({
        id: 'share',
        label: 'Partager',
        icon: <Share2 className="w-4 h-4" />,
        action: () => onShare(devisId)
      });
    }

    // Séparateur
    if (items.length > 0) {
      items.push({
        id: 'separator-1',
        label: '',
        icon: null,
        action: () => {},
        separator: true
      });
    }

    // Actions d'édition
    if (onEdit && (status === 'draft' || status === 'rejected')) {
      items.push({
        id: 'edit',
        label: 'Modifier',
        icon: <Edit className="w-4 h-4" />,
        action: () => onEdit(devisId)
      });
    }

    if (onDuplicate) {
      items.push({
        id: 'duplicate',
        label: 'Dupliquer',
        icon: <Copy className="w-4 h-4" />,
        action: () => onDuplicate(devisId)
      });
    }

    // Actions de statut
    if (onSend && status === 'draft') {
      items.push({
        id: 'send',
        label: 'Envoyer au client',
        icon: <Send className="w-4 h-4" />,
        action: () => onSend(devisId),
        variant: 'success'
      });
    }

    if (onAccept && status === 'sent') {
      items.push({
        id: 'accept',
        label: 'Marquer comme accepté',
        icon: <CheckCircle className="w-4 h-4" />,
        action: () => onAccept(devisId),
        variant: 'success'
      });
    }

    if (onReject && status === 'sent') {
      items.push({
        id: 'reject',
        label: 'Marquer comme refusé',
        icon: <XCircle className="w-4 h-4" />,
        action: () => onReject(devisId),
        variant: 'warning'
      });
    }

    // Séparateur avant actions destructives
    if (onArchive || onDelete) {
      items.push({
        id: 'separator-2',
        label: '',
        icon: null,
        action: () => {},
        separator: true
      });
    }

    // Actions d'archivage et suppression
    if (onArchive) {
      items.push({
        id: 'archive',
        label: 'Archiver',
        icon: <Archive className="w-4 h-4" />,
        action: () => onArchive(devisId),
        variant: 'warning'
      });
    }

    if (onDelete) {
      items.push({
        id: 'delete',
        label: 'Supprimer',
        icon: <Trash2 className="w-4 h-4" />,
        action: () => setShowDeleteConfirm(true),
        variant: 'danger'
      });
    }

    return items;
  };

  const actionItems = buildActionItems();

  const getItemClassName = (item: DevisActionItem) => {
    const baseClass = "flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors cursor-pointer";
    
    switch (item.variant) {
      case 'danger':
        return `${baseClass} text-red-600 hover:bg-red-50`;
      case 'success':
        return `${baseClass} text-green-600 hover:bg-green-50`;
      case 'warning':
        return `${baseClass} text-orange-600 hover:bg-orange-50`;
      default:
        return `${baseClass} text-gray-700`;
    }
  };

  const handleDeleteConfirm = () => {
    if (onDelete) {
      onDelete(devisId);
    }
    setShowDeleteConfirm(false);
  };

  // Rendu en mode inline (boutons séparés)
  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {actionItems.slice(0, 3).map((item) => (
          !item.separator && (
            <button
              key={item.id}
              onClick={item.action}
              disabled={item.disabled}
              className={`p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors ${
                item.disabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              title={item.label}
            >
              {item.icon}
            </button>
          )
        ))}
        
        {actionItems.length > 3 && (
          <div className="relative">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            
            {isOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                {actionItems.slice(3).map((item) => (
                  item.separator ? (
                    <div key={item.id} className="border-t border-gray-200 my-1" />
                  ) : (
                    <div
                      key={item.id}
                      onClick={() => {
                        item.action();
                        setIsOpen(false);
                      }}
                      className={getItemClassName(item)}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Rendu en mode compact (icônes seulement)
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${getStatusColor(status)}`}>
          {getStatusIcon(status)}
        </div>
        
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 rounded hover:bg-gray-100 transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </button>
          
          {isOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              {actionItems.map((item) => (
                item.separator ? (
                  <div key={item.id} className="border-t border-gray-200 my-1" />
                ) : (
                  <div
                    key={item.id}
                    onClick={() => {
                      item.action();
                      setIsOpen(false);
                    }}
                    className={getItemClassName(item)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Rendu en mode dropdown (par défaut)
  return (
    <>
      <div className={`relative ${className}`}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <MoreVertical className="w-5 h-5 text-gray-500" />
        </button>
        
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)}
            />
            <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              {actionItems.map((item) => (
                item.separator ? (
                  <div key={item.id} className="border-t border-gray-200 my-1" />
                ) : (
                  <div
                    key={item.id}
                    onClick={() => {
                      item.action();
                      setIsOpen(false);
                    }}
                    className={getItemClassName(item)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                )
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Supprimer le devis
                </h3>
                <p className="text-sm text-gray-600">
                  Cette action est irréversible
                </p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6">
              Êtes-vous sûr de vouloir supprimer ce devis ? Toutes les données associées seront définitivement perdues.
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DevisActions;