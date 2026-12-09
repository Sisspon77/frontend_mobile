import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';

interface Props {
  title: string;
  subtitle?: string;
  thumbnails?: string[]; // Jusqu'à 4 images
  isPinned?: boolean;    // Pour l'icône de like/téléchargé
  icon?: string;         // Nom de l'icône si virtual playlist
  gradientColor?: string;
  onPress: () => void;
}

export default function PlaylistCard({ title, subtitle, thumbnails = [], isPinned, icon, gradientColor = '#e91e63', onPress }: Props) {
  
  const renderImage = () => {
    if (icon) {
      return (
        <View style={[styles.imageContainer, { backgroundColor: gradientColor, justifyContent: 'center', alignItems: 'center' }]}>
          {/* Ici tu peux utiliser Ionicons à la place du texte */}
          <Text style={{ fontSize: 40 }}>{icon === 'heart' ? '👍' : '⬇️'}</Text>
        </View>
      );
    }
    
    if (thumbnails.length === 0) {
      return (
        <View style={[styles.imageContainer, { backgroundColor: '#333', justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: '#888', fontSize: 30 }}>🎵</Text>
        </View>
      );
    }

    if (thumbnails.length === 1) {
      return <Image source={{ uri: thumbnails[0] }} style={styles.imageContainer} />;
    }

    // Grille 2x2
    return (
      <View style={styles.compositeContainer}>
        <View style={styles.compositeRow}>
          <Image source={{ uri: thumbnails[0] }} style={styles.compositeImg} />
          {thumbnails[1] && <Image source={{ uri: thumbnails[1] }} style={styles.compositeImg} />}
        </View>
        <View style={styles.compositeRow}>
          {thumbnails[2] && <Image source={{ uri: thumbnails[2] }} style={styles.compositeImg} />}
          {thumbnails[3] && <Image source={{ uri: thumbnails[3] }} style={styles.compositeImg} />}
        </View>
      </View>
    );
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      {renderImage()}
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingHorizontal: 20 },
  imageContainer: { width: 60, height: 60, borderRadius: 6, backgroundColor: '#212121' },
  compositeContainer: { width: 60, height: 60, borderRadius: 6, overflow: 'hidden' },
  compositeRow: { flexDirection: 'row', flex: 1 },
  compositeImg: { flex: 1, width: '100%', height: '100%' },
  textContainer: { flex: 1, marginLeft: 15 },
  title: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});