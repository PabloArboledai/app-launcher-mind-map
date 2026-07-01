## Especificaciones de Diseño de Interfaz (UI) y Experiencia de Usuario (UX): App Launcher Mind Map

### 1. Principios de Diseño

La aplicación "App Launcher Mind Map" se adhiere a los principios de diseño de **Apple Human Interface Guidelines (HIG)**, buscando una estética limpia, funcional y una experiencia de usuario intuitiva que se sienta nativa en iOS, pero adaptable a Android. Se prioriza la **operación con una sola mano** y la **orientación vertical (portrait)** para la mayoría de las interacciones.

### 2. Paleta de Colores

La paleta de colores está diseñada para ser moderna, legible y adaptable a temas claros y oscuros. Se utilizan colores vibrantes para elementos interactivos y una base neutra para el fondo y el texto.

| Categoría     | Nombre     | Hex (Claro) | Hex (Oscuro) | Descripción                                     |
| :------------ | :--------- | :---------- | :----------- | :---------------------------------------------- |
| **Primario**  | `primary`  | `#0a7ea4`   | `#0a7ea4`    | Color principal de la marca, para acciones clave. |
| **Fondo**     | `background` | `#ffffff`   | `#151718`    | Fondo general de la aplicación.                 |
| **Superficie** | `surface`  | `#f5f5f5`   | `#1e2022`    | Fondos de tarjetas, modales, elementos elevados. |
| **Texto**     | `foreground` | `#11181C`   | `#ECEDEE`    | Texto principal.                                |
| **Texto Secundario** | `muted`    | `#687076`   | `#9BA1A6`    | Texto secundario, descripciones, placeholders. |
| **Borde**     | `border`   | `#E5E7EB`   | `#334155`    | Bordes, divisores.                              |
| **Éxito**     | `success`  | `#22C55E`   | `#4ADE80`    | Mensajes de éxito, iconos de confirmación.     |
| **Advertencia** | `warning`  | `#F59E0B`   | `#FBBF24`    | Mensajes de advertencia.                        |
| **Error**     | `error`    | `#EF4444`   | `#F87171`    | Mensajes de error, iconos de alerta.            |

### 3. Tipografía

Se utiliza la fuente **SpaceMono** para elementos de código y una fuente de sistema (San Francisco en iOS, Roboto en Android) para el texto general, asegurando legibilidad y una apariencia nativa.

### 4. Iconografía

Se utilizan **SF Symbols** en iOS y **Material Icons** en Android para mantener la coherencia visual y el rendimiento. Los iconos son minimalistas y reconocibles.

### 5. Estructura de Pantallas y Flujos de Usuario

La aplicación se organiza en una navegación de pestañas (Tab Bar) en la parte inferior, con las siguientes secciones principales:

#### 5.1. Pantalla: Mapa (Home)

*   **Propósito**: Visualizar y interactuar con el mapa mental de aplicaciones y automatizaciones.
*   **Contenido Principal**: Un canvas interactivo basado en SVG que muestra nodos (aplicaciones, grupos, automatizaciones) y conexiones entre ellos. Los nodos pueden tener iconos, etiquetas y colores personalizables.
*   **Funcionalidad**: 
    *   **Gestos**: Arrastrar para mover el canvas, pellizcar para zoom.
    *   **Interacción con Nodos**: Tocar un nodo para ejecutar su acción principal (ej. abrir app). Mantener presionado para abrir un menú contextual (editar, eliminar, conectar).
    *   **Botón de Acción Flotante (FAB)**: Un botón `+` en la esquina inferior derecha para agregar nuevos nodos.
*   **Flujo Clave**: `Usuario toca FAB` → `Modal "Agregar Nodo"` → `Selecciona tipo de nodo y detalles` → `Nodo aparece en el mapa`.

#### 5.2. Pantalla: Cuentas

*   **Propósito**: Gestionar las diferentes cuentas asociadas a las aplicaciones.
*   **Contenido Principal**: Lista de aplicaciones instaladas, y debajo de cada una, las cuentas configuradas (ej. WhatsApp Business - Cuenta 1, WhatsApp Business - Cuenta 2).
*   **Funcionalidad**: 
    *   **Agregar Cuenta**: Botón para añadir una nueva cuenta, seleccionando la aplicación y asignando un nombre/identificador.
    *   **Editar/Eliminar Cuenta**: Opciones para modificar los detalles de una cuenta o eliminarla.
*   **Flujo Clave**: `Usuario va a Cuentas` → `Toca "Agregar Cuenta"` → `Selecciona App y nombre` → `Cuenta añadida`.

#### 5.3. Pantalla: Automatizaciones

*   **Propósito**: Crear, editar y gestionar secuencias de acciones automatizadas.
*   **Contenido Principal**: Lista de automatizaciones creadas, mostrando su nombre y un resumen de las acciones.
*   **Funcionalidad**: 
    *   **Crear Automatización**: Permite definir una secuencia de pasos (ej. abrir app X, esperar Y segundos, enviar mensaje Z).
    *   **Asociar a Nodo**: Una automatización puede ser asociada a un nodo del mapa mental para su ejecución.
*   **Flujo Clave**: `Usuario va a Automatizaciones` → `Toca "Crear Nueva"` → `Define secuencia de acciones` → `Guarda y asocia a un nodo`.

#### 5.4. Pantalla: Ajustes

*   **Propósito**: Configurar preferencias de la aplicación y ver estadísticas.
*   **Contenido Principal**: Opciones para tema (claro/oscuro), idioma, gestión de datos (exportar/importar), y estadísticas de uso (número de nodos, cuentas, automatizaciones).
*   **Funcionalidad**: 
    *   **Sincronización con Miro**: Opción para conectar/desconectar la cuenta de Miro y sincronizar tableros.
    *   **Borrar Datos**: Opción para resetear la aplicación a su estado inicial.
*   **Flujo Clave**: `Usuario va a Ajustes` → `Cambia el tema a "Oscuro"` → `La UI se actualiza inmediatamente`.

### 6. Flujos de Usuario Principales

#### 6.1. Flujo: Agregar un Nodo de Aplicación

1.  El usuario está en la `MindMapScreen`.
2.  Toca el **Botón de Acción Flotante (FAB)** `+`.
3.  Se presenta el `AddNodeScreen` (modal).
4.  El usuario selecciona el tipo de nodo `App`.
5.  Selecciona una aplicación de la lista de apps instaladas (ej. `WhatsApp Business`).
6.  Selecciona una cuenta asociada (ej. `Cuenta Personal`).
7.  Asigna un `Label` al nodo (ej. "WA Personal").
8.  Elige un `Color` y un `Icono` para el nodo.
9.  Toca `Agregar al Mapa`.
10. El nuevo nodo aparece en la `MindMapScreen`, listo para ser arrastrado y conectado.

#### 6.2. Flujo: Ejecutar una Automatización desde un Nodo

1.  El usuario está en la `MindMapScreen`.
2.  Toca un nodo que tiene una `Automatización` asociada (ej. "Rutina Mañana").
3.  La aplicación ejecuta la secuencia de acciones definida en la automatización (ej. `Abrir Gmail (Trabajo)` → `Esperar 5s` → `Abrir Slack (Equipo)`).
4.  Se muestra una notificación o un indicador visual de progreso.
5.  Al finalizar, se muestra un mensaje de éxito.

#### 6.3. Flujo: Sincronizar un Tablero de Miro

1.  El usuario está en la `SettingsScreen`.
2.  Toca la opción `Sincronizar con Miro`.
3.  Se abre el `MiroSyncScreen` (modal).
4.  Si no está conectado, se le pide autenticarse con su cuenta de Miro (OAuth 2.0).
5.  Una vez autenticado, se muestra una lista de sus tableros de Miro.
6.  El usuario selecciona un tablero (ej. "Plan de Proyecto").
7.  Toca `Importar Nodos`.
8.  Los elementos del tablero de Miro se convierten en nodos en la `MindMapScreen`.

### 7. Consideraciones de Accesibilidad

*   **Contraste de Colores**: Asegurar un contraste adecuado entre texto y fondo para cumplir con las WCAG.
*   **Tamaño de Texto Dinámico**: La aplicación debe respetar la configuración de tamaño de texto del sistema operativo.
*   **Navegación por Teclado/TalkBack**: Todos los elementos interactivos deben ser accesibles y navegables mediante lectores de pantalla.

### 8. Rendimiento

*   **Optimizaciones de Renderizado**: Utilizar `shouldComponentUpdate` o `React.memo` para evitar re-renderizados innecesarios en el canvas del mapa mental.
*   **Virtualización de Listas**: Usar `FlatList` para listas largas para optimizar el rendimiento.
*   **Animaciones Nativas**: Preferir `react-native-reanimated` para animaciones fluidas que se ejecutan en el hilo nativo.

### 9. Adaptabilidad

*   **Modo Oscuro**: Soporte completo para el modo oscuro, con la paleta de colores ajustándose automáticamente.
*   **Internacionalización**: Preparada para futuras traducciones de texto.

---
