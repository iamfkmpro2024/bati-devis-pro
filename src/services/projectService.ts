import { Project, Task, TeamMember, ProjectDocument, ProjectNote, ProjectStats, ProjectFilter, ProjectSortOptions } from '@/types/project';
import { DevisData } from '@/types/devis';

export class ProjectService {
  private static instance: ProjectService;
  private projects: Project[] = [];

  private constructor() {
    // Initialiser avec des données de démonstration
    this.initializeDemoData();
  }

  public static getInstance(): ProjectService {
    if (!ProjectService.instance) {
      ProjectService.instance = new ProjectService();
    }
    return ProjectService.instance;
  }

  // Créer un projet à partir d'un devis
  public createProjectFromDevis(devisData: DevisData): Project {
    const projectId = this.generateId();
    const numeroProjet = this.generateProjectNumber();

    const project: Project = {
      id: projectId,
      numeroProjet,
      numeroDevis: devisData.numeroDevis,
      nom: `Projet ${devisData.clientName} - ${devisData.projectName}`,
      description: devisData.projectDescription || '',
      client: {
        nom: devisData.clientName,
        email: devisData.clientEmail,
        telephone: devisData.clientPhone || '',
        adresse: devisData.projectLocation || ''
      },
      statut: 'planifie',
      priorite: 'normale',
      dateCreation: new Date(),
      dateDebut: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Dans 7 jours
      dateFinPrevue: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // Dans 45 jours
      budget: {
        montantTotal: devisData.totalTTC,
        montantDepense: 0,
        devise: devisData.devise
      },
      progression: 0,
      equipe: [],
      taches: this.generateDefaultTasks(projectId),
      documents: [],
      notes: [],
      factures: []
    };

    this.projects.push(project);
    return project;
  }

  // Obtenir tous les projets avec filtres et tri
  public getProjects(filter?: ProjectFilter, sort?: ProjectSortOptions): Project[] {
    let filteredProjects = [...this.projects];

    // Appliquer les filtres
    if (filter) {
      if (filter.statut && filter.statut.length > 0) {
        filteredProjects = filteredProjects.filter(p => filter.statut!.includes(p.statut));
      }

      if (filter.priorite && filter.priorite.length > 0) {
        filteredProjects = filteredProjects.filter(p => filter.priorite!.includes(p.priorite));
      }

      if (filter.dateDebut) {
        filteredProjects = filteredProjects.filter(p => {
          if (!p.dateDebut) return false;
          return p.dateDebut >= filter.dateDebut!.debut && p.dateDebut <= filter.dateDebut!.fin;
        });
      }

      if (filter.client) {
        filteredProjects = filteredProjects.filter(p => 
          p.client.nom.toLowerCase().includes(filter.client!.toLowerCase())
        );
      }

      if (filter.budget) {
        filteredProjects = filteredProjects.filter(p => 
          p.budget.montantTotal >= filter.budget!.min && p.budget.montantTotal <= filter.budget!.max
        );
      }

      if (filter.recherche) {
        const searchTerm = filter.recherche.toLowerCase();
        filteredProjects = filteredProjects.filter(p => 
          p.nom.toLowerCase().includes(searchTerm) ||
          p.description.toLowerCase().includes(searchTerm) ||
          p.client.nom.toLowerCase().includes(searchTerm) ||
          p.numeroProjet.toLowerCase().includes(searchTerm)
        );
      }
    }

    // Appliquer le tri
    if (sort) {
      filteredProjects.sort((a, b) => {
        let aValue: any, bValue: any;

        switch (sort.champ) {
          case 'dateCreation':
            aValue = a.dateCreation.getTime();
            bValue = b.dateCreation.getTime();
            break;
          case 'dateDebut':
            aValue = a.dateDebut?.getTime() || 0;
            bValue = b.dateDebut?.getTime() || 0;
            break;
          case 'dateFinPrevue':
            aValue = a.dateFinPrevue?.getTime() || 0;
            bValue = b.dateFinPrevue?.getTime() || 0;
            break;
          case 'nom':
            aValue = a.nom.toLowerCase();
            bValue = b.nom.toLowerCase();
            break;
          case 'budget':
            aValue = a.budget.montantTotal;
            bValue = b.budget.montantTotal;
            break;
          case 'progression':
            aValue = a.progression;
            bValue = b.progression;
            break;
          default:
            return 0;
        }

        if (aValue < bValue) return sort.ordre === 'asc' ? -1 : 1;
        if (aValue > bValue) return sort.ordre === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filteredProjects;
  }

  // Obtenir un projet par ID
  public getProjectById(id: string): Project | undefined {
    return this.projects.find(p => p.id === id);
  }

  // Mettre à jour un projet
  public updateProject(id: string, updates: Partial<Project>): Project | null {
    const projectIndex = this.projects.findIndex(p => p.id === id);
    if (projectIndex === -1) return null;

    this.projects[projectIndex] = { ...this.projects[projectIndex], ...updates };
    return this.projects[projectIndex];
  }

  // Mettre à jour le statut d'un projet
  public updateProjectStatus(id: string, statut: Project['statut']): boolean {
    const project = this.getProjectById(id);
    if (!project) return false;

    project.statut = statut;
    
    // Mettre à jour les dates selon le statut
    if (statut === 'en_cours' && !project.dateDebut) {
      project.dateDebut = new Date();
    } else if (statut === 'termine' && !project.dateFinReelle) {
      project.dateFinReelle = new Date();
      project.progression = 100;
    }

    return true;
  }

  // Mettre à jour la progression d'un projet
  public updateProjectProgress(id: string, progression: number): boolean {
    const project = this.getProjectById(id);
    if (!project) return false;

    project.progression = Math.max(0, Math.min(100, progression));
    
    // Mettre à jour le statut automatiquement
    if (progression === 100 && project.statut !== 'termine') {
      project.statut = 'termine';
      project.dateFinReelle = new Date();
    } else if (progression > 0 && project.statut === 'planifie') {
      project.statut = 'en_cours';
      if (!project.dateDebut) {
        project.dateDebut = new Date();
      }
    }

    return true;
  }

  // Gestion des tâches
  public addTask(projectId: string, task: Omit<Task, 'id' | 'dateCreation'>): Task | null {
    const project = this.getProjectById(projectId);
    if (!project) return null;

    const newTask: Task = {
      ...task,
      id: this.generateId(),
      dateCreation: new Date(),
      commentaires: []
    };

    project.taches.push(newTask);
    this.updateProjectProgressFromTasks(projectId);
    return newTask;
  }

  public updateTask(projectId: string, taskId: string, updates: Partial<Task>): Task | null {
    const project = this.getProjectById(projectId);
    if (!project) return null;

    const taskIndex = project.taches.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return null;

    project.taches[taskIndex] = { ...project.taches[taskIndex], ...updates };
    this.updateProjectProgressFromTasks(projectId);
    return project.taches[taskIndex];
  }

  public deleteTask(projectId: string, taskId: string): boolean {
    const project = this.getProjectById(projectId);
    if (!project) return false;

    const taskIndex = project.taches.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return false;

    project.taches.splice(taskIndex, 1);
    this.updateProjectProgressFromTasks(projectId);
    return true;
  }

  // Gestion de l'équipe
  public addTeamMember(projectId: string, member: Omit<TeamMember, 'id' | 'dateAjout'>): TeamMember | null {
    const project = this.getProjectById(projectId);
    if (!project) return null;

    const newMember: TeamMember = {
      ...member,
      id: this.generateId(),
      dateAjout: new Date()
    };

    project.equipe.push(newMember);
    return newMember;
  }

  public removeTeamMember(projectId: string, memberId: string): boolean {
    const project = this.getProjectById(projectId);
    if (!project) return false;

    const memberIndex = project.equipe.findIndex(m => m.id === memberId);
    if (memberIndex === -1) return false;

    project.equipe.splice(memberIndex, 1);
    
    // Désassigner les tâches de ce membre
    project.taches.forEach(task => {
      if (task.assigneA === memberId) {
        task.assigneA = undefined;
      }
    });

    return true;
  }

  // Obtenir les statistiques des projets
  public getProjectStats(): ProjectStats {
    const totalProjets = this.projects.length;
    const projetsActifs = this.projects.filter(p => p.statut === 'en_cours').length;
    const projetsTermines = this.projects.filter(p => p.statut === 'termine').length;

    const chiffresAffaires = this.projects.reduce((acc, project) => {
      if (project.statut === 'termine') {
        acc.total += project.budget.montantTotal;
      }
      return acc;
    }, { total: 0, moisCourant: 0, devise: 'EUR' as const });

    // Calculer le CA du mois courant
    const debutMois = new Date();
    debutMois.setDate(1);
    debutMois.setHours(0, 0, 0, 0);

    chiffresAffaires.moisCourant = this.projects
      .filter(p => p.statut === 'termine' && p.dateFinReelle && p.dateFinReelle >= debutMois)
      .reduce((acc, p) => acc + p.budget.montantTotal, 0);

    const tempsTotal = this.projects.reduce((acc, project) => {
      return acc + project.taches.reduce((taskAcc, task) => {
        return taskAcc + (task.tempsReel || 0);
      }, 0);
    }, 0);

    const tauxReussite = totalProjets > 0 ? (projetsTermines / totalProjets) * 100 : 0;

    return {
      totalProjets,
      projetsActifs,
      projetsTermines,
      chiffresAffaires,
      tempsTotal,
      tauxReussite
    };
  }

  // Méthodes privées
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private generateProjectNumber(): string {
    const year = new Date().getFullYear();
    const count = this.projects.length + 1;
    return `PROJ-${year}-${count.toString().padStart(3, '0')}`;
  }

  private generateDefaultTasks(projectId: string): Task[] {
    const defaultTasks = [
      {
        titre: 'Préparation du chantier',
        description: 'Préparation et organisation du chantier',
        priorite: 'haute' as const,
        tempsEstime: 8
      },
      {
        titre: 'Approvisionnement matériaux',
        description: 'Commande et réception des matériaux',
        priorite: 'haute' as const,
        tempsEstime: 4
      },
      {
        titre: 'Réalisation des travaux',
        description: 'Exécution des travaux selon le devis',
        priorite: 'normale' as const,
        tempsEstime: 40
      },
      {
        titre: 'Contrôle qualité',
        description: 'Vérification et contrôle de la qualité des travaux',
        priorite: 'haute' as const,
        tempsEstime: 4
      },
      {
        titre: 'Nettoyage et finitions',
        description: 'Nettoyage du chantier et finitions',
        priorite: 'normale' as const,
        tempsEstime: 8
      }
    ];

    return defaultTasks.map(task => ({
      ...task,
      id: this.generateId(),
      statut: 'a_faire' as const,
      dateCreation: new Date(),
      dependances: [],
      commentaires: []
    }));
  }

  private updateProjectProgressFromTasks(projectId: string): void {
    const project = this.getProjectById(projectId);
    if (!project || project.taches.length === 0) return;

    const completedTasks = project.taches.filter(t => t.statut === 'terminee').length;
    const progression = Math.round((completedTasks / project.taches.length) * 100);
    
    project.progression = progression;
    
    if (progression === 100 && project.statut !== 'termine') {
      project.statut = 'termine';
      project.dateFinReelle = new Date();
    }
  }

  private initializeDemoData(): void {
    // Ajouter quelques projets de démonstration
    const demoProject: Project = {
      id: 'demo-1',
      numeroProjet: 'PROJ-2024-001',
      numeroDevis: 'DEV-2024-001',
      nom: 'Rénovation Maison Dupont',
      description: 'Rénovation complète de la cuisine et de la salle de bain',
      client: {
        nom: 'Jean Dupont',
        email: 'jean.dupont@email.com',
        telephone: '06 12 34 56 78',
        adresse: '123 Rue de la Paix, 75001 Paris'
      },
      statut: 'en_cours',
      priorite: 'haute',
      dateCreation: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      dateDebut: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      dateFinPrevue: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      budget: {
        montantTotal: 77100,
        montantDepense: 25000,
        devise: 'EUR'
      },
      progression: 35,
      equipe: [
        {
          id: 'team-1',
          nom: 'Pierre Martin',
          role: 'Chef de chantier',
          email: 'pierre.martin@email.com',
          specialite: 'Maçonnerie',
          tauxHoraire: 45,
          dateAjout: new Date()
        }
      ],
      taches: this.generateDefaultTasks('demo-1'),
      documents: [],
      notes: [],
      factures: []
    };

    this.projects.push(demoProject);
  }
}