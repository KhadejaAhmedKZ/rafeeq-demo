/**
 * Root layout: loads fonts, provides the language, and holds the stack.
 */
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { LanguageProvider } from '@/lib/language';
import { SessionProvider } from '@/lib/session';
import { fontFiles } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  // Keep the splash screen up until fonts are ready, so text doesn't jump.
  if (!fontsLoaded && !fontError) return null;

  return (
    <LanguageProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </SessionProvider>
    </LanguageProvider>
  );
}
