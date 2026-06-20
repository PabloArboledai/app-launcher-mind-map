# App Launcher Mind Map - TODO

## Configuración y Diseño
- [x] Inicializar proyecto Expo
- [x] Crear design.md con arquitectura
- [x] Configurar tema de colores (primary: indigo)
- [x] Generar logo e ícono de la app con IA
- [x] Actualizar app.config.ts con nombre y branding

## Pantallas Principales
- [x] MindMapScreen: canvas interactivo con nodos y conexiones
- [x] AccountsScreen: gestor de cuentas múltiples
- [x] AutomationScreen: editor de automatizaciones
- [x] MiroSyncScreen: integración con Miro
- [x] NodeDetailScreen: edición de nodo
- [x] AddNodeScreen: modal para agregar nodo
- [x] SettingsScreen: configuración general

## Funcionalidades Core
- [x] Canvas con zoom y pan (gestos táctiles)
- [x] Crear, editar y eliminar nodos en el mapa
- [x] Líneas de conexión entre nodos (SVG)
- [x] Menú contextual en nodo (mantener presionado)
- [x] Persistencia de datos con AsyncStorage

## Gestor de Cuentas
- [x] Agregar cuenta con nombre, app y datos
- [x] Listar cuentas agrupadas por app
- [x] Eliminar cuenta
- [x] Asignar cuenta a nodo del mapa

## Automatización
- [x] Lanzar app via deep link / Intent Android
- [x] Crear secuencia de acciones por nodo
- [x] Historial de ejecuciones (contador)
- [x] Toggle activar/desactivar automatización
- [x] Acciones: open_app, open_url, delay, switch_account

## Integración Miro
- [x] Autenticación con token personal de Miro
- [x] Listar tableros del usuario
- [x] Importar nodos/elementos desde tablero Miro

## Navegación
- [x] Tab bar con 4 tabs (Mapa, Cuentas, Autos, Ajustes)
- [x] Modal de agregar nodo
- [x] Pantalla de detalle de nodo
- [x] Pantalla de sincronización Miro

## Branding y Pulido
- [x] Logo personalizado generado con IA
- [x] Feedback háptico en acciones
- [x] Modo oscuro/claro automático
- [x] Splash screen personalizado

## Compilación y Entrega
- [ ] Crear checkpoint final
- [ ] Compilar APK para descarga
- [ ] Instrucciones de instalación
