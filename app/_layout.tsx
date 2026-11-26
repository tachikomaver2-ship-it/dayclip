import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { ProjectProvider } from '@/src/store/ProjectContext';
import { colors } from '@/src/theme/colors';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <ProjectProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: '日迹 DayClip' }} />
        <Stack.Screen name="import" options={{ title: '导入素材' }} />
        <Stack.Screen name="enrich" options={{ title: '素材理解' }} />
        <Stack.Screen name="style" options={{ title: '风格特效' }} />
        <Stack.Screen name="music" options={{ title: 'AI 配乐' }} />
        <Stack.Screen name="preview" options={{ title: '成片预览' }} />
        <Stack.Screen name="paywall" options={{ title: '订阅', presentation: 'modal' }} />
      </Stack>
    </ProjectProvider>
  );
}
