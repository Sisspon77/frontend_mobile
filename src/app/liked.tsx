import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { useBottomPadding } from '../hooks/useBottomPadding';
import PlaylistHeader from '../components/PlaylistHeader';
import { usePlayerStore } from '../store/playerStore';
import type { Song } from '../store/playerStore';
import { openSongMenu } from '../store/menuStore';
import { LONG_PRESS_MS } from '../constants/layout';

const LIKED_COVER = "https://images.unsplash.com/photo-1493225457124-a1a2a5f5646a?q=80&w=800&auto=format&fit=crop";

export default function LikedSongsScreen() {
  const { playSong, playQueue } = useMusicPlayer();
  const paddingBottom = useBottomPadding();
  const currentId = usePlayerStore((s) => s.currentSong?.id);

  const { data: likedSongs, isLoading } = useQuery<Song[]>({
    queryKey: ['liked'],
    queryFn: () => apiFetch('/api/liked'),
  });

  if (isLoading) return <View style={{flex:1, backgroundColor:'#030303', justifyContent:'center'}}><ActivityIndicator color="#1db954" /></View>;

  const songs = likedSongs || [];

  return (
    <View style={{ flex: 1, backgroundColor: '#030303' }}>
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom }}
        ListHeaderComponent={
          <PlaylistHeader
            title="Titres likés"
            subtitle={`Playlist automatique • ${songs.length} titres`}
            imageUrl={LIKED_COVER}
            onPlay={() => playQueue(songs, 0)}
            onDownload={() => {}}
          />
        }
        renderItem={({ item, index }) => {
          const active = item.id === currentId;
          return (
            <TouchableOpacity
              onPress={() => playSong(item, songs)}
              onLongPress={() => openSongMenu(item)}
              delayLongPress={LONG_PRESS_MS}
              style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingHorizontal: 20 }}
            >
              <Text style={{ color: active ? '#1ed760' : '#aaa', width: 25, fontSize: 14 }}>{index + 1}</Text>
              <Image source={{ uri: item.thumbnail ?? undefined }} style={{ width: 50, height: 50, borderRadius: 4 }} contentFit="cover" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: active ? '#1ed760' : '#fff', fontSize: 16, fontWeight: 'bold' }} numberOfLines={1}>{item.title}</Text>
                <Text style={{ color: '#aaa', fontSize: 14 }} numberOfLines={1}>{item.artist}</Text>
              </View>
              <TouchableOpacity onPress={() => openSongMenu(item)} hitSlop={10}>
                <Ionicons name="ellipsis-vertical" size={20} color="#aaa" />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}
