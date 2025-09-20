@echo off
title BatiDevis Pro - Synchronisation Automatique
color 0A

echo.
echo ========================================
echo   BatiDevis Pro - Auto Sync
echo ========================================
echo.

:: Vérifier si nous sommes dans le bon répertoire
if not exist "package.json" (
    echo ERREUR: Ce script doit être exécuté depuis le dossier du projet BatiDevis Pro
    echo Répertoire actuel: %CD%
    echo.
    pause
    exit /b 1
)

:: Afficher le statut actuel
echo [INFO] Vérification du statut Git...
git status --porcelain > temp_status.txt
set /p changes=<temp_status.txt
del temp_status.txt

if "%changes%"=="" (
    echo [OK] Aucun changement détecté
    echo.
    goto :sync_check
) else (
    echo [INFO] Changements détectés, préparation du commit...
    echo.
)

:: Ajouter tous les fichiers modifiés
echo [INFO] Ajout des fichiers modifiés...
git add .

:: Créer un commit avec timestamp
for /f "tokens=1-3 delims=/ " %%a in ('date /t') do set mydate=%%c-%%b-%%a
for /f "tokens=1-2 delims=: " %%a in ('time /t') do set mytime=%%a:%%b
set datetime=%mydate% %mytime%

echo [INFO] Création du commit...
git commit -m "🔄 Sauvegarde automatique - %datetime%"

if %errorlevel% neq 0 (
    echo [ERREUR] Échec du commit
    pause
    exit /b 1
)

:: Push vers GitHub
echo [INFO] Synchronisation avec GitHub...
git push origin main

if %errorlevel% neq 0 (
    echo [ERREUR] Échec de la synchronisation avec GitHub
    echo Vérifiez votre connexion internet et vos identifiants
    pause
    exit /b 1
)

echo [OK] Commit et push réussis !
echo.

:sync_check
:: Vérifier les mises à jour distantes
echo [INFO] Vérification des mises à jour distantes...
git fetch origin

:: Vérifier s'il y a des commits à récupérer
git log HEAD..origin/main --oneline > temp_updates.txt
for /f %%i in ("temp_updates.txt") do set size=%%~zi
del temp_updates.txt

if %size% gtr 0 (
    echo [INFO] Mises à jour disponibles, récupération...
    git pull origin main
    if %errorlevel% neq 0 (
        echo [ATTENTION] Conflits détectés lors du pull
        echo Résolvez manuellement les conflits dans GitHub Desktop
        pause
        exit /b 1
    )
    echo [OK] Mises à jour récupérées !
) else (
    echo [OK] Projet à jour
)

echo.
echo ========================================
echo   Synchronisation terminée avec succès !
echo ========================================
echo.
echo Prochaine synchronisation automatique dans 1 heure
echo Ou exécutez ce script manuellement quand vous voulez
echo.

:: Optionnel : pause pour voir les résultats
if "%1"=="--pause" pause

exit /b 0