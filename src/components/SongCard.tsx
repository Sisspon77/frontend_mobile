import React from 'react';
import { Text, Image, TouchableOpacity } from 'react-native';
import { styles } from '../styles/HomeStyles';
import { LONG_PRESS_MS } from '../constants/layout';

interface Props {
  song: any;
  onPress: () => void;
  onLongPress?: () => void;
}

export default function SongCard({ song, onPress, onLongPress }: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={LONG_PRESS_MS}
    >
      <Image source={{ uri: song.thumbnail }} style={styles.cardImage} />
      <Text style={styles.cardTitle} numberOfLines={1}>{song.title}</Text>
      <Text style={styles.cardArtist} numberOfLines={1}>{song.artist}</Text>
    </TouchableOpacity>
  );
}
