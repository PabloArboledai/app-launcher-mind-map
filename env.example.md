## Variables de Entorno para App Launcher Mind Map

Este archivo lista las variables de entorno que la aplicación puede utilizar. Para configurar tu entorno de desarrollo o producción, crea un archivo `.env` en la raíz del proyecto y copia el contenido de este archivo, reemplazando los valores de ejemplo con tus propias credenciales y configuraciones.

---

### Configuración de Miro API (Opcional)

Si planeas integrar la aplicación con Miro para sincronizar tableros, necesitarás un token de acceso personal. Puedes obtener uno en tu panel de desarrollador de Miro.

```
MIRO_API_TOKEN="tu_token_de_acceso_a_miro"
```

### Configuración de Expo (Generalmente no se necesita modificar)

Estas variables son para la configuración interna de Expo y el servidor de desarrollo. En la mayoría de los casos, no necesitarás modificarlas.

```
# EXPO_PUBLIC_API_URL="http://localhost:3000" # URL de tu backend si tuvieras uno
```

### Ejemplo de variables para automatización (si se requieren credenciales externas)

Si tus automatizaciones necesitan interactuar con servicios externos que requieren claves API, puedes definirlas aquí.

```
# APP_LAUNCHER_API_KEY="tu_clave_api_para_servicios_externos"
```

### Variables de entorno para el proceso de compilación (EAS Build)

Estas variables se utilizan durante el proceso de compilación con EAS Build para especificar el perfil de compilación.

```
# EAS_BUILD_PROFILE="production" # o "development", "preview"
```

---

**Nota Importante:** Nunca subas tu archivo `.env` con credenciales reales a un repositorio público. Utiliza siempre `.env.example` como plantilla.
