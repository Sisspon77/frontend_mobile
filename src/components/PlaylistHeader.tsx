import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HeaderImage from './HeaderImage';

interface Props {
  title: string;
  subtitle: string;
  imageUrl: string;
  isDownloaded?: boolean;
  isSaved?: boolean;
  onPlay: () => void;
  onDownload: () => void;
  onSave?: () => void;
  onMenu?: () => void;     // <-- Nouveau : bouton ⋮ (ouvre le menu de l'album)
}

export default function PlaylistHeader({
  title, subtitle, imageUrl, isDownloaded, isSaved, onPlay, onDownload, onSave, onMenu
}: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const headerHeight = width; // en-tête carré, comme sur la page artiste

  return (
    <View style={styles.container}>
      <View style={{ height: headerHeight }}>
        <HeaderImage uri={imageUrl} height={headerHeight} />
        <LinearGradient
          colors={['rgba(0,0,0,0.5)', 'transparent']}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 80 }}
        />
        <LinearGradient
          colors={['transparent', 'rgba(3,3,3,0.55)', '#030303']}
          locations={[0, 0.55, 1]}
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: headerHeight * 0.55 }}
        />
      </View>

      <TouchableOpacity style={[styles.topButton, { top: insets.top + 8, left: 20 }]} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={28} color="#fff" />
      </TouchableOpacity>

      {onMenu && (
        <TouchableOpacity style={[styles.topButton, { top: insets.top + 8, right: 20 }]} onPress={onMenu}>
          <Ionicons name="ellipsis-vertical" size={26} color="#fff" />
        </TouchableOpacity>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.actionRow}>
          <View style={styles.leftActions}>
            <TouchableOpacity style={styles.circleButton} onPress={onDownload}>
              <Ionicons name={isDownloaded ? "download" : "download-outline"} size={22} color={isDownloaded ? "#1ed760" : "#fff"} />
            </TouchableOpacity>

            {onSave && (
              <TouchableOpacity style={styles.circleButton} onPress={onSave}>
                <Ionicons
                  name={isSaved ? "bookmark" : "bookmark-outline"}
                  size={22}
                  color={isSaved ? "#1ed760" : "#fff"}
                />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity style={styles.playButton} onPress={onPlay}>
            <Ionicons name="play" size={28} color="#000" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 20 },
  topButton: { position: 'absolute', zIndex: 10, backgroundColor: 'rgba(0,0,0,0.35)', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  infoContainer: { paddingHorizontal: 20, marginTop: -56 },
  title: { color: '#fff', fontSize: 32, fontWeight: '900', letterSpacing: -1, marginBottom: 8 },
  subtitle: { color: '#aaa', fontSize: 14, marginBottom: 20 },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  leftActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  circleButton: { backgroundColor: '#212121', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  playButton: { backgroundColor: '#fff', width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
});
