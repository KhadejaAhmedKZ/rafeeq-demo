import React, { useEffect } from 'react';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { colors } from '../theme';
import { initNotifications, notificationsAllowed } from '../lib/notify';
import { reminders } from '../data/reminders';
import { View } from 'react-native';
import { useDirectionStyle } from '../lib/i18n';
import { startDoctorLink } from '../data/doctor-link';

SplashScreen.preventAutoHideAsync();
initNotifications();
startDoctorLink(); // web demo: share messages with the doctor dashboard

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Poppins_600SemiBold, Poppins_700Bold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  // Re-create reminder notifications on start-up, but only if the user already allowed them.
  useEffect(() => {
    notificationsAllowed(false).then((ok) => { if (ok) reminders.rescheduleAll(); });
  }, []);

  const dir = useDirectionStyle();

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={[{ flex: 1 }, dir]}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="soon/[id]" />
        <Stack.Screen name="seizure-diary/index" />
        <Stack.Screen name="seizure-diary/new" />
        <Stack.Screen name="seizure-diary/[id]" />
        <Stack.Screen name="contact-doctor" />
        <Stack.Screen name="reminders/index" />
        <Stack.Screen name="reminders/new" />
        <Stack.Screen name="journal/index" />
        <Stack.Screen name="journal/[date]" />
        <Stack.Screen name="module/[id]" />
        <Stack.Screen name="scenario/[id]" />
        <Stack.Screen name="quiz/[id]" />
        <Stack.Screen name="lesson/[id]" />
        <Stack.Screen name="activity/[id]" />
        <Stack.Screen name="first-aid" />
        <Stack.Screen name="date-range" />
      </Stack>
      </View>
    </SafeAreaProvider>
  );
}
