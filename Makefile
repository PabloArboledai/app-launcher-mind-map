# Makefile para App Launcher Mind Map

.PHONY: install setup dev android ios build clean

# Variables
NODE_VERSION = 18

# Instala las dependencias del proyecto
install:
	pnpm install

# Configura el entorno de desarrollo (ejecuta setup.sh)
setup:
	@echo "Ejecutando script de configuración del entorno..."
	@bash ./setup.sh

# Inicia el servidor de desarrollo de Expo
dev:
	pnpm dev

# Inicia la aplicación en un emulador/dispositivo Android
android:
	pnpm android

# Inicia la aplicación en un simulador/dispositivo iOS
ios:
	pnpm ios

# Compila el APK de Android (requiere EAS CLI configurado)
build-android-apk:
	@echo "Iniciando compilación de APK de Android..."
	eas build --platform android --profile production

# Compila el IPA de iOS (requiere EAS CLI configurado)
build-ios-ipa:
	@echo "Iniciando compilación de IPA de iOS..."
	eas build --platform ios --profile production

# Limpia las cachés y los módulos de node
clean:
	@echo "Limpiando cachés y módulos de node..."
	rm -rf node_modules
	rm -rf .expo
	rm -rf .cache
	rm -rf dist
	pnpm cache clean --force
	@echo "Limpieza completada."

# Muestra ayuda
help:
	@echo "Uso: make [comando]"
	@echo ""
	@echo "Comandos disponibles:"
	@echo "  install          Instala las dependencias del proyecto"
	@echo "  setup            Configura el entorno de desarrollo (ejecuta setup.sh)"
	@echo "  dev              Inicia el servidor de desarrollo de Expo"
	@echo "  android          Inicia la aplicación en un emulador/dispositivo Android"
	@echo "  ios              Inicia la aplicación en un simulador/dispositivo iOS"
	@echo "  build-android-apk Compila el APK de Android (requiere EAS CLI configurado)"
	@echo "  build-ios-ipa    Compila el IPA de iOS (requiere EAS CLI configurado)"
	@echo "  clean            Limpia las cachés y los módulos de node"
	@echo "  help             Muestra esta ayuda"
