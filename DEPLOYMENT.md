# Guide de Déploiement - BatiDevis Pro

Ce guide vous accompagne pour déployer votre application BatiDevis Pro sur GitHub et Vercel.

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir :
- Un compte GitHub (gratuit)
- Un compte Vercel (gratuit)
- Votre projet BatiDevis Pro prêt

## 🚀 Étape 1 : Créer le Repository GitHub

### 1.1 Créer le repository
1. Allez sur [GitHub.com](https://github.com)
2. Cliquez sur le bouton **"New"** (vert) ou **"+"** → **"New repository"**
3. Remplissez les informations :
   - **Repository name** : `bati-devis-pro`
   - **Description** : `Application de gestion de devis pour professionnels du bâtiment`
   - **Visibility** : Public ou Private (selon votre préférence)
   - ✅ **Add a README file** : Décoché (nous avons déjà un README)
   - ✅ **Add .gitignore** : Décoché (nous avons déjà un .gitignore)
4. Cliquez sur **"Create repository"**

### 1.2 Uploader les fichiers
Puisque Git n'est pas installé sur votre système, utilisez l'interface web :

1. Sur la page de votre nouveau repository, cliquez sur **"uploading an existing file"**
2. Sélectionnez TOUS les fichiers de votre projet `bati-devis` :
   ```
   📁 src/
   📁 public/
   📄 package.json
   📄 package-lock.json
   📄 README.md
   📄 .gitignore
   📄 .env.example
   📄 vercel.json
   📄 next.config.js
   📄 .eslintrc.json
   📄 tailwind.config.ts
   📄 tsconfig.json
   📄 DEPLOYMENT.md
   ```
3. Ajoutez un message de commit : `🚀 Initial commit - BatiDevis Pro v1.0`
4. Cliquez sur **"Commit changes"**

## 🌐 Étape 2 : Déployer sur Vercel

### 2.1 Connecter GitHub à Vercel
1. Allez sur [vercel.com](https://vercel.com)
2. Cliquez sur **"Sign up"** ou **"Log in"**
3. Choisissez **"Continue with GitHub"**
4. Autorisez Vercel à accéder à vos repositories

### 2.2 Importer le projet
1. Sur le dashboard Vercel, cliquez sur **"New Project"**
2. Trouvez votre repository `bati-devis-pro` dans la liste
3. Cliquez sur **"Import"**

### 2.3 Configurer le déploiement
1. **Project Name** : `bati-devis-pro` (ou personnalisez)
2. **Framework Preset** : Next.js (détecté automatiquement)
3. **Root Directory** : `./` (racine)
4. **Build and Output Settings** :
   - **Build Command** : `npm run build` (par défaut)
   - **Output Directory** : `.next` (par défaut)
   - **Install Command** : `npm install` (par défaut)

### 2.4 Variables d'environnement (optionnel)
Si vous souhaitez personnaliser l'application :
1. Cliquez sur **"Environment Variables"**
2. Ajoutez les variables depuis `.env.example` :
   ```
   NEXT_PUBLIC_APP_NAME=BatiDevis Pro
   NEXT_PUBLIC_COMPANY_NAME=Votre Entreprise
   NEXT_PUBLIC_COMPANY_EMAIL=contact@votre-entreprise.fr
   ```

### 2.5 Déployer
1. Cliquez sur **"Deploy"**
2. Attendez la fin du build (2-5 minutes)
3. 🎉 Votre application est en ligne !

## 📱 Étape 3 : Tester sur Mobile

### 3.1 Obtenir l'URL de production
Après le déploiement, Vercel vous donne une URL comme :
```
https://bati-devis-pro.vercel.app
```

### 3.2 Tester sur différents appareils
1. **Sur votre smartphone** :
   - Ouvrez l'URL dans votre navigateur mobile
   - Testez la navigation, les formulaires, les exports
   - Vérifiez la signature électronique

2. **Outils de test en ligne** :
   - [BrowserStack](https://www.browserstack.com/live) (gratuit avec limitations)
   - [LambdaTest](https://www.lambdatest.com/) (gratuit avec limitations)

3. **DevTools du navigateur** :
   - F12 → Toggle device toolbar
   - Testez différentes tailles d'écran

## 🔧 Étape 4 : Configuration Post-Déploiement

### 4.1 Domaine personnalisé (optionnel)
1. Dans Vercel, allez dans **Settings** → **Domains**
2. Ajoutez votre domaine personnalisé
3. Configurez les DNS selon les instructions

### 4.2 Monitoring et Analytics
1. **Vercel Analytics** : Activez dans Settings → Analytics
2. **Performance** : Surveillez les Core Web Vitals
3. **Erreurs** : Consultez les logs dans Functions

## 🚨 Résolution de Problèmes

### Build qui échoue
Si le build échoue sur Vercel :
1. Vérifiez les logs de build
2. Les erreurs TypeScript/ESLint sont ignorées grâce à `next.config.js`
3. Contactez le support si nécessaire

### Application lente
1. Vérifiez les **Core Web Vitals** dans Vercel
2. Optimisez les images si nécessaire
3. Activez la compression dans `vercel.json`

### Erreurs sur mobile
1. Testez sur différents navigateurs mobiles
2. Vérifiez la console pour les erreurs JavaScript
3. Adaptez le CSS si nécessaire

## 📊 Métriques de Succès

Votre déploiement est réussi si :
- ✅ L'application se charge en moins de 3 secondes
- ✅ Toutes les pages sont accessibles
- ✅ Les exports (PDF, Excel, Word) fonctionnent
- ✅ La signature électronique fonctionne sur mobile
- ✅ L'interface est responsive sur tous les écrans

## 🔄 Mises à Jour Futures

Pour mettre à jour l'application :
1. Modifiez les fichiers sur GitHub (interface web)
2. Vercel redéploie automatiquement à chaque commit
3. Les changements sont en ligne en 2-3 minutes

## 📞 Support

En cas de problème :
- 📧 **Vercel Support** : [vercel.com/support](https://vercel.com/support)
- 📚 **Documentation** : [nextjs.org/docs](https://nextjs.org/docs)
- 🐛 **Issues GitHub** : Créez une issue sur votre repository

---

🎉 **Félicitations !** Votre application BatiDevis Pro est maintenant déployée et accessible au monde entier !

## 🔗 Liens Utiles

- [Guide Vercel Next.js](https://vercel.com/guides/deploying-nextjs-with-vercel)
- [Documentation GitHub](https://docs.github.com/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)