import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '@/lib/theme-provider';
import { StoreProvider } from '@/lib/store';
import '../global.css';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Use React Native's built-in hook here (before ThemeProvider mounts)
  const colorScheme = useSystemColorScheme() ?? 'light';

  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <StoreProvider>
          <NavThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="node-detail" options={{ presentation: 'modal', title: 'Editar Nodo' }} />
              <Stack.Screen name="add-node" options={{ presentation: 'modal', title: 'Agregar Nodo' }} />
              <Stack.Screen name="add-account" options={{ presentation: 'modal', title: 'Agregar Cuenta' }} />
              <Stack.Screen name="add-automation" options={{ presentation: 'modal', title: 'Nueva Automatización' }} />
              <Stack.Screen name="miro-sync" options={{ presentation: 'modal', title: 'Sincronizar con Miro' }} />
              <Stack.Screen name="+not-found" />
            </Stack>
            <StatusBar style="auto" />
          </NavThemeProvider>
        </StoreProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
