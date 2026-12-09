import { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';
import { useBottomPadding } from '../../hooks/useBottomPadding';
import PlaylistHeader from '../../components/PlaylistHeader';
import { usePlayerStore } from '../../store/playerStore';
import type { Song } from '../../store/playerStore';
import { openSongMenu, openAlbumMenu } from '../../store/menuStore';
import { LONG_PRESS_MS } from '../../constants/layout';

export default function AlbumScreen() {
  const { id } = useLocalSearchParams();
  const { playSong, playQueue } = useMusicPlayer();
  const queryClient = useQueryClient();
  const paddingBottom = useBottomPadding();
  const currentId = usePlayerStore((s) => s.currentSong?.id);

  const { data: album, isLoading } = useQuery({
    queryKey: ['album', id],
    queryFn: () => apiFetch(`/api/albums/${id}`),
  });

  const { data: savedAlbums = [] } = useQuery({
    queryKey: ['saved_albums'],
    queryFn: () => apiFetch('/api/library/albums'),
  });

  const isSaved = savedAlbums.some((a: any) => a.id === id);

  // Les pistes d'album n'ont pas toujours de pochette : on utilise celle de l'album
  const tracks: Song[] = useMemo(
    () =>
      (album?.tracks ?? []).map((t: any) => ({
        ...t,
        thumbnail: album.thumbnail,
        artist: t.artist || album.artist,
      })),
    [album]
  );

  const toggleSaveAlbum = async () => {
    if (!album) return;
    try {
      await apiFetch('/api/library/albums', {
        method: 'POST',
        body: JSON.stringify({
          id: album.id,
          title: album.title,
          artist: album.artist,
          thumbnail: album.thumbnail,
        })
      });
      queryClient.invalidateQueries({ queryKey: ['saved_albums'] });
    } catch (e) {
      console.error("Erreur lors de la sauvegarde", e);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#030303', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1db954" />
      </View>
    );
  }

  if (!album) {
    return (
      <View style={{ flex: 1, backgroundColor: '#030303', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#fff' }}>Album introuvable</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#030303' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom }}>
        <PlaylistHeader
          title={album.title}
          subtitle={`${album.artist} • ${album.year || ''} • ${tracks.length} titres`}
          imageUrl={album.thumbnail}
          isSaved={isSaved}
          onSave={toggleSaveAlbum}
          onPlay={() => playQueue(tracks, 0)}
          onDownload={() => {}}
          onMenu={() => openAlbumMenu({ id: album.id, title: album.title, artist: album.artist, thumbnail: album.thumbnail })}
        />

        <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
          {tracks.map((track, index) => {
            const active = track.id === currentId;
            return (
              <TouchableOpacity
                key={`${track.id}-${index}`}
                onPress={() => playSong(track, tracks)}
                onLongPress={() => openSongMenu(track)}
                delayLongPress={LONG_PRESS_MS}
                style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}
              >
                <Text style={{ color: active ? '#1ed760' : '#aaa', fontSize: 14, width: 30 }}>{index + 1}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: active ? '#1ed760' : '#fff', fontSize: 16, fontWeight: 'bold' }} numberOfLines={1}>{track.title}</Text>
                  <Text style={{ color: '#aaa', fontSize: 12 }} numberOfLines={1}>{track.artist}</Text>
                </View>
                <Text style={{ color: '#aaa', fontSize: 14, marginRight: 8 }}>
                  {Math.floor((track.duration ?? 0) / 60)}:{((track.duration ?? 0) % 60).toString().padStart(2, '0')}
                </Text>
                <TouchableOpacity onPress={() => openSongMenu(track)} hitSlop={10}>
                  <Ionicons name="ellipsis-vertical" size={20} color="#aaa" />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
