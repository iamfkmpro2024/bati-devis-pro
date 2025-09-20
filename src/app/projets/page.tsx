'use client';

import { useState, useEffect } from 'react';
import { ProjectService } from '@/services/projectService';
import { Project, ProjectStats, ProjectFilter, ProjectSortOptions } from '@/types/project';
import { FadeIn } from '@/components/ui/FadeIn';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  TrendingUp, 
  Users, 
  Clock,
  CheckCircle,
  AlertCircle,
  Play,
  Pause,
  X,
  Eye,
  Edit,
  MoreHorizontal
} from 'lucide-react';

export default function ProjetsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<Project['statut'] | 'tous'>('tous');
  const [sortBy, setSortBy] = useState<ProjectSortOptions>({
    champ: 'dateCreation',
    ordre: 'desc'
  });

  const projectService = ProjectService.getInstance();

  useEffect(() => {
    loadProjects();
    loadStats();
  }, [searchTerm, selectedStatus, sortBy]);

  const loadProjects = () => {
    setLoading(true);
    
    const filter: ProjectFilter = {};
    if (searchTerm) {
      filter.recherche = searchTerm;
    }
    if (selectedStatus !== 'tous') {
      filter.statut = [selectedStatus];
    }

    const filteredProjects = projectService.getProjects(filter, sortBy);
    setProjects(filteredProjects);
    setLoading(false);
  };

  const loadStats = () => {
    const projectStats = projectService.getProjectStats();
    setStats(projectStats);
  };

  const getStatusIcon = (statut: Project['statut']) => {
    switch (statut) {
      case 'planifie':
        return <Calendar className="w-4 h-4 text-blue-500" />;
      case 'en_cours':
        return <Play className="w-4 h-4 text-green-500" />;
      case 'en_pause':
        return <Pause className="w-4 h-4 text-yellow-500" />;
      case 'termine':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'annule':
        return <X className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusLabel = (statut: Project['statut']) => {
    const labels = {
      planifie: 'Planifié',
      en_cours: 'En cours',
      en_pause: 'En pause',
      termine: 'Terminé',
      annule: 'Annulé'
    };
    return labels[statut];
  };

  const getPriorityColor = (priorite: Project['priorite']) => {
    switch (priorite) {
      case 'urgente':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'haute':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'normale':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'basse':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatCurrency = (amount: number, devise: 'EUR' | 'XOF') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: devise
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <FadeIn>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Gestion des Projets
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Suivez et gérez tous vos projets de construction
              </p>
            </div>
            <Link
              href="/projets/nouveau"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nouveau Projet
            </Link>
          </div>
        </FadeIn>

        {/* Statistiques */}
        {stats && (
          <FadeIn delay={0.1}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Projets</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {stats.totalProjets}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>

              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Projets Actifs</p>
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {stats.projetsActifs}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                      <Play className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>

              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">CA Total</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {formatCurrency(stats.chiffresAffaires.total, stats.chiffresAffaires.devise)}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>

              <AnimatedCard className="bg-white dark:bg-gray-800">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Taux Réussite</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {stats.tauxReussite.toFixed(1)}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    </div>
                  </div>
                </div>
              </AnimatedCard>
            </div>
          </FadeIn>
        )}

        {/* Filtres et recherche */}
        <FadeIn delay={0.2}>
          <AnimatedCard className="mb-6 bg-white dark:bg-gray-800">
            <div className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Recherche */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher un projet..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Filtre par statut */}
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as Project['statut'] | 'tous')}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="tous">Tous les statuts</option>
                  <option value="planifie">Planifiés</option>
                  <option value="en_cours">En cours</option>
                  <option value="en_pause">En pause</option>
                  <option value="termine">Terminés</option>
                  <option value="annule">Annulés</option>
                </select>

                {/* Tri */}
                <select
                  value={`${sortBy.champ}-${sortBy.ordre}`}
                  onChange={(e) => {
                    const [champ, ordre] = e.target.value.split('-');
                    setSortBy({
                      champ: champ as ProjectSortOptions['champ'],
                      ordre: ordre as 'asc' | 'desc'
                    });
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="dateCreation-desc">Plus récents</option>
                  <option value="dateCreation-asc">Plus anciens</option>
                  <option value="nom-asc">Nom A-Z</option>
                  <option value="nom-desc">Nom Z-A</option>
                  <option value="budget-desc">Budget décroissant</option>
                  <option value="budget-asc">Budget croissant</option>
                  <option value="progression-desc">Progression décroissante</option>
                  <option value="progression-asc">Progression croissante</option>
                </select>
              </div>
            </div>
          </AnimatedCard>
        </FadeIn>

        {/* Liste des projets */}
        <FadeIn delay={0.3}>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement des projets...</p>
            </div>
          ) : projects.length === 0 ? (
            <AnimatedCard className="text-center py-12 bg-white dark:bg-gray-800">
              <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Aucun projet trouvé
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {searchTerm || selectedStatus !== 'tous' 
                  ? 'Aucun projet ne correspond à vos critères de recherche.'
                  : 'Vous n\'avez pas encore de projet. Créez votre premier projet maintenant.'
                }
              </p>
              <Link
                href="/projets/nouveau"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Créer un projet
              </Link>
            </AnimatedCard>
          ) : (
            <div className="space-y-4">
              {projects.map((project, index) => (
                <AnimatedCard key={project.id} delay={index * 0.05} className="bg-white dark:bg-gray-800 hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusIcon(project.statut)}
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {project.nom}
                          </h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(project.priorite)}`}>
                            {project.priorite}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {project.numeroProjet} • {project.client.nom}
                        </p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                          <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Statut</span>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {getStatusLabel(project.statut)}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Budget</span>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {formatCurrency(project.budget.montantTotal, project.budget.devise)}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Progression</span>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${project.progression}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {project.progression}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {project.dateDebut && (
                          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                            <span>Début: {project.dateDebut.toLocaleDateString('fr-FR')}</span>
                            {project.dateFinPrevue && (
                              <span>Fin prévue: {project.dateFinPrevue.toLocaleDateString('fr-FR')}</span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        <Link
                          href={`/projets/${project.id}`}
                          className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          title="Voir le projet"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/projets/${project.id}/edit`}
                          className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                          title="Modifier le projet"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          title="Plus d'options"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </AnimatedCard>
              ))}
            </div>
          )}
        </FadeIn>
      </div>
    </div>
  );
}