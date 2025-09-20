export interface DevisHistoryItem {
  id: string;
  clientId?: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  projectTitle: string;
  description?: string;
  totalHT: number;
  totalTTC: number;
  tvaRate: number;
  status: 'brouillon' | 'envoye' | 'accepte' | 'refuse' | 'expire';
  createdAt: Date;
  updatedAt: Date;
  validUntil?: Date;
  items: DevisHistoryItemDetail[];
  notes?: string;
  tags?: string[];
}

export interface DevisHistoryItemDetail {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category?: string;
}

export interface DevisHistoryFilters {
  search?: string;
  status?: string;
  clientId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  tags?: string[];
}

export interface DevisHistoryStats {
  total: number;
  brouillon: number;
  envoye: number;
  accepte: number;
  refuse: number;
  expire: number;
  totalValueHT: number;
  totalValueTTC: number;
  averageValue: number;
}

export interface DevisExportData {
  devis: DevisHistoryItem[];
  exportDate: Date;
  version: string;
}

export type DevisSortField = 'createdAt' | 'updatedAt' | 'clientName' | 'totalTTC' | 'status';
export type SortDirection = 'asc' | 'desc';

export interface DevisSortOptions {
  field: DevisSortField;
  direction: SortDirection;
}