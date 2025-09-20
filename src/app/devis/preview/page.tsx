'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { DevisPreview } from '@/components/DevisPreview';
import { DevisData } from '@/types/devis';
import { FadeIn } from '@/components/ui/FadeIn';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function DevisPreviewPage() {
  const [devisData, setDevisData] = useState<DevisData | null>(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();

  useEffect(() => {
    // Récupération des données du devis depuis localStorage ou API
    const loadDevisData = () => {
      try {
        // Pour la démo, on utilise des données d'exemple
        // En production, vous récupéreriez les données depuis une API ou localStorage
        const mockDevisData: DevisData = {
          numeroDevis: 'DEV-2024-001',
          dateCreation: new Date().toISOString(),
          validite: 30,
          client: {
            nom: 'Jean Dupont',
            email: 'jean.dupont@email.com',
            telephone: '+243 123 456 789',
            adresse: '123 Avenue de la Paix, Kinshasa, RDC'
          },
          typeProjet: 'Construction résidentielle',
          surface: 150,
          description: 'Construction d\'une villa moderne de 4 chambres avec salon, cuisine équipée, 2 salles de bain et garage. Finitions haut de gamme avec carrelage importé et peinture de qualité.',
          prestations: [
            {
              nom: 'Gros œuvre - Fondations et structure',
              quantite: 1,
              prixUnitaire: 25000,
              total: 25000
            },
            {
              nom: 'Maçonnerie et élévation des murs',
              quantite: 150,
              prixUnitaire: 80,
              total: 12000
            },
            {
              nom: 'Toiture et charpente',
              quantite: 1,
              prixUnitaire: 8000,
              total: 8000
            },
            {
              nom: 'Plomberie et installation sanitaire',
              quantite: 1,
              prixUnitaire: 5000,
              total: 5000
            },
            {
              nom: 'Installation électrique',
              quantite: 1,
              prixUnitaire: 4000,
              total: 4000
            },
            {
              nom: 'Carrelage et finitions',
              quantite: 150,
              prixUnitaire: 45,
              total: 6750
            },
            {
              nom: 'Peinture intérieure et extérieure',
              quantite: 1,
              prixUnitaire: 3500,
              total: 3500
            }
          ],
          sousTotal: 64250,
          tva: 12850,
          totalTTC: 77100
        };

        setDevisData(mockDevisData);
      } catch (error) {
        console.error('Erreur lors du chargement des données du devis:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDevisData();
  }, [searchParams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement du devis...</p>
        </div>
      </div>
    );
  }

  if (!devisData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Devis introuvable
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Le devis demandé n'a pas pu être chargé.
          </p>
          <Link
            href="/devis"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux devis
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <FadeIn>
          <div className="mb-8">
            <Link
              href="/devis"
              className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour aux devis
            </Link>
          </div>
        </FadeIn>

        {/* Titre de la page */}
        <FadeIn delay={0.1}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Prévisualisation du devis
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Vérifiez les détails de votre devis et exportez-le dans le format souhaité.
            </p>
          </div>
        </FadeIn>

        {/* Composant de prévisualisation */}
        <FadeIn delay={0.2}>
          <DevisPreview devisData={devisData} />
        </FadeIn>

        {/* Actions supplémentaires */}
        <FadeIn delay={0.3}>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/devis/edit"
              className="inline-flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
            >
              Modifier le devis
            </Link>
            <button className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white font-medium px-6 py-3 rounded-lg transition-colors">
              Envoyer par email
            </button>
            <Link
              href="/facturation/nouvelle?devis=DEV-2024-001"
              className="inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 dark:bg-orange-700 dark:hover:bg-orange-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
            >
              Générer une facture
            </Link>
            <button className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600 text-white font-medium px-6 py-3 rounded-lg transition-colors">
              Convertir en projet
            </button>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}