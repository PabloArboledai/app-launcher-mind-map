# App Launcher Mind Map

## Visión del Proyecto

La aplicación "App Launcher Mind Map" es una herramienta móvil diseñada para automatizar la apertura y gestión de aplicaciones en entornos de múltiples cuentas, similar a la funcionalidad ofrecida por aplicaciones como "Multiple Accounts" o "Parallel Space". Su propósito principal es proporcionar una interfaz visual e intuitiva, inspirada en un mapa mental, donde el usuario pueda organizar sus aplicaciones y cuentas, y ejecutar acciones específicas (como abrir una aplicación en una cuenta particular o iniciar una automatización) con un solo toque.

El objetivo es simplificar la interacción con múltiples perfiles de aplicaciones, permitiendo una gestión eficiente y una automatización personalizada para tareas repetitivas. La aplicación busca ser una solución robusta y fácil de usar para usuarios que necesitan alternar frecuentemente entre diferentes instancias de una misma aplicación (por ejemplo, varias cuentas de WhatsApp, Gmail, Telegram, etc.).

## Arquitectura General

La aplicación está construida utilizando **React Native** con **Expo**, lo que permite un desarrollo multiplataforma (Android e iOS) desde una única base de código. La persistencia de datos se maneja localmente utilizando **AsyncStorage**, eliminando la dependencia de un servidor backend para la funcionalidad principal y garantizando un funcionamiento offline.

### Componentes Clave:

1.  **Interfaz de Usuario (UI)**: Desarrollada con React Native y estilizada con **NativeWind (Tailwind CSS)** para una experiencia de usuario consistente y personalizable. Incluye un canvas interactivo basado en SVG para el mapa mental.
2.  **Gestión de Estado**: Utiliza el Context API de React y `useReducer` para la gestión de estado local, con persistencia a través de `AsyncStorage` para nodos, cuentas y automatizaciones.
3.  **Lanzador de Aplicaciones**: Implementa la lógica para abrir aplicaciones externas y cambiar entre cuentas utilizando **Deep Links** e **Android Intents**.
4.  **Automatización**: Permite definir secuencias de acciones (abrir apps, enviar mensajes, cambiar cuentas) que pueden ser ejecutadas desde nodos específicos en el mapa mental.
5.  **Integración con Miro (Opcional)**: Funcionalidad para sincronizar tableros de Miro y convertirlos en nodos del mapa mental, facilitando la importación de configuraciones existentes.

## Guía de Desarrollo

### Requisitos Previos

Para configurar el entorno de desarrollo, necesitarás:

*   **Node.js** (versión 18 o superior)
*   **pnpm** (administrador de paquetes)
*   **Expo CLI**
*   **Git**
*   **JDK** (Java Development Kit, versión 17 o superior para Android)
*   **Android SDK** (para compilación nativa de Android)

### Configuración del Entorno

1.  **Clonar el Repositorio:**
    ```bash
    git clone https://github.com/PabloArboledai/app-launcher-mind-map.git
    cd app-launcher-mind-map
    ```

2.  **Instalar Dependencias:**
    ```bash
    pnpm install
    ```

3.  **Iniciar el Servidor de Desarrollo:**
    ```bash
    pnpm dev
    ```
    Esto iniciará el Metro Bundler de Expo y el servidor de desarrollo. Podrás escanear el código QR con la aplicación Expo Go en tu dispositivo móvil para ver la aplicación en tiempo real.

4.  **Ejecutar en Android/iOS (Simulador/Dispositivo):**
    ```bash
    pnpm android
    pnpm ios
    ```

### Estructura del Proyecto

```
app/
  _layout.tsx        ← Layout raíz con proveedores (ThemeProvider, StoreProvider)
  (tabs)/
    _layout.tsx      ← Configuración de la barra de pestañas
    index.tsx        ← Pantalla principal del mapa mental
    accounts.tsx     ← Pantalla de gestión de cuentas
    automations.tsx  ← Pantalla de gestión de automatizaciones
    settings.tsx     ← Pantalla de configuración
  add-node.tsx       ← Modal para agregar/editar nodos
  node-detail.tsx    ← Pantalla de detalle de nodo
  add-account.tsx    ← Modal para agregar/editar cuentas
  add-automation.tsx ← Modal para crear/editar automatizaciones
  miro-sync.tsx      ← Pantalla de sincronización con Miro
components/
  screen-container.tsx ← Wrapper para SafeArea en pantallas
  ui/                ← Componentes de UI reutilizables (botones, iconos, etc.)
constants/
  theme.ts           ← Definiciones de colores y temas
hooks/
  use-colors.ts      ← Hook para acceder a la paleta de colores del tema
  use-color-scheme.ts ← Hook para detectar el esquema de color del sistema
lib/
  store.ts           ← Contexto y reducer para la gestión de estado global (nodos, cuentas, automatizaciones)
  launcher.ts        ← Funciones para lanzar aplicaciones y manejar intents
  theme-provider.tsx ← Proveedor de tema para light/dark mode
  utils.ts           ← Utilidades varias (cn para clases de Tailwind)
assets/images/       ← Íconos y splash screen de la aplicación
assets/fonts/        ← Fuentes personalizadas (ej. SpaceMono)
tailwind.config.js   ← Configuración de Tailwind CSS
theme.config.js      ← Definición de la paleta de colores para Tailwind y runtime
app.config.ts        ← Configuración de Expo (nombre de la app, íconos, permisos)
```

### Estilo con NativeWind (Tailwind CSS)

La aplicación utiliza NativeWind para integrar Tailwind CSS en React Native. Puedes usar las clases de Tailwind directamente en el prop `className` de tus componentes. Los colores del tema se definen en `theme.config.js` y se acceden mediante tokens como `bg-background`, `text-foreground`, `bg-primary`, etc. El modo oscuro se maneja automáticamente sin necesidad de prefijos `dark:`.

### Gestión de Estado

El estado global de la aplicación (nodos del mapa mental, cuentas, automatizaciones) se gestiona a través de un `StoreProvider` basado en el Context API de React y `useReducer`. Los datos se persisten automáticamente en `AsyncStorage` para que estén disponibles incluso sin conexión a internet.

### Lanzamiento de Aplicaciones y Automatización

La lógica para interactuar con otras aplicaciones se encuentra en `lib/launcher.ts`. Esta biblioteca utiliza `Linking` de React Native para Deep Links y la API de Android Intents para lanzar aplicaciones con parámetros específicos, lo que permite la funcionalidad de cambio de cuentas y ejecución de acciones.

### Compilación y Despliegue

Para compilar el APK final, se utiliza el servicio de compilación de Expo (EAS Build). Los pasos detallados se encuentran en `DEPLOYMENT.md`.

## Contribución

Consulta `CONTRIBUTING.md` para obtener información sobre cómo contribuir a este proyecto.

## Licencia

Este proyecto está bajo la licencia MIT. Consulta el archivo `LICENSE` para más detalles.
