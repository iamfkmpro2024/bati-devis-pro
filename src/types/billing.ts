export interface Invoice {
  id: string;
  numeroFacture: string;
  numeroDevis?: string;
  numeroProjet?: string;
  type: 'facture' | 'facture_acompte' | 'facture_solde' | 'avoir';
  statut: 'brouillon' | 'envoyee' | 'payee' | 'en_retard' | 'annulee';
  dateCreation: Date;
  dateEmission: Date;
  dateEcheance: Date;
  datePaiement?: Date;
  
  // Informations client
  client: {
    nom: string;
    email: string;
    telephone?: string;
    adresse: string;
    siret?: string;
    tva?: string;
  };

  // Informations entreprise
  entreprise: {
    nom: string;
    adresse: string;
    siret: string;
    tva: string;
    email: string;
    telephone: string;
  };

  // Lignes de facturation
  lignes: InvoiceLine[];

  // Totaux
  sousTotal: number;
  tauxTVA: number;
  montantTVA: number;
  totalTTC: number;
  devise: 'EUR' | 'XOF';

  // Paiement
  modalitesPaiement: string;
  conditionsPaiement: string;
  compteBancaire?: {
    iban: string;
    bic: string;
    banque: string;
  };

  // Métadonnées
  notes?: string;
  pieceJointe?: string[];
  rappels: InvoiceReminder[];
  paiements: Payment[];
}

export interface InvoiceLine {
  id: string;
  description: string;
  quantite: number;
  unite: string;
  prixUnitaire: number;
  tauxTVA: number;
  montantHT: number;
  montantTVA: number;
  montantTTC: number;
}

export interface InvoiceReminder {
  id: string;
  dateEnvoi: Date;
  type: 'premier_rappel' | 'deuxieme_rappel' | 'mise_en_demeure';
  envoye: boolean;
  dateReponse?: Date;
}

export interface Payment {
  id: string;
  montant: number;
  devise: 'EUR' | 'XOF';
  datePaiement: Date;
  methodePaiement: 'virement' | 'cheque' | 'especes' | 'carte' | 'autre';
  reference?: string;
  notes?: string;
}

export interface InvoiceTemplate {
  id: string;
  nom: string;
  description: string;
  lignesParDefaut: Omit<InvoiceLine, 'id' | 'montantHT' | 'montantTVA' | 'montantTTC'>[];
  modalitesPaiement: string;
  conditionsPaiement: string;
  notes?: string;
  actif: boolean;
}

export interface BillingStats {
  totalFactures: number;
  facturesEnvoyees: number;
  facturesPayees: number;
  facturesEnRetard: number;
  chiffresAffaires: {
    total: number;
    moisCourant: number;
    anneeEnCours: number;
    devise: 'EUR' | 'XOF';
  };
  creancesEnCours: number;
  delaiMoyenPaiement: number; // En jours
  tauxRecouvrement: number; // Pourcentage
}

export interface BillingFilter {
  statut?: Invoice['statut'][];
  type?: Invoice['type'][];
  dateEmission?: {
    debut: Date;
    fin: Date;
  };
  dateEcheance?: {
    debut: Date;
    fin: Date;
  };
  client?: string;
  montant?: {
    min: number;
    max: number;
  };
  recherche?: string;
}

export interface BillingSortOptions {
  champ: 'dateCreation' | 'dateEmission' | 'dateEcheance' | 'numeroFacture' | 'client' | 'totalTTC';
  ordre: 'asc' | 'desc';
}

export interface InvoiceGenerationOptions {
  devisId?: string;
  projetId?: string;
  type: Invoice['type'];
  pourcentageAcompte?: number; // Pour les factures d'acompte
  lignesPersonnalisees?: Omit<InvoiceLine, 'id' | 'montantHT' | 'montantTVA' | 'montantTTC'>[];
  dateEcheance?: Date;
  modalitesPaiement?: string;
  notes?: string;
}

export interface RecurringInvoice {
  id: string;
  nom: string;
  client: Invoice['client'];
  lignes: Omit<InvoiceLine, 'id' | 'montantHT' | 'montantTVA' | 'montantTTC'>[];
  frequence: 'mensuelle' | 'trimestrielle' | 'semestrielle' | 'annuelle';
  dateDebut: Date;
  dateFin?: Date;
  prochaineDateGeneration: Date;
  actif: boolean;
  facturesGenerees: string[]; // IDs des factures générées
  modalitesPaiement: string;
  notes?: string;
}