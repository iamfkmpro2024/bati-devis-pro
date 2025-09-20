@echo off
title Configuration Automatique - BatiDevis Pro
color 0B

echo.
echo ========================================
echo   Configuration Auto-Sync BatiDevis Pro
echo ========================================
echo.

:: Vérifier les privilèges administrateur
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Ce script nécessite des privilèges administrateur
    echo Clic droit sur le fichier et "Exécuter en tant qu'administrateur"
    pause
    exit /b 1
)

:: Obtenir le répertoire du projet
set PROJECT_DIR=%~dp0..
cd /d "%PROJECT_DIR%"
set PROJECT_PATH=%CD%

echo [INFO] Répertoire du projet: %PROJECT_PATH%
echo.

:: Créer la tâche planifiée pour synchronisation automatique
echo [INFO] Configuration de la synchronisation automatique...

schtasks /create /tn "BatiDevis-AutoSync" /tr "\"%PROJECT_PATH%\scripts\auto-sync.bat\"" /sc hourly /mo 1 /f /rl highest

if %errorlevel% neq 0 (
    echo [ERREUR] Échec de la création de la tâche planifiée
    pause
    exit /b 1
)

echo [OK] Tâche planifiée créée: synchronisation toutes les heures
echo.

:: Créer une tâche pour sauvegarde quotidienne
echo [INFO] Configuration de la sauvegarde quotidienne...

schtasks /create /tn "BatiDevis-DailyBackup" /tr "\"%PROJECT_PATH%\scripts\auto-sync.bat\" --pause" /sc daily /st 18:00 /f /rl highest

if %errorlevel% neq 0 (
    echo [ATTENTION] Échec de la création de la sauvegarde quotidienne
) else (
    echo [OK] Sauvegarde quotidienne configurée à 18h00
)

echo.

:: Créer un raccourci sur le bureau pour synchronisation manuelle
echo [INFO] Création du raccourci bureau...

set DESKTOP=%USERPROFILE%\Desktop
set SHORTCUT=%DESKTOP%\BatiDevis Sync.lnk

powershell -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%SHORTCUT%'); $Shortcut.TargetPath = '%PROJECT_PATH%\scripts\auto-sync.bat'; $Shortcut.Arguments = '--pause'; $Shortcut.WorkingDirectory = '%PROJECT_PATH%'; $Shortcut.IconLocation = 'shell32.dll,13'; $Shortcut.Description = 'Synchronisation manuelle BatiDevis Pro'; $Shortcut.Save()"

if exist "%SHORTCUT%" (
    echo [OK] Raccourci créé sur le bureau: "BatiDevis Sync.lnk"
) else (
    echo [ATTENTION] Échec de la création du raccourci
)

echo.

:: Configuration Git si nécessaire
echo [INFO] Vérification de la configuration Git...

git config user.name >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Configuration Git requise
    set /p USERNAME="Entrez votre nom pour Git: "
    set /p EMAIL="Entrez votre email pour Git: "
    
    git config --global user.name "%USERNAME%"
    git config --global user.email "%EMAIL%"
    
    echo [OK] Configuration Git terminée
) else (
    echo [OK] Git déjà configuré
)

echo.

:: Test de la synchronisation
echo [INFO] Test de la synchronisation...
call "%PROJECT_PATH%\scripts\auto-sync.bat"

echo.
echo ========================================
echo   Configuration terminée !
echo ========================================
echo.
echo ✅ Synchronisation automatique: Toutes les heures
echo ✅ Sauvegarde quotidienne: 18h00
echo ✅ Raccourci bureau: "BatiDevis Sync.lnk"
echo ✅ Configuration Git: OK
echo.
echo Pour gérer les tâches planifiées:
echo - Ouvrez "Planificateur de tâches Windows"
echo - Cherchez "BatiDevis-AutoSync" et "BatiDevis-DailyBackup"
echo.
echo Pour synchroniser manuellement:
echo - Double-cliquez sur "BatiDevis Sync.lnk" sur le bureau
echo - Ou exécutez: scripts\auto-sync.bat
echo.

pause