import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import {
  NotoSerifSC_600SemiBold,
  NotoSerifSC_700Bold,
} from '@expo-google-fonts/noto-serif-sc';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { ProjectProvider } from '@/src/store/ProjectContext';
import { colors, fonts } from '@/src/theme/colors';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    NotoSerifSC_600SemiBold,
    NotoSerifSC_700Bold,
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
    <ProjectProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontFamily: fonts.bodySemi,
            fontSize: 16,
          },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="import" options={{ title: '导入' }} />
        <Stack.Screen name="enrich" options={{ title: '理解' }} />
        <Stack.Screen name="style" options={{ title: '风格' }} />
        <Stack.Screen name="music" options={{ title: '配乐' }} />
        <Stack.Screen name="preview" options={{ title: '成片' }} />
        <Stack.Screen
          name="paywall"
          options={{ title: '订阅', presentation: 'modal' }}
        />
      </Stack>
    </ProjectProvider>
  );
}
