import React from 'react';
import { View, Text, TouchableOpacity, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { usePlayerStore } from '../store/playerStore';
import { togglePlay, next } from '../services/audioService';
import { MINI_PLAYER_HEIGHT } from '../constants/layout';

export default function MiniPlayer() {
  const router = useRouter();
  const song = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLoading = usePlayerStore((s) => s.isLoading);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);

  if (!song) return null;

  const ratio = duration > 0 ? Math.min(position / duration, 1) : 0;

  return (
    <Pressable onPress={() => router.push('/player' as any)} style={styles.container}>
      {/* fine barre de progression en haut, comme YouTube Music */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${ratio * 100}%` }]} />
      </View>

      <Image source={{ uri: song.thumbnail ?? undefined }} style={styles.image} contentFit="cover" />

      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>{song.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{song.artist}</Text>
      </View>

      <TouchableOpacity onPress={togglePlay} style={styles.btn} hitSlop={8}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={28} color="#fff" />
        )}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => next()} style={styles.btn} hitSlop={8}>
        <Ionicons name="play-skip-forward" size={24} color="#fff" />
      </TouchableOpacity>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: MINI_PLAYER_HEIGHT,
    backgroundColor: '#212121',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 4,
  },
  progressTrack: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: 'rgba(255,255,255,0.15)' },
  progressFill: { height: 2, backgroundColor: '#fff' },
  image: { width: 44, height: 44, borderRadius: 6, backgroundColor: '#333' },
  texts: { flex: 1, marginLeft: 12, marginRight: 8 },
  title: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  artist: { color: '#aaa', fontSize: 13, marginTop: 2 },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
