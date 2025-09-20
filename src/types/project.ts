export interface Project {
  id: string;
  numeroProjet: string;
  numeroDevis: string;
  nom: string;
  description: string;
  client: {
    nom: string;
    email: string;
    telephone: string;
    adresse: string;
  };
  statut: 'planifie' | 'en_cours' | 'en_pause' | 'termine' | 'annule';
  priorite: 'basse' | 'normale' | 'haute' | 'urgente';
  dateCreation: Date;
  dateDebut?: Date;
  dateFinPrevue?: Date;
  dateFinReelle?: Date;
  budget: {
    montantTotal: number;
    montantDepense: number;
    devise: 'EUR' | 'XOF';
  };
  progression: number; // Pourcentage de 0 à 100
  equipe: TeamMember[];
  taches: Task[];
  documents: ProjectDocument[];
  notes: ProjectNote[];
  factures: string[]; // IDs des factures liées
}

export interface TeamMember {
  id: string;
  nom: string;
  role: string;
  email: string;
  telephone?: string;
  specialite: string;
  tauxHoraire?: number;
  dateAjout: Date;
}

export interface Task {
  id: string;
  titre: string;
  description: string;
  statut: 'a_faire' | 'en_cours' | 'en_attente' | 'terminee' | 'annulee';
  priorite: 'basse' | 'normale' | 'haute' | 'urgente';
  assigneA?: string; // ID du membre de l'équipe
  dateCreation: Date;
  dateDebut?: Date;
  dateEcheance?: Date;
  dateTerminee?: Date;
  tempsEstime?: number; // En heures
  tempsReel?: number; // En heures
  dependances: string[]; // IDs des tâches dépendantes
  commentaires: TaskComment[];
}

export interface TaskComment {
  id: string;
  auteur: string;
  contenu: string;
  dateCreation: Date;
}

export interface ProjectDocument {
  id: string;
  nom: string;
  type: 'devis' | 'contrat' | 'facture' | 'plan' | 'photo' | 'rapport' | 'autre';
  url: string;
  taille: number;
  dateAjout: Date;
  ajoutePar: string;
}

export interface ProjectNote {
  id: string;
  titre: string;
  contenu: string;
  auteur: string;
  dateCreation: Date;
  dateModification?: Date;
  tags: string[];
}

export interface ProjectStats {
  totalProjets: number;
  projetsActifs: number;
  projetsTermines: number;
  chiffresAffaires: {
    total: number;
    moisCourant: number;
    devise: 'EUR' | 'XOF';
  };
  tempsTotal: number; // En heures
  tauxReussite: number; // Pourcentage
}

export interface ProjectFilter {
  statut?: Project['statut'][];
  priorite?: Project['priorite'][];
  dateDebut?: {
    debut: Date;
    fin: Date;
  };
  client?: string;
  budget?: {
    min: number;
    max: number;
  };
  recherche?: string;
}

export interface ProjectSortOptions {
  champ: 'dateCreation' | 'dateDebut' | 'dateFinPrevue' | 'nom' | 'budget' | 'progression';
  ordre: 'asc' | 'desc';
}