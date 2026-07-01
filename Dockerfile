FROM node:18-slim

WORKDIR /app

# Instalar pnpm
RUN npm install -g pnpm

# Instalar Expo CLI y EAS CLI
RUN pnpm install -g expo-cli eas-cli

# Instalar dependencias del proyecto
COPY package.json pnpm-lock.yaml ./ 
RUN pnpm install --frozen-lockfile

# Copiar el resto del código de la aplicación
COPY . .

# Configurar variables de entorno para Android SDK (si se necesita compilación nativa dentro del contenedor)
# Esto es opcional si solo se usa Expo Go para desarrollo o EAS Build para compilación final
ENV ANDROID_HOME /opt/android-sdk
ENV PATH $PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

# Instalar Android SDK Command Line Tools y plataformas necesarias
# RUN apt-get update && apt-get install -y wget unzip openjdk-17-jdk && \
#     mkdir -p $ANDROID_HOME/cmdline-tools && \
#     cd /tmp && \
#     wget -q https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip && \
#     unzip -q commandlinetools-linux-9477386_latest.zip && \
#     mv cmdline-tools $ANDROID_HOME/cmdline-tools/latest && \
#     rm commandlinetools-linux-9477386_latest.zip && \
#     yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses && \
#     $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0" && \
#     apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Exponer puertos
EXPOSE 8081
EXPOSE 19000
EXPOSE 19001

CMD ["pnpm", "dev"]
