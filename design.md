# App Launcher Mind Map - Diseño de Interfaz

## Concepto General

Aplicación móvil que permite al usuario organizar y lanzar aplicaciones de múltiples cuentas desde un mapa mental interactivo, con automatización de acciones (abrir apps, enviar mensajes, cambiar cuentas) e integración con Miro.

---

## Lista de Pantallas

| Pantalla | Descripción |
|----------|-------------|
| `MindMapScreen` | Pantalla principal con el mapa mental interactivo (canvas con nodos/botones) |
| `AccountsScreen` | Gestor de cuentas múltiples y perfiles de apps |
| `AutomationScreen` | Editor de automatizaciones y acciones |
| `MiroSyncScreen` | Integración y sincronización con Miro |
| `NodeDetailScreen` | Detalle/edición de un nodo del mapa mental |
| `AddNodeScreen` | Modal para agregar nuevo botón/nodo al mapa |
| `SettingsScreen` | Configuración general de la app |

---

## Contenido y Funcionalidad por Pantalla

### MindMapScreen (Principal)
- Canvas interactivo con zoom y pan (gestos de pellizco y arrastre)
- Nodos circulares/rectangulares con ícono de app y nombre de cuenta
- Líneas de conexión entre nodos relacionados
- Botón flotante (+) para agregar nuevo nodo
- Botón de sincronización con Miro
- Menú contextual al mantener presionado un nodo (editar, eliminar, ejecutar)
- Indicador de estado de automatización activa

### AccountsScreen
- Lista de cuentas agrupadas por aplicación (WhatsApp, Telegram, Gmail, etc.)
- Cada cuenta muestra: ícono de app, nombre de cuenta, número/email, estado
- Botón para agregar nueva cuenta
- Swipe para eliminar cuenta
- Indicador de cuenta activa

### AutomationScreen
- Lista de automatizaciones creadas
- Cada automatización: nombre, trigger (botón del mapa), acciones en secuencia
- Editor visual de acciones: abrir app → seleccionar cuenta → ejecutar acción
- Toggle para activar/desactivar automatización
- Historial de ejecuciones recientes

### MiroSyncScreen
- Conexión con cuenta de Miro (OAuth)
- Selector de tablero a sincronizar
- Vista previa del tablero de Miro
- Botón de importar nodos desde Miro
- Botón de exportar mapa mental a Miro
- Estado de última sincronización

### NodeDetailScreen
- Edición de nombre del nodo
- Selector de ícono (galería o desde apps instaladas)
- Selector de color del nodo
- Asignación de cuenta (de AccountsScreen)
- Asignación de automatización
- Posición en el mapa (X, Y)
- Conexiones con otros nodos

### AddNodeScreen (Modal Bottom Sheet)
- Campo de nombre
- Selector de tipo: App, Grupo, Nota, Enlace
- Selector de aplicación instalada
- Selector de cuenta asociada
- Selector de color e ícono
- Botón "Agregar al mapa"

### SettingsScreen
- Tema (claro/oscuro/sistema)
- Idioma
- Tamaño del canvas
- Exportar/importar configuración
- Información de la app
- Desconectar Miro

---

## Flujos de Usuario Principales

### Flujo 1: Agregar botón al mapa
1. Usuario toca (+) en MindMapScreen
2. Se abre AddNodeScreen (bottom sheet)
3. Selecciona app (ej: WhatsApp Business)
4. Selecciona cuenta (ej: Cuenta 3)
5. Asigna nombre y color
6. Toca "Agregar" → nodo aparece en el mapa
7. Arrastra el nodo a la posición deseada

### Flujo 2: Ejecutar automatización
1. Usuario toca un nodo en el mapa mental
2. La app lanza la aplicación seleccionada en la cuenta configurada
3. Si hay automatización: ejecuta acciones en secuencia
4. Notificación de confirmación al completar

### Flujo 3: Sincronizar con Miro
1. Usuario va a MiroSyncScreen
2. Conecta su cuenta de Miro (OAuth)
3. Selecciona tablero existente
4. Importa nodos/elementos del tablero
5. Los nodos de Miro aparecen en el mapa mental
6. Puede editar y asignar acciones a cada nodo importado

### Flujo 4: Crear automatización
1. Usuario va a AutomationScreen
2. Toca (+) para nueva automatización
3. Selecciona trigger (nodo del mapa)
4. Agrega acciones: "Abrir WhatsApp" → "Seleccionar cuenta 2" → "Abrir chat con X"
5. Guarda y activa la automatización

---

## Paleta de Colores

| Token | Valor (Light) | Valor (Dark) | Uso |
|-------|--------------|--------------|-----|
| `primary` | `#4F46E5` | `#6366F1` | Botones principales, nodos activos |
| `background` | `#F8FAFC` | `#0F172A` | Fondo de pantallas |
| `surface` | `#FFFFFF` | `#1E293B` | Tarjetas, modales |
| `foreground` | `#1E293B` | `#F1F5F9` | Texto principal |
| `muted` | `#64748B` | `#94A3B8` | Texto secundario |
| `accent` | `#7C3AED` | `#8B5CF6` | Nodos especiales, Miro |
| `success` | `#10B981` | `#34D399` | Estado activo, éxito |
| `warning` | `#F59E0B` | `#FBBF24` | Alertas |
| `error` | `#EF4444` | `#F87171` | Errores |
| `border` | `#E2E8F0` | `#334155` | Bordes |

---

## Arquitectura Técnica

- **Framework**: React Native + Expo SDK 54
- **Navegación**: Expo Router (tabs + modales)
- **Gestos**: react-native-gesture-handler (pan, pinch para el canvas)
- **Animaciones**: react-native-reanimated 4.x
- **Canvas**: react-native-svg para dibujar nodos y conexiones
- **Almacenamiento**: AsyncStorage para datos locales
- **Miro API**: REST API v2 con OAuth 2.0
- **Lanzador de apps**: Expo Linking (deep links) + Intent Android
- **Estado**: React Context + useReducer
