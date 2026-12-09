import React, { useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, ActivityIndicator, StyleSheet, useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/playerStore';
import { openSongMenu } from '../store/menuStore';
import { togglePlay, next, previous, seekTo, toggleShuffle, cycleRepeat } from '../services/audioService';
import { useLibrary } from '../hooks/useLibrary';
import SeekBar from '../components/SeekBar';
import { headerImageUrl } from '../utils/image';

const GREEN = '#1ed760';
const BG = '#0a0a0a';

const fmt = (sec: number) => {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
};

/** Lecteur plein écran (même organisation que YouTube Music). */
export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const lib = useLibrary();

  const song = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLoading = usePlayerStore((s) => s.isLoading);
  const error = usePlayerStore((s) => s.error);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const upNext = usePlayerStore((s) => s.queue[s.index + 1]);

  useEffect(() => {
    if (!song) router.back();
  }, [song]);

  if (!song) return null;

  const liked = lib.isLiked(song.id);
  const downloaded = lib.isDownloaded(song.id);
  const downloading = lib.isDownloading(song.id);
  const total = duration > 0 ? duration : song.duration ?? 0;
  const artSize = width * 0.92;
  const art = headerImageUrl(song.thumbnail, 720);

  return (
    <View style={styles.root}>
      {/* Teinte floue de la pochette, visible seulement SOUS la pochette (démarre en noir pur → aucun raccord) */}
      <View style={{ position: 'absolute', top: artSize - 40, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
        <Image source={{ uri: art }} style={StyleSheet.absoluteFill} blurRadius={70} contentFit="cover" />
        <LinearGradient colors={[BG, 'rgba(10,10,10,0.6)', 'rgba(10,10,10,0.85)']} style={StyleSheet.absoluteFill} />
      </View>

      {/* Barre du haut */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12} style={styles.topBtn}>
          <Ionicons name="chevron-down" size={30} color="#fff" />
        </TouchableOpacity>

        <View style={styles.pill}>
          <View style={[styles.pillHalf, styles.pillActive]}>
            <Ionicons name="headset" size={20} color="#fff" />
          </View>
          <View style={styles.pillHalf}>
            <Ionicons name="videocam-outline" size={20} color="rgba(255,255,255,0.4)" />
          </View>
        </View>

        <TouchableOpacity onPress={() => openSongMenu(song)} hitSlop={12} style={styles.topBtn}>
          <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        {/* Pochette */}
        <View style={{ width, height: artSize }}>
          <Image
            source={{ uri: art }}
            style={{ width, height: artSize }}
            contentFit="cover"
            contentPosition={{ top: '20%', left: '50%' }}
          />
          {/* dégradé noir : la pochette fond dans le fond de la page */}
          <LinearGradient
            colors={['transparent', 'rgba(10,10,10,0.55)', BG]}
            locations={[0, 0.55, 1]}
            style={styles.artFade}
          />
        </View>

        {/* Titre / artiste */}
        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={2}>{song.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{song.artist}</Text>
          {error && (
            <TouchableOpacity onPress={togglePlay}>
              <Text style={styles.error}>Lecture impossible ({error}) — appuie pour réessayer</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* J'aime · Télécharger · Paroles (icônes seules, centrées) */}
        <View style={styles.chips}>
          <TouchableOpacity style={styles.chip} onPress={() => lib.toggleLike(song)} activeOpacity={0.7}>
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={26} color={liked ? GREEN : '#fff'} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.chip} onPress={() => lib.toggleDownload(song)} activeOpacity={0.7}>
            {downloading ? (
              <ActivityIndicator size="small" color={GREEN} />
            ) : (
              <Ionicons
                name={downloaded ? 'arrow-down-circle' : 'arrow-down-circle-outline'}
                size={26}
                color={downloaded ? GREEN : '#fff'}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.chip} activeOpacity={0.7}>
            <Ionicons name="chatbox-ellipses-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Progression */}
        <View style={styles.seekBlock}>
          <SeekBar position={position} duration={total} onSeek={seekTo} />
          <View style={styles.times}>
            <Text style={styles.time}>{fmt(position)}</Text>
            <Text style={styles.time}>{fmt(total)}</Text>
          </View>
        </View>

        {/* Contrôles */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={toggleShuffle} hitSlop={10}>
            <Ionicons name="shuffle" size={26} color={shuffle ? '#fff' : 'rgba(255,255,255,0.4)'} />
          </TouchableOpacity>

          <TouchableOpacity onPress={previous} hitSlop={10}>
            <Ionicons name="play-skip-back" size={38} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={togglePlay} style={styles.playBtn} activeOpacity={0.85}>
            {isLoading ? (
              <ActivityIndicator size="large" color="#000" />
            ) : (
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={44} color="#000" style={{ marginLeft: isPlaying ? 0 : 4 }} />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => next()} hitSlop={10}>
            <Ionicons name="play-skip-forward" size={38} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={cycleRepeat} hitSlop={10}>
            <View>
              <Ionicons name="repeat" size={26} color={repeat === 'off' ? 'rgba(255,255,255,0.4)' : '#fff'} />
              {repeat === 'one' && <Text style={styles.repeatOne}>1</Text>}
            </View>
          </TouchableOpacity>
        </View>

        {/* À suivre */}
        <View style={styles.upNext}>
          <View style={styles.handle} />
          <Text style={styles.upNextLabel} numberOfLines={1}>
            {upNext ? `À suivre : ${upNext.title}` : 'À suivre'}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 8,
  },
  topBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 24, padding: 3 },
  pillHalf: { width: 56, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pillActive: { backgroundColor: 'rgba(255,255,255,0.22)' },
  artFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 200 },
  titleBlock: { paddingHorizontal: 24, marginTop: -28 },
  title: { color: '#fff', fontSize: 30, fontWeight: 'bold' },
  artist: { color: 'rgba(255,255,255,0.7)', fontSize: 18, marginTop: 4 },
  error: { color: '#ff6b6b', fontSize: 13, marginTop: 8 },
  chips: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, paddingVertical: 20 },
  chip: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  seekBlock: { paddingHorizontal: 24 },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  time: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, marginTop: 18,
  },
  playBtn: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  repeatOne: { position: 'absolute', alignSelf: 'center', top: 6, color: '#fff', fontSize: 10, fontWeight: 'bold' },
  upNext: { alignItems: 'center', marginTop: 32 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', marginBottom: 14 },
  upNextLabel: { color: '#fff', fontSize: 15, fontWeight: '600', paddingHorizontal: 24 },
});
