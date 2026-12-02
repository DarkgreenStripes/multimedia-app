import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, useColorScheme } from 'react-native';

import { Colors } from '../constants/theme';
import { MediaProvider } from '../context/MediaContext';

function tabIcon(emoji) {
  return function Icon({ color, size }) {
    return <Text style={{ fontSize: size - 4, color, opacity: 0.9 }}>{emoji}</Text>;
  };
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <MediaProvider>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
        }}>
        <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: tabIcon('🏠') }} />
        <Tabs.Screen
          name="imagenes"
          options={{ title: 'Imágenes', tabBarIcon: tabIcon('🖼️') }}
        />
        <Tabs.Screen
          name="procesar"
          options={{ title: 'Procesar', tabBarIcon: tabIcon('🧰') }}
        />
        <Tabs.Screen name="audio" options={{ title: 'Audio', tabBarIcon: tabIcon('🎙️') }} />
        <Tabs.Screen name="video" options={{ title: 'Vídeo', tabBarIcon: tabIcon('🎬') }} />
        <Tabs.Screen
          name="animacion"
          options={{ title: 'Animar', tabBarIcon: tabIcon('✨') }}
        />
      </Tabs>
    </MediaProvider>
  );
}
