'use client';

import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  User, 
  Edit, 
  Send, 
  CheckCircle, 
  XCircle, 
  Archive, 
  Copy, 
  FileText,
  ChevronDown,
  ChevronRight,
  Calendar,
  Filter,
  Download
} from 'lucide-react';

export interface HistoryEntry {
  id: string;
  action: 'created' | 'modified' | 'sent' | 'accepted' | 'rejected' | 'archived' | 'duplicated' | 'status_changed';
  description: string;
  details?: {
    field?: string;
    oldValue?: any;
    newValue?: any;
    changes?: Array<{
      field: string;
      oldValue: any;
      newValue: any;
    }>;
  };
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
  timestamp: Date;
  metadata?: {
    ip?: string;
    userAgent?: string;
    version?: string;
  };
}

interface DevisHistoryProps {
  devisId: string;
  entries?: HistoryEntry[];
  loading?: boolean;
  className?: string;
  showFilters?: boolean;
  maxHeight?: string;
}

const DevisHistory: React.FC<DevisHistoryProps> = ({
  devisId,
  entries: propEntries,
  loading = false,
  className = '',
  showFilters = true,
  maxHeight = '600px'
}) => {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<HistoryEntry[]>([]);
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState({
    action: 'all',
    user: 'all',
    dateRange: {
      start: '',
      end: ''
    }
  });
  const [isLoading, setIsLoading] = useState(loading);

  // Charger l'historique
  useEffect(() => {
    const loadHistory = async () => {
      if (propEntries) {
        setEntries(propEntries);
        return;
      }

      setIsLoading(true);
      try {
        // Simulation du chargement de l'historique
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const mockEntries: HistoryEntry[] = [
          {
            id: '1',
            action: 'created',
            description: 'Devis créé',
            user: {
              name: 'Jean Dupont',
              email: 'jean.dupont@example.com'
            },
            timestamp: new Date('2024-01-15T10:30:00'),
            metadata: {
              ip: '192.168.1.100',
              version: '1.0.0'
            }
          },
          {
            id: '2',
            action: 'modified',
            description: 'Modification des items du devis',
            details: {
              changes: [
                {
                  field: 'items[0].quantite',
                  oldValue: 150,
                  newValue: 200
                },
                {
                  field: 'items[0].prixUnitaire',
                  oldValue: 120,
                  newValue: 150
                }
              ]
            },
            user: {
              name: 'Jean Dupont',
              email: 'jean.dupont@example.com'
            },
            timestamp: new Date('2024-01-16T14:15:00')
          },
          {
            id: '3',
            action: 'modified',
            description: 'Mise à jour des informations client',
            details: {
              changes: [
                {
                  field: 'client.telephone',
                  oldValue: '+243 123 456 789',
                  newValue: '+243 987 654 321'
                }
              ]
            },
            user: {
              name: 'Marie Martin',
              email: 'marie.martin@example.com'
            },
            timestamp: new Date('2024-01-17T09:45:00')
          },
          {
            id: '4',
            action: 'sent',
            description: 'Devis envoyé au client',
            user: {
              name: 'Jean Dupont',
              email: 'jean.dupont@example.com'
            },
            timestamp: new Date('2024-01-18T11:20:00')
          },
          {
            id: '5',
            action: 'accepted',
            description: 'Devis accepté par le client',
            user: {
              name: 'Système',
              email: 'system@example.com'
            },
            timestamp: new Date('2024-01-20T16:30:00')
          }
        ];

        setEntries(mockEntries);
      } catch (error) {
        console.error('Erreur lors du chargement de l\'historique:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();
  }, [devisId, propEntries]);

  // Appliquer les filtres
  useEffect(() => {
    let filtered = [...entries];

    // Filtre par action
    if (filters.action !== 'all') {
      filtered = filtered.filter(entry => entry.action === filters.action);
    }

    // Filtre par utilisateur
    if (filters.user !== 'all') {
      filtered = filtered.filter(entry => entry.user.email === filters.user);
    }

    // Filtre par date
    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start);
      filtered = filtered.filter(entry => entry.timestamp >= startDate);
    }

    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(entry => entry.timestamp <= endDate);
    }

    // Trier par date décroissante
    filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    setFilteredEntries(filtered);
  }, [entries, filters]);

  const getActionIcon = (action: HistoryEntry['action']) => {
    switch (action) {
      case 'created':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'modified':
        return <Edit className="w-4 h-4 text-orange-500" />;
      case 'sent':
        return <Send className="w-4 h-4 text-purple-500" />;
      case 'accepted':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'archived':
        return <Archive className="w-4 h-4 text-gray-500" />;
      case 'duplicated':
        return <Copy className="w-4 h-4 text-indigo-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActionColor = (action: HistoryEntry['action']) => {
    switch (action) {
      case 'created':
        return 'bg-blue-50 border-blue-200';
      case 'modified':
        return 'bg-orange-50 border-orange-200';
      case 'sent':
        return 'bg-purple-50 border-purple-200';
      case 'accepted':
        return 'bg-green-50 border-green-200';
      case 'rejected':
        return 'bg-red-50 border-red-200';
      case 'archived':
        return 'bg-gray-50 border-gray-200';
      case 'duplicated':
        return 'bg-indigo-50 border-indigo-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const toggleEntryExpansion = (entryId: string) => {
    const newExpanded = new Set(expandedEntries);
    if (newExpanded.has(entryId)) {
      newExpanded.delete(entryId);
    } else {
      newExpanded.add(entryId);
    }
    setExpandedEntries(newExpanded);
  };

  const formatValue = (value: any) => {
    if (value === null || value === undefined) return 'Non défini';
    if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
    if (typeof value === 'number') return value.toLocaleString();
    if (value instanceof Date) return value.toLocaleString();
    return String(value);
  };

  const getUniqueUsers = () => {
    const users = entries.map(entry => entry.user);
    const uniqueUsers = users.filter((user, index, self) => 
      index === self.findIndex(u => u.email === user.email)
    );
    return uniqueUsers;
  };

  const exportHistory = () => {
    const csvContent = [
      ['Date', 'Action', 'Utilisateur', 'Description', 'Détails'].join(','),
      ...filteredEntries.map(entry => [
        entry.timestamp.toLocaleString(),
        entry.action,
        entry.user.name,
        entry.description,
        entry.details?.changes?.map(c => `${c.field}: ${c.oldValue} → ${c.newValue}`).join('; ') || ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historique-devis-${devisId}.csv`;
    link.click();
  };

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Historique des modifications
          </h3>
          <button
            onClick={exportHistory}
            className="flex items-center gap-2 px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Exporter
          </button>
        </div>

        {/* Filtres */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              value={filters.action}
              onChange={(e) => setFilters(prev => ({ ...prev, action: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Toutes les actions</option>
              <option value="created">Création</option>
              <option value="modified">Modification</option>
              <option value="sent">Envoi</option>
              <option value="accepted">Acceptation</option>
              <option value="rejected">Refus</option>
              <option value="archived">Archivage</option>
            </select>

            <select
              value={filters.user}
              onChange={(e) => setFilters(prev => ({ ...prev, user: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Tous les utilisateurs</option>
              {getUniqueUsers().map(user => (
                <option key={user.email} value={user.email}>
                  {user.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <input
                type="date"
                value={filters.dateRange.start}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  dateRange: { ...prev.dateRange, start: e.target.value }
                }))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="date"
                value={filters.dateRange.end}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  dateRange: { ...prev.dateRange, end: e.target.value }
                }))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="p-6" style={{ maxHeight, overflowY: 'auto' }}>
        {filteredEntries.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Aucun historique disponible</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry, index) => (
              <div key={entry.id} className="relative">
                {/* Ligne de connexion */}
                {index < filteredEntries.length - 1 && (
                  <div className="absolute left-4 top-8 w-0.5 h-8 bg-gray-200"></div>
                )}

                {/* Entrée */}
                <div className={`border rounded-lg p-4 ${getActionColor(entry.action)}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-white rounded-full border-2 border-current flex items-center justify-center">
                      {getActionIcon(entry.action)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-medium text-gray-900">
                          {entry.description}
                        </h4>
                        <time className="text-xs text-gray-500">
                          {entry.timestamp.toLocaleString()}
                        </time>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <User className="w-3 h-3" />
                        <span>{entry.user.name}</span>
                      </div>

                      {/* Détails des modifications */}
                      {entry.details?.changes && entry.details.changes.length > 0 && (
                        <div className="mt-2">
                          <button
                            onClick={() => toggleEntryExpansion(entry.id)}
                            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            {expandedEntries.has(entry.id) ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                            Voir les détails ({entry.details.changes.length} modification{entry.details.changes.length > 1 ? 's' : ''})
                          </button>

                          {expandedEntries.has(entry.id) && (
                            <div className="mt-3 space-y-2">
                              {entry.details.changes.map((change, changeIndex) => (
                                <div key={changeIndex} className="bg-white rounded p-3 text-sm">
                                  <div className="font-medium text-gray-700 mb-1">
                                    {change.field}
                                  </div>
                                  <div className="flex items-center gap-2 text-xs">
                                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded">
                                      {formatValue(change.oldValue)}
                                    </span>
                                    <span>→</span>
                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
                                      {formatValue(change.newValue)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DevisHistory;