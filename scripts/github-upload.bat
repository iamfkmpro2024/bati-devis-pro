@echo off
title Upload vers GitHub - BatiDevis Pro
color 0A

echo.
echo ========================================
echo   Upload BatiDevis Pro vers GitHub
echo ========================================
echo.

:: Vérifier si nous sommes dans le bon répertoire
if not exist "package.json" (
    echo [ERREUR] Ce script doit être exécuté depuis le répertoire du projet
    echo Répertoire actuel: %CD%
    echo Répertoire attendu: C:\Users\franc\OneDrive\Documents\WebAPP\bati-devis
    pause
    exit /b 1
)

:: Vérifier si Git est installé
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Git n'est pas installé ou pas dans le PATH
    echo Installez Git depuis: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo [INFO] Préparation de l'upload vers GitHub...
echo.

:: Demander les informations du repository
set /p GITHUB_USERNAME="Entrez votre nom d'utilisateur GitHub: "
set /p REPO_NAME="Nom du repository (par défaut: bati-devis-pro): "
if "%REPO_NAME%"=="" set REPO_NAME=bati-devis-pro

echo.
echo [INFO] Configuration:
echo - Utilisateur GitHub: %GITHUB_USERNAME%
echo - Repository: %REPO_NAME%
echo - URL: https://github.com/%GITHUB_USERNAME%/%REPO_NAME%
echo.

set /p CONFIRM="Confirmer ces informations ? (o/N): "
if /i not "%CONFIRM%"=="o" (
    echo [ANNULÉ] Upload annulé par l'utilisateur
    pause
    exit /b 0
)

:: Initialiser le repository Git local
echo [INFO] Initialisation du repository Git local...
git init
if %errorlevel% neq 0 (
    echo [ERREUR] Échec de l'initialisation Git
    pause
    exit /b 1
)

:: Configurer la branche principale
git branch -M main

:: Ajouter tous les fichiers (sauf ceux dans .gitignore)
echo [INFO] Ajout des fichiers au repository...
git add .
if %errorlevel% neq 0 (
    echo [ERREUR] Échec de l'ajout des fichiers
    pause
    exit /b 1
)

:: Créer le premier commit
echo [INFO] Création du commit initial...
git commit -m "🚀 Initial commit - BatiDevis Pro application

- Application Next.js 14 avec TypeScript
- Interface moderne avec Tailwind CSS  
- Système de gestion de devis complet
- Configuration Vercel prête pour déploiement
- Scripts d'automatisation inclus"

if %errorlevel% neq 0 (
    echo [ERREUR] Échec de la création du commit
    pause
    exit /b 1
)

:: Ajouter le remote GitHub
echo [INFO] Configuration du repository distant...
git remote add origin https://github.com/%GITHUB_USERNAME%/%REPO_NAME%.git
if %errorlevel% neq 0 (
    echo [AVERTISSEMENT] Remote déjà configuré ou erreur de configuration
)

:: Pousser vers GitHub
echo [INFO] Upload vers GitHub en cours...
echo [INFO] Vous devrez peut-être entrer vos identifiants GitHub...
git push -u origin main
if %errorlevel% neq 0 (
    echo.
    echo [ERREUR] Échec de l'upload vers GitHub
    echo.
    echo Solutions possibles:
    echo 1. Vérifiez que le repository existe sur GitHub
    echo 2. Vérifiez vos identifiants GitHub
    echo 3. Créez d'abord le repository sur GitHub.com
    echo 4. Utilisez GitHub Desktop pour une interface graphique
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Upload terminé avec succès ! 
echo ========================================
echo.
echo ✅ Repository Git initialisé
echo ✅ Fichiers ajoutés et committés
echo ✅ Upload vers GitHub réussi
echo.
echo 🌐 Votre projet est maintenant disponible sur:
echo    https://github.com/%GITHUB_USERNAME%/%REPO_NAME%
echo.
echo 🚀 Prochaines étapes:
echo 1. Vérifiez votre repository sur GitHub.com
echo 2. Configurez le déploiement Vercel
echo 3. Testez l'application déployée
echo.

:: Ouvrir le repository dans le navigateur
set /p OPEN_BROWSER="Ouvrir le repository dans le navigateur ? (o/N): "
if /i "%OPEN_BROWSER%"=="o" (
    start https://github.com/%GITHUB_USERNAME%/%REPO_NAME%
)

echo.
echo [INFO] Configuration GitHub Desktop...
echo Pour synchroniser avec GitHub Desktop:
echo 1. Ouvrez GitHub Desktop
echo 2. File → Add Local Repository
echo 3. Sélectionnez ce dossier: %CD%
echo 4. La synchronisation sera automatique
echo.

pause