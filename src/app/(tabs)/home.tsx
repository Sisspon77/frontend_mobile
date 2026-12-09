import { View, Text, FlatList, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { apiFetch } from '../../api/client';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';
import { useBottomPadding } from '../../hooks/useBottomPadding';
import SongCard from '../../components/SongCard';
import { openSongMenu } from '../../store/menuStore';
import { styles } from '../../styles/HomeStyles';

export default function HomeScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { playSong } = useMusicPlayer();
  const paddingBottom = useBottomPadding();

  const { data: recommendations, isLoading: isLoadingRecos } = useQuery({
    queryKey: ['home_recos'],
    queryFn: () => apiFetch('/api/recommendations/home?limit=10'),
  });

  const { data: moods, isLoading: isLoadingMoods } = useQuery({
    queryKey: ['moods'],
    queryFn: () => apiFetch('/api/recommendations/moods'),
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#030303' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom }}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Bonjour, {user}</Text>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Fait pour toi</Text>
        {isLoadingRecos ? (
          <ActivityIndicator color="#1db954" size="large" />
        ) : (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={recommendations || []}
            keyExtractor={(item: any) => item.id}
            renderItem={({ item }: { item: any }) => (
              <SongCard song={item} onPress={() => playSong(item, recommendations)} onLongPress={() => openSongMenu(item)} />
            )}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 15 }}
          />
        )}

        <Text style={styles.sectionTitle}>Ambiances & Genres</Text>
        {isLoadingMoods ? (
          <ActivityIndicator color="#1db954" size="large" />
        ) : (
          <View style={styles.gridContainer}>
            {moods && Object.keys(moods).length > 0 ? (
              Object.keys(moods).map((category) => (
                <TouchableOpacity key={category} style={styles.moodCard}>
                  <Text style={styles.moodText}>{category}</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={{ color: '#888', paddingHorizontal: 20 }}>Aucune ambiance trouvée.</Text>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}