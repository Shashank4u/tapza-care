import '@/i18n';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConfigProvider, useLayoutConfig } from '@/config/ConfigProvider';
import { useLanguageSync } from '@/i18n/useLanguageSync';
import { AppThemeProvider, useTheme } from '@/theme/ThemeProvider';

void SplashScreen.preventAutoHideAsync();

function ThemedStack() {
  const theme = useTheme();
  const { config, source } = useLayoutConfig();
  useLanguageSync();

  // Hide the splash as soon as we have anything to paint (cache, bundle or network).
  useEffect(() => {
    if (config || source) void SplashScreen.hideAsync();
  }, [config, source]);
  // Safety net: never sit on the splash longer than 2.5s, skeletons take over.
  useEffect(() => {
    const t = setTimeout(() => void SplashScreen.hideAsync(), 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="booking-success" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="admin" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}

function ThemeFromConfig() {
  const { config } = useLayoutConfig();
  return (
    <AppThemeProvider config={config?.theme}>
      <ThemedStack />
    </AppThemeProvider>
  );
}

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, refetchOnWindowFocus: false },
        },
      }),
  );
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ConfigProvider>
            <ThemeFromConfig />
          </ConfigProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
