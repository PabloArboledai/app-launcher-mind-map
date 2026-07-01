## Arquitectura Técnica Detallada: App Launcher Mind Map

### 1. Visión General

La aplicación "App Launcher Mind Map" es una solución móvil React Native construida con Expo, diseñada para ofrecer una interfaz de usuario intuitiva basada en un mapa mental para la gestión y automatización de aplicaciones y cuentas. Su arquitectura se centra en la modularidad, la reactividad y la capacidad de operar completamente offline, con una integración opcional para servicios externos como Miro.

### 2. Capas de la Arquitectura

La arquitectura se puede dividir en las siguientes capas:

*   **Capa de Presentación (UI)**: Responsable de la interacción con el usuario y la visualización de los datos.
*   **Capa de Lógica de Negocio (Estado y Control)**: Contiene la lógica central de la aplicación, la gestión del estado y la orquestación de las acciones.
*   **Capa de Persistencia de Datos**: Maneja el almacenamiento y recuperación de datos localmente.
*   **Capa de Integración Externa**: Gestiona la comunicación con servicios externos (ej. Miro API) y la interacción con el sistema operativo (lanzamiento de apps).

#### 2.1. Capa de Presentación (UI)

*   **Tecnologías**: React Native, Expo, NativeWind (Tailwind CSS), `react-native-gesture-handler`, `react-native-svg`.
*   **Componentes**: 
    *   **`app/(tabs)/index.tsx` (Mapa Mental)**: El componente central que renderiza el canvas interactivo del mapa mental. Utiliza `react-native-svg` para dibujar nodos y conexiones, y `react-native-gesture-handler` para manejar gestos de arrastre, zoom y toques.
    *   **`ScreenContainer`**: Un componente wrapper para asegurar que el contenido de la pantalla respete las áreas seguras (notch, barra de navegación) y aplique el fondo del tema.
    *   **Componentes UI Atómicos**: Botones, entradas de texto, modales, etc., definidos en `components/ui/` y estilizados con NativeWind.
*   **Estilo**: Se utiliza NativeWind para un enfoque de "utility-first CSS", permitiendo un desarrollo rápido y consistente. Los colores y la tipografía se definen en `theme.config.js` y `constants/theme.ts`.

#### 2.2. Capa de Lógica de Negocio (Estado y Control)

*   **Tecnologías**: React Context API, `useReducer`, TypeScript.
*   **`lib/store.ts`**: Este archivo define el estado global de la aplicación (`AppState`), las acciones (`Action`) y el `reducer` que gestiona las transiciones de estado. También incluye el `StoreProvider` que envuelve la aplicación para hacer el estado accesible globalmente y maneja la carga/persistencia inicial del estado desde `AsyncStorage`.
    *   **`AppState`**: Contiene `nodes` (nodos del mapa mental), `accounts` (cuentas de aplicaciones), `automations` (secuencias de acciones), `miroToken`, `miroBoards`, y el estado del canvas (`canvasOffset`, `canvasScale`).
    *   **`Action`**: Tipos de acciones que pueden modificar el estado (ej. `ADD_NODE`, `UPDATE_ACCOUNT`, `INCREMENT_RUN`).
    *   **`reducer`**: Función pura que toma el estado actual y una acción, y devuelve un nuevo estado.
*   **`lib/launcher.ts`**: Contiene la lógica para interactuar con el sistema operativo para lanzar aplicaciones externas. Utiliza `expo-linking` para Deep Links y `IntentLauncher` (a través de un módulo nativo o un puente) para Android Intents, permitiendo abrir aplicaciones específicas o cambiar entre cuentas.

#### 2.3. Capa de Persistencia de Datos

*   **Tecnologías**: `AsyncStorage` (de `@react-native-async-storage/async-storage`).
*   **`lib/store.ts`**: El `StoreProvider` es responsable de cargar el estado inicial de la aplicación desde `AsyncStorage` al montar y de persistir automáticamente cualquier cambio en el estado de la aplicación de vuelta a `AsyncStorage`. Esto asegura que los datos del usuario (nodos, cuentas, automatizaciones) se mantengan entre sesiones de la aplicación y que la aplicación funcione completamente offline.

#### 2.4. Capa de Integración Externa

*   **Tecnologías**: `expo-linking`, APIs nativas de Android (Intents), Miro API (vía HTTP).
*   **Lanzamiento de Apps**: Implementado en `lib/launcher.ts`. Se encarga de construir los Deep Links o Intents de Android correctos para abrir aplicaciones externas con parámetros específicos (ej. abrir WhatsApp en una cuenta clonada).
*   **Integración con Miro**: La aplicación puede conectarse a la API de Miro para importar tableros. Esto se gestiona a través de llamadas HTTP (probablemente usando `axios` o `fetch`) para autenticación (OAuth 2.0) y recuperación de datos del tablero. El token de Miro se almacena en el estado de la aplicación y se persiste localmente.

### 3. Flujo de Datos

1.  **Inicio de la App**: Al iniciar, `StoreProvider` intenta cargar el estado persistido desde `AsyncStorage`. Si no hay estado guardado, se inicializa con datos de demostración.
2.  **Interacción del Usuario**: Las acciones del usuario (ej. agregar un nodo, mover un nodo, ejecutar una automatización) disparan `dispatch` llamadas al `reducer`.
3.  **Actualización del Estado**: El `reducer` calcula un nuevo estado, que a su vez actualiza la UI.
4.  **Persistencia**: Cada vez que el estado cambia, `StoreProvider` guarda el estado actualizado en `AsyncStorage`.
5.  **Lanzamiento de Apps**: Cuando un nodo de tipo "app" o "automation" es activado, `lib/launcher.ts` es invocado para construir y ejecutar el Deep Link o Android Intent apropiado.
6.  **Sincronización con Miro**: La pantalla `miro-sync.tsx` maneja la autenticación con Miro y la importación de tableros, actualizando el estado de la aplicación con los nuevos nodos.

### 4. Consideraciones de Seguridad

*   **Datos Sensibles**: El token de Miro (si se usa) se almacena localmente. Para una mayor seguridad, se podría considerar `expo-secure-store` para almacenar tokens y credenciales sensibles.
*   **Permisos**: La aplicación solicitará los permisos necesarios para lanzar otras aplicaciones (implícito con Intents) y potencialmente para acceder a la red para la integración con Miro.

### 5. Diagrama de Componentes (Conceptual)

```mermaid
graph TD
    A[Usuario] --> B(Capa de Presentación: UI/UX)
    B --> C(Capa de Lógica de Negocio: Estado y Control)
    C --> D(Capa de Persistencia: AsyncStorage)
    C --> E(Capa de Integración Externa: Launcher, Miro API)
    E --> F[Sistema Operativo: Apps Externas]
    E --> G[Servicio Externo: Miro]

    subgraph App Launcher Mind Map
        B
        C
        D
        E
    end

    subgraph Dispositivo Móvil
        A
        F
    end

    subgraph Nube
        G
    end

    C --|> D: Guardar/Cargar Estado
    C --|> E: Ejecutar Acciones
    E --|> F: Abrir Apps/Intents
    E --|> G: Sincronizar Tableros
```

Este diagrama ilustra cómo las diferentes capas interactúan para proporcionar la funcionalidad principal de la aplicación.
