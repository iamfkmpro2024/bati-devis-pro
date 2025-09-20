# BatiDevis Pro

Une application web moderne de gestion de devis pour les professionnels du bâtiment, développée avec Next.js 15 et TypeScript.

## 🚀 Fonctionnalités

### Gestion des Devis
- ✅ Création de devis avec gestion bi-monétaire (EUR/XOF)
- ✅ Prévisualisation en temps réel
- ✅ Export multi-format (PDF, Excel, Word)
- ✅ Signature électronique intégrée
- ✅ Conversion automatique en projets

### Suivi des Projets
- ✅ Tableau de bord de gestion des projets
- ✅ Suivi de progression et tâches
- ✅ Gestion d'équipe
- ✅ Statistiques et rapports

### Facturation
- ✅ Génération automatique de factures à partir des devis
- ✅ Gestion des paiements et relances
- ✅ Suivi du chiffre d'affaires
- ✅ Tableaux de bord financiers

### Fonctionnalités Techniques
- ✅ Interface responsive (mobile-first)
- ✅ Mode sombre/clair
- ✅ Animations fluides
- ✅ TypeScript pour la sécurité des types
- ✅ Architecture modulaire

## 🛠️ Technologies

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Icônes**: Lucide React
- **Export**: jsPDF, xlsx, docx
- **Signature**: react-signature-canvas
- **Build**: Turbopack

## 📱 Installation

1. Clonez le repository :
```bash
git clone https://github.com/votre-username/bati-devis.git
cd bati-devis
```

2. Installez les dépendances :
```bash
npm install
```

3. Lancez le serveur de développement :
```bash
npm run dev
```

4. Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 🏗️ Scripts Disponibles

- `npm run dev` - Lance le serveur de développement avec Turbopack
- `npm run build` - Construit l'application pour la production
- `npm start` - Lance l'application en mode production
- `npm run lint` - Vérifie le code avec ESLint

## 📁 Structure du Projet

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── devis/             # Gestion des devis
│   ├── projets/           # Suivi des projets
│   ├── facturation/       # Module de facturation
│   └── layout.tsx         # Layout principal
├── components/            # Composants réutilisables
│   ├── ui/               # Composants UI de base
│   └── ...               # Composants métier
├── services/             # Services de gestion des données
├── types/                # Définitions TypeScript
├── contexts/             # Contextes React
└── utils/                # Utilitaires
```

## 🌐 Déploiement

L'application est optimisée pour le déploiement sur Vercel :

1. Connectez votre repository GitHub à Vercel
2. Configurez les variables d'environnement si nécessaire
3. Déployez automatiquement à chaque push

## 📱 Compatibilité Mobile

L'application est entièrement responsive et optimisée pour :
- 📱 Smartphones (iOS/Android)
- 📱 Tablettes
- 💻 Desktop
- 🖥️ Écrans larges

## 🎨 Thèmes

- 🌞 Mode clair
- 🌙 Mode sombre
- 🎯 Basculement automatique selon les préférences système

## 🔧 Configuration

### Variables d'Environnement

Créez un fichier `.env.local` pour les variables d'environnement :

```env
# Exemple de configuration
NEXT_PUBLIC_APP_NAME="BatiDevis Pro"
NEXT_PUBLIC_APP_VERSION="1.0.0"
```

## 🤝 Contribution

1. Forkez le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Poussez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou support :
- 📧 Email: support@batidevis.fr
- 🐛 Issues: [GitHub Issues](https://github.com/votre-username/bati-devis/issues)

## 🚀 Roadmap

- [ ] Intégration avec des APIs de paiement
- [ ] Module de gestion des stocks
- [ ] Application mobile native
- [ ] Intégration comptable
- [ ] Multi-entreprises

---

Développé avec ❤️ pour les professionnels du bâtiment
