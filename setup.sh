#!/bin/bash

# Script de Configuración del Entorno de Desarrollo para App Launcher Mind Map
# Este script automatiza la instalación de todas las dependencias necesarias
# para desarrollar y compilar la aplicación.

# --- Requisitos Previos ---
# Se asume que el sistema operativo es Ubuntu/Debian o similar.
# Se requiere acceso a internet.

echo "Iniciando configuración del entorno de desarrollo para App Launcher Mind Map..."

# 1. Instalar Node.js (versión 18 o superior) y npm
#    Usamos nvm (Node Version Manager) para una gestión flexible de versiones.
if ! command -v nvm &> /dev/null
then
    echo "nvm no encontrado. Instalando nvm..."
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.1/install.sh | bash
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"  # This loads nvm
    [ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"  # This loads nvm bash_completion
    echo "nvm instalado."
fi

# Instalar Node.js 18 (o usar si ya está instalado)
nvm install 18
nvm use 18
nvm alias default 18
echo "Node.js 18 configurado."

# 2. Instalar pnpm (administrador de paquetes)
if ! command -v pnpm &> /dev/null
then
    echo "pnpm no encontrado. Instalando pnpm..."
    npm install -g pnpm
    echo "pnpm instalado."
fi

# 3. Instalar Expo CLI y EAS CLI
if ! command -v expo &> /dev/null
then
    echo "Expo CLI no encontrado. Instalando expo-cli..."
    pnpm install -g expo-cli
    echo "Expo CLI instalado."
fi

if ! command -v eas &> /dev/null
then
    echo "EAS CLI no encontrado. Instalando eas-cli..."
    pnpm install -g eas-cli
    echo "EAS CLI instalado."
fi

# 4. Instalar Git
if ! command -v git &> /dev/null
then
    echo "Git no encontrado. Instalando git..."
    sudo apt update
    sudo apt install -y git
    echo "Git instalado."
fi

# 5. Instalar JDK (Java Development Kit) para Android
#    Se recomienda OpenJDK 17.
if ! command -v java &> /dev/null || ! java -version 2>&1 | grep -q "openjdk version \"17."
then
    echo "OpenJDK 17 no encontrado. Instalando OpenJDK 17..."
    sudo apt update
    sudo apt install -y openjdk-17-jdk
    echo "OpenJDK 17 instalado."
fi

# 6. Configurar Android SDK (para compilación nativa y emuladores)
#    Se asume que el SDK se instalará en /opt/android-sdk
ANDROID_HOME="/opt/android-sdk"
if [ ! -d "$ANDROID_HOME" ]
then
    echo "Android SDK no encontrado. Instalando Android SDK..."
    sudo mkdir -p $ANDROID_HOME
    sudo chown -R $(whoami):$(whoami) $ANDROID_HOME

    # Descargar Command Line Tools
    cd /tmp
    wget -q https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip
    unzip -q commandlinetools-linux-9477386_latest.zip
    mkdir -p $ANDROID_HOME/cmdline-tools
    mv cmdline-tools $ANDROID_HOME/cmdline-tools/latest
    rm commandlinetools-linux-9477386_latest.zip

    # Aceptar licencias y descargar plataformas/build-tools
    yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses
    $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"

    echo "Android SDK instalado y configurado."
fi

# 7. Configurar variables de entorno para Android
#    Asegúrate de que estas líneas se añadan a tu .bashrc o .zshrc
if ! grep -q "ANDROID_HOME" ~/.bashrc; then
    echo "export ANDROID_HOME=\"$ANDROID_HOME\"" >> ~/.bashrc
    echo "export PATH=\"$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools\"" >> ~/.bashrc
    echo "export JAVA_HOME=\"$(dirname $(dirname $(readlink -f $(which java)))\" >> ~/.bashrc
    echo "Variables de entorno de Android añadidas a ~/.bashrc. Por favor, ejecuta 'source ~/.bashrc' o reinicia tu terminal."
fi

# 8. Instalar dependencias del proyecto
echo "Instalando dependencias del proyecto con pnpm..."
pnpm install

echo "Configuración del entorno completada. ¡Ya puedes empezar a desarrollar!"
echo "Para iniciar la aplicación, ejecuta: pnpm dev"
