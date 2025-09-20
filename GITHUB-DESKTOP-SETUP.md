# 🖥️ Configuration GitHub Desktop - BatiDevis Pro

## 📥 Installation et Configuration Initiale

### 1️⃣ Téléchargement et Installation
1. Téléchargez GitHub Desktop : [desktop.github.com](https://desktop.github.com/)
2. Exécutez le fichier d'installation
3. Suivez l'assistant d'installation (installation automatique)

### 2️⃣ Connexion à votre Compte GitHub
1. Lancez GitHub Desktop
2. Cliquez sur **"Sign in to GitHub.com"**
3. Entrez vos identifiants GitHub
4. Autorisez GitHub Desktop à accéder à votre compte

## ⚙️ Configuration Automatique Optimale

### 3️⃣ Paramètres Généraux
1. **File** → **Options** (ou **Ctrl + ,**)
2. **Accounts** : Vérifiez que votre compte est connecté
3. **Git** : Configurez vos informations :
   ```
   Name: Votre Nom
   Email: votre-email@example.com
   ```

### 4️⃣ Paramètres de Synchronisation Automatique

#### **Fetch automatique**
1. **File** → **Options** → **Git**
2. ✅ Cochez **"Periodically fetch from origin"**
3. Intervalle recommandé : **5 minutes**

#### **Push automatique**
1. Dans **Advanced** :
2. ✅ Cochez **"Push to origin automatically after committing"**
3. ✅ Cochez **"Show confirmation dialog before force pushing"**

#### **Pull automatique**
1. ✅ Cochez **"Pull origin automatically when switching branches"**
2. ✅ Cochez **"Prune origin tracking branches during fetch"**

### 5️⃣ Notifications et Alertes
1. **File** → **Options** → **Notifications**
2. ✅ **"Show desktop notifications"**
3. ✅ **"Show notifications for repository changes"**
4. ✅ **"Show notifications for pull request reviews"**

## 🔄 Cloner votre Projet BatiDevis Pro

### 6️⃣ Méthode 1 : Cloner depuis GitHub Desktop
1. **File** → **Clone repository**
2. **GitHub.com** → Sélectionnez `bati-devis-pro`
3. **Local path** : `C:\Users\franc\OneDrive\Documents\WebAPP\bati-devis-github`
4. Cliquez **"Clone"**

### 7️⃣ Méthode 2 : Ajouter le projet existant
1. **File** → **Add local repository**
2. Sélectionnez : `C:\Users\franc\OneDrive\Documents\WebAPP\bati-devis`
3. Si Git n'est pas initialisé : **"create a repository"**
4. **Publish repository** → Connectez-le à GitHub

## 🤖 Automatisation Avancée

### 8️⃣ Workflow Automatique Recommandé

#### **Commits automatiques quotidiens**
Créez un fichier batch `auto-commit.bat` :
```batch
@echo off
cd "C:\Users\franc\OneDrive\Documents\WebAPP\bati-devis"
git add .
git commit -m "🔄 Sauvegarde automatique - %date% %time%"
git push origin main
echo Sauvegarde terminée !
pause
```

#### **Planification Windows**
1. **Panneau de configuration** → **Outils d'administration** → **Planificateur de tâches**
2. **Créer une tâche de base**
3. **Nom** : "BatiDevis Auto-Sync"
4. **Déclencheur** : Quotidien à 18h00
5. **Action** : Démarrer le programme `auto-commit.bat`

### 9️⃣ Paramètres de Performance

#### **Cache et Performance**
1. **File** → **Options** → **Advanced**
2. ✅ **"Enable Git LFS"** (pour les gros fichiers)
3. ✅ **"Use hardware acceleration when available"**
4. **Repository cache size** : 500 MB

#### **Réseau et Proxy**
1. Si vous êtes derrière un proxy d'entreprise :
2. **File** → **Options** → **Advanced**
3. Configurez les paramètres proxy si nécessaire

## 🔔 Surveillance et Notifications

### 🔟 Configuration des Alertes
1. **Repository** → **Repository settings**
2. ✅ **"Show desktop notifications for this repository"**
3. ✅ **"Automatically fetch changes from origin"**

### 1️⃣1️⃣ Intégration avec Windows
1. **Épingler GitHub Desktop** à la barre des tâches
2. **Démarrage automatique** :
   - **File** → **Options** → **Advanced**
   - ✅ **"Launch GitHub Desktop on system startup"**

## 📊 Monitoring et Maintenance

### 1️⃣2️⃣ Vérifications Régulières
- **Repository** → **View on GitHub** : Vérifiez l'état en ligne
- **Branch** → **Update from main** : Synchronisez régulièrement
- **Repository** → **Repository settings** → **Danger Zone** : Nettoyage si nécessaire

### 1️⃣3️⃣ Sauvegarde Locale
Configurez une sauvegarde automatique :
```batch
@echo off
xcopy "C:\Users\franc\OneDrive\Documents\WebAPP\bati-devis" "D:\Backup\bati-devis-%date%" /E /I /Y
echo Sauvegarde locale terminée !
```

## 🚨 Résolution de Problèmes

### Synchronisation Bloquée
1. **Repository** → **Open in Command Prompt**
2. Exécutez : `git status`
3. Résolvez les conflits manuellement
4. **Commit** et **Push** depuis GitHub Desktop

### Erreurs de Connexion
1. **File** → **Options** → **Accounts**
2. **Sign out** puis **Sign in** à nouveau
3. Vérifiez votre connexion internet
4. Redémarrez GitHub Desktop

### Performance Lente
1. **Help** → **About GitHub Desktop** → **Check for updates**
2. Nettoyez le cache : **Repository** → **Repository settings** → **Danger Zone**
3. Redémarrez l'application

## ✅ Checklist de Configuration

- [ ] GitHub Desktop installé et connecté
- [ ] Fetch automatique activé (5 minutes)
- [ ] Push automatique après commit
- [ ] Notifications desktop activées
- [ ] Démarrage automatique configuré
- [ ] Projet BatiDevis Pro cloné/ajouté
- [ ] Sauvegarde automatique planifiée
- [ ] Tests de synchronisation effectués

## 🎯 Workflow Quotidien Automatisé

Avec cette configuration, votre workflow sera :

1. **Matin** : GitHub Desktop se lance automatiquement
2. **Travail** : Modifications détectées et suivies automatiquement
3. **Commits** : Push automatique après chaque commit
4. **Soir** : Sauvegarde automatique planifiée
5. **Synchronisation** : Fetch automatique toutes les 5 minutes

## 📞 Support

En cas de problème :
- **GitHub Desktop Help** : [docs.github.com/desktop](https://docs.github.com/desktop)
- **Community Forum** : [github.community](https://github.community)
- **Support GitHub** : Via l'application **Help** → **Contact GitHub Support**

---

🎉 **Votre GitHub Desktop est maintenant configuré pour une synchronisation automatique optimale !**

**Prochaine étape** : Testez la synchronisation en modifiant un fichier et vérifiez qu'il apparaît automatiquement dans GitHub Desktop.