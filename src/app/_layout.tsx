import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BottomBar from '../components/BottomBar';
import SongMenu from '../components/SongMenu';
import { initAudio } from '../services/audioService';

const queryClient = new QueryClient();

export default function RootLayout() {
  // Crée l'unique lecteur audio et configure la lecture en arrière-plan
  useEffect(() => { initAudio(); }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <View style={{ flex: 1, backgroundColor: '#030303' }}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#030303' } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="liked" options={{ presentation: 'card' }} />
            <Stack.Screen name="album/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="artist/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="player" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          </Stack>

          {/* Mini-lecteur + barre d'onglets : affichés UNE SEULE FOIS, au-dessus de tous les écrans */}
          <BottomBar />
          {/* Menu contextuel (appui long / ⋮) */}
          <SongMenu />
        </View>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
