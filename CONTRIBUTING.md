## Guía para Contribuidores: App Launcher Mind Map

¡Gracias por tu interés en contribuir al proyecto "App Launcher Mind Map"! Tu ayuda es muy valiosa para mejorar esta aplicación. Esta guía te ayudará a empezar y a entender cómo puedes contribuir de la mejor manera.

### 1. Cómo Contribuir

Hay muchas formas de contribuir al proyecto, no solo escribiendo código:

*   **Reportar Bugs**: Si encuentras un error, por favor, repórtalo. Una buena descripción del bug es el primer paso para solucionarlo.
*   **Sugerir Mejoras**: ¿Tienes una idea para una nueva característica o una mejora en la usabilidad? ¡Nos encantaría escucharla!
*   **Escribir Documentación**: Mejorar la documentación existente o añadir nueva es una gran forma de ayudar.
*   **Escribir Código**: Si te gusta programar, puedes ayudar a implementar nuevas características, corregir bugs o refactorizar código.
*   **Revisar Código**: Ayuda a revisar las Pull Requests de otros contribuidores.

### 2. Reportar Bugs

Cuando reportes un bug, por favor, incluye la siguiente información:

*   **Pasos para Reproducir**: Describe los pasos exactos para reproducir el bug.
*   **Comportamiento Esperado**: Qué esperabas que sucediera.
*   **Comportamiento Actual**: Qué sucedió realmente.
*   **Versión de la Aplicación**: La versión de la aplicación en la que encontraste el bug.
*   **Dispositivo/Sistema Operativo**: Información sobre tu dispositivo (modelo, versión de Android/iOS).
*   **Capturas de Pantalla/Videos**: Si es posible, adjunta capturas de pantalla o un video que muestre el bug.

### 3. Sugerir Mejoras

Si tienes una sugerencia, por favor, describe:

*   **La Idea**: Explica claramente tu propuesta.
*   **Caso de Uso**: Cómo beneficiaría esta mejora a los usuarios.
*   **Ejemplos (Opcional)**: Si tienes ejemplos visuales o de flujo de usuario, inclúyelos.

### 4. Flujo de Trabajo para Contribuir Código

Si deseas contribuir con código, sigue estos pasos:

1.  **Fork el Repositorio**: Haz un fork del repositorio principal a tu cuenta de GitHub.
2.  **Clonar tu Fork**: Clona tu repositorio forkeado a tu máquina local.
    ```bash
    git clone https://github.com/tu-usuario/app-launcher-mind-map.git
    cd app-launcher-mind-map
    ```
3.  **Crear una Rama (Branch)**: Crea una nueva rama para tu característica o corrección de bug.
    ```bash
    git checkout -b feature/nombre-de-tu-feature
    # o
    git checkout -b bugfix/descripcion-del-bug
    ```
4.  **Configurar el Entorno de Desarrollo**: Asegúrate de tener el entorno configurado como se describe en `README.md`.
5.  **Realizar Cambios**: Implementa tus cambios. Asegúrate de seguir las guías de estilo y de que todas las pruebas pasen.
6.  **Pruebas**: Ejecuta las pruebas existentes y, si es necesario, añade nuevas pruebas para tus cambios.
    ```bash
    pnpm test
    ```
7.  **Commit tus Cambios**: Escribe mensajes de commit claros y descriptivos.
    ```bash
    git commit -m "feat: Añadir nueva característica X" # para nuevas características
    # o
    git commit -m "fix: Corregir bug Y en componente Z" # para correcciones de bugs
    ```
8.  **Push a tu Fork**: Sube tus cambios a tu repositorio forkeado.
    ```bash
    git push origin feature/nombre-de-tu-feature
    ```
9.  **Abrir una Pull Request (PR)**: Ve a la página de GitHub de tu fork y abre una Pull Request al repositorio principal. Asegúrate de:
    *   Describir claramente los cambios.
    *   Referenciar cualquier issue relacionado.
    *   Asegurarte de que tu código sigue las convenciones de estilo.
    *   Confirmar que todas las pruebas pasan.

### 5. Guías de Estilo

*   **JavaScript/TypeScript**: Sigue las convenciones de estilo de Prettier y ESLint configuradas en el proyecto. Ejecuta `pnpm format` antes de hacer commit.
*   **Tailwind CSS**: Utiliza las clases de Tailwind de forma consistente y preferiblemente con `cn()` para combinar clases condicionalmente.
*   **Nombres de Archivos**: Utiliza `kebab-case` para nombres de archivos de componentes y módulos.

### 6. Contacto

Si tienes alguna pregunta o necesitas ayuda, no dudes en abrir un issue en GitHub o contactar a los mantenedores del proyecto.
