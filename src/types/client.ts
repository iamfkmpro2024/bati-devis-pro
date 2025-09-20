export interface Client {
  id: string;
  nom: string;
  prenom?: string;
  entreprise?: string;
  email: string;
  telephone: string;
  adresse: {
    rue: string;
    ville: string;
    codePostal: string;
    pays: string;
  };
  siret?: string;
  tva?: string;
  notes?: string;
  dateCreation: Date;
  dateModification: Date;
  statut: 'actif' | 'inactif' | 'prospect';
  typeClient: 'particulier' | 'professionnel';
}

export interface ClientFormData {
  nom: string;
  prenom?: string;
  entreprise?: string;
  email: string;
  telephone: string;
  rue: string;
  ville: string;
  codePostal: string;
  pays: string;
  siret?: string;
  tva?: string;
  notes?: string;
  typeClient: 'particulier' | 'professionnel';
}

export interface ClientFilters {
  search?: string;
  statut?: Client['statut'];
  typeClient?: Client['typeClient'];
  ville?: string;
}

export interface ClientStats {
  total: number;
  actifs: number;
  prospects: number;
  particuliers: number;
  professionnels: number;
}