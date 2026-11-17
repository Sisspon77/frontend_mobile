import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { usePlayerStore } from '../store/playerStore';
import { styles } from '../styles/MiniPlayerStyles';

interface Props {
  onTogglePlay: () => void;
}

export default function MiniPlayer({ onTogglePlay }: Props) {
  const { currentSong, isPlaying } = usePlayerStore();

  if (!currentSong) return null;

  return (
    <View style={styles.container}>
      <Image source={{ uri: currentSong.thumbnail }} style={styles.image} />
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>{currentSong.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{currentSong.artist}</Text>
      </View>
      <TouchableOpacity onPress={onTogglePlay} style={styles.playButton}>
        <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
      </TouchableOpacity>
    </View>
  );
}