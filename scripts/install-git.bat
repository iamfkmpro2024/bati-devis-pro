@echo off
title Installation Git - BatiDevis Pro
color 0C

echo.
echo ========================================
echo   Installation Git pour BatiDevis Pro
echo ========================================
echo.

:: Vérifier si Git est déjà installé
git --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Git est déjà installé !
    git --version
    echo.
    echo Vous pouvez maintenant configurer GitHub Desktop
    pause
    exit /b 0
)

echo [INFO] Git n'est pas installé sur ce système
echo [INFO] Téléchargement et installation automatique...
echo.

:: Créer un dossier temporaire
set TEMP_DIR=%TEMP%\git-install
if not exist "%TEMP_DIR%" mkdir "%TEMP_DIR%"
cd /d "%TEMP_DIR%"

:: Télécharger Git (version 64-bit)
echo [INFO] Téléchargement de Git...
powershell -Command "& {Invoke-WebRequest -Uri 'https://github.com/git-for-windows/git/releases/download/v2.43.0.windows.1/Git-2.43.0-64-bit.exe' -OutFile 'git-installer.exe'}"

if not exist "git-installer.exe" (
    echo [ERREUR] Échec du téléchargement
    echo Téléchargez manuellement depuis: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo [OK] Téléchargement terminé
echo.

:: Installation silencieuse avec paramètres optimaux
echo [INFO] Installation de Git en cours...
echo [INFO] Cette opération peut prendre quelques minutes...

git-installer.exe /VERYSILENT /NORESTART /NOCANCEL /SP- /CLOSEAPPLICATIONS /RESTARTAPPLICATIONS /COMPONENTS="icons,ext\reg\shellhere,assoc,assoc_sh" /TASKS="desktopicon,quicklaunchicon,addcontextmenufiles,addcontextmenufolders,associateshfiles"

:: Attendre la fin de l'installation
:wait_install
timeout /t 5 /nobreak >nul
tasklist /fi "imagename eq git-installer.exe" 2>nul | find /i "git-installer.exe" >nul
if %errorlevel% equ 0 goto wait_install

echo [OK] Installation terminée
echo.

:: Ajouter Git au PATH si nécessaire
set "GIT_PATH=C:\Program Files\Git\bin"
echo %PATH% | find /i "%GIT_PATH%" >nul
if %errorlevel% neq 0 (
    echo [INFO] Ajout de Git au PATH système...
    setx PATH "%PATH%;%GIT_PATH%" /M >nul 2>&1
)

:: Rafraîchir les variables d'environnement
set "PATH=%PATH%;%GIT_PATH%"

:: Vérifier l'installation
echo [INFO] Vérification de l'installation...
"%GIT_PATH%\git.exe" --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] L'installation a échoué
    echo Redémarrez votre PC et réessayez
    pause
    exit /b 1
)

echo [OK] Git installé avec succès !
"%GIT_PATH%\git.exe" --version
echo.

:: Configuration initiale
echo [INFO] Configuration initiale de Git...
set /p USERNAME="Entrez votre nom complet: "
set /p EMAIL="Entrez votre adresse email: "

"%GIT_PATH%\git.exe" config --global user.name "%USERNAME%"
"%GIT_PATH%\git.exe" config --global user.email "%EMAIL%"
"%GIT_PATH%\git.exe" config --global init.defaultBranch main
"%GIT_PATH%\git.exe" config --global core.autocrlf true

echo [OK] Configuration terminée !
echo.

:: Nettoyage
cd /d %TEMP%
rmdir /s /q "%TEMP_DIR%" >nul 2>&1

echo ========================================
echo   Installation Git terminée !
echo ========================================
echo.
echo ✅ Git installé et configuré
echo ✅ Utilisateur: %USERNAME%
echo ✅ Email: %EMAIL%
echo ✅ Branche par défaut: main
echo.
echo Prochaines étapes:
echo 1. Redémarrez votre PC (recommandé)
echo 2. Installez GitHub Desktop
echo 3. Configurez la synchronisation automatique
echo.

pause