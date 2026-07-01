## Guía de Compilación y Despliegue: App Launcher Mind Map

Esta guía detalla los pasos necesarios para compilar y desplegar la aplicación "App Launcher Mind Map" para Android e iOS, utilizando las herramientas de Expo y, específicamente, EAS Build para la generación de binarios (APK/AAB para Android, IPA para iOS).

### 1. Requisitos Previos

Antes de comenzar, asegúrate de tener instalado lo siguiente:

*   **Node.js** (versión 18 o superior)
*   **pnpm** (administrador de paquetes)
*   **Expo CLI**: `pnpm install -g expo-cli`
*   **EAS CLI**: `pnpm install -g eas-cli`
*   **Cuenta de Expo**: Necesitarás una cuenta de Expo para usar EAS Build. Puedes registrarte en [expo.dev](https://expo.dev/).
*   **Credenciales de Google Play/Apple Developer (para producción)**: Si planeas publicar la aplicación en Google Play Store o Apple App Store, necesitarás configurar tus credenciales de desarrollador.

### 2. Configuración del Proyecto Expo

1.  **Iniciar Sesión en Expo:**
    Abre tu terminal en la raíz del proyecto y ejecuta:
    ```bash
    expo login
    ```
    Esto te pedirá tus credenciales de Expo.

2.  **Configurar EAS Build:**
    Si es la primera vez que usas EAS Build en este proyecto, necesitas configurarlo:
    ```bash
    eas build:configure
    ```
    Esto creará un archivo `eas.json` en la raíz de tu proyecto, donde puedes definir diferentes perfiles de compilación (ej. `development`, `preview`, `production`).

### 3. Compilación de Binarios (APK/AAB para Android)

#### 3.1. Compilación de Prueba (Debug APK)

Para generar un APK de depuración que puedes instalar directamente en tu dispositivo Android para pruebas:

```bash
# Para Android
eas build --platform android --profile development --local
```

*   `--platform android`: Especifica que quieres compilar para Android.
*   `--profile development`: Utiliza el perfil de desarrollo definido en `eas.json` (si lo configuraste).
*   `--local`: Compila el APK localmente en tu máquina (requiere Android SDK instalado y configurado).

Si no usas `--local`, la compilación se realizará en la nube de Expo. Una vez completada, EAS CLI te proporcionará un enlace para descargar el APK.

#### 3.2. Compilación para Producción (AAB para Google Play Store)

Para generar un Android App Bundle (AAB) listo para subir a Google Play Store:

```bash
eas build --platform android --profile production
```

*   `--profile production`: Utiliza el perfil de producción. Este perfil generalmente incluye optimizaciones y firma de la aplicación con tu keystore de producción. EAS Build puede gestionar la generación y almacenamiento seguro de tu keystore.

### 4. Compilación de Binarios (IPA para iOS)

Para generar un archivo IPA (iOS App Store Package) listo para subir a Apple App Store:

```bash
eas build --platform ios --profile production
```

*   `--profile production`: Utiliza el perfil de producción. Necesitarás tener configurado tu certificado de distribución de iOS y tu perfil de aprovisionamiento. EAS Build puede ayudarte a gestionar estas credenciales.

### 5. Despliegue en Tiendas de Aplicaciones

#### 5.1. Google Play Store (Android)

1.  **Generar AAB**: Sigue los pasos de la sección 3.2 para obtener tu archivo `.aab`.
2.  **Consola de Google Play**: Inicia sesión en tu [Google Play Console](https://play.google.com/console).
3.  **Crear Nueva Versión**: Sube el archivo `.aab` a una nueva versión en la pista de pruebas o producción.
4.  **Información de la Tienda**: Completa toda la información requerida (descripción, capturas de pantalla, categoría, etc.).
5.  **Revisión y Publicación**: Envía la aplicación para revisión. Una vez aprobada, se publicará en Google Play Store.

#### 5.2. Apple App Store (iOS)

1.  **Generar IPA**: Sigue los pasos de la sección 4 para obtener tu archivo `.ipa`.
2.  **App Store Connect**: Inicia sesión en tu [App Store Connect](https://appstoreconnect.apple.com/).
3.  **Crear Nueva App/Versión**: Crea una nueva aplicación o una nueva versión para una aplicación existente.
4.  **Subir IPA**: Utiliza Xcode o Transporter para subir el archivo `.ipa` a App Store Connect.
5.  **Información de la Tienda**: Completa los metadatos, capturas de pantalla y otra información necesaria.
6.  **Revisión y Publicación**: Envía la aplicación para revisión. Una vez aprobada, se publicará en Apple App Store.

### 6. Actualizaciones Over-the-Air (OTA)

Expo permite realizar actualizaciones OTA para tu código JavaScript, lo que significa que puedes enviar actualizaciones a tus usuarios sin necesidad de que descarguen una nueva versión de la tienda de aplicaciones. Esto es útil para correcciones rápidas de errores o pequeños cambios de características.

Para publicar una actualización OTA:

```bash
eas update
```

Esto subirá tu código JavaScript a los servidores de Expo, y los usuarios recibirán la actualización la próxima vez que abran la aplicación (o cuando se configure para que la busquen).
