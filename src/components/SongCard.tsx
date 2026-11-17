import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { styles } from '../styles/HomeStyles';

interface Props {
  song: any;
  onPress: () => void;
}

export default function SongCard({ song, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={{ uri: song.thumbnail }} style={styles.cardImage} />
      <Text style={styles.cardTitle} numberOfLines={1}>{song.title}</Text>
      <Text style={styles.cardArtist} numberOfLines={1}>{song.artist}</Text>
    </TouchableOpacity>
  );
}