import React, { useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, Animated, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { apiFetch } from '../../api/client';
import { useBottomPadding, useBottomBarHeight } from '../../hooks/useBottomPadding';
import PlaylistCard from '../../components/PlaylistCard';
import CreatePlaylistModal from '../../components/CreatePlaylistModal';

const FILTERS = ['Téléchargés', 'Playlists', 'Albums', 'Artistes'];

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const paddingBottom = useBottomPadding();
  const bottomBar = useBottomBarHeight();
  const expand = useRef(new Animated.Value(1)).current; // 1 = "+ Nouveau", 0 = "+"
  const lastY = useRef(0);
  const expanded = useRef(true);

  const animateFab = (to: 0 | 1) => {
    if ((to === 1) === expanded.current) return;
    expanded.current = to === 1;
    Animated.timing(expand, { toValue: to, duration: 180, useNativeDriver: false }).start();
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const dy = y - lastY.current;
    if (y <= 10) animateFab(1);        // en haut de la liste
    else if (dy > 6) animateFab(0);    // scroll vers le bas → "+"
    else if (dy < -6) animateFab(1);   // scroll vers le haut → "+ Nouveau"
    lastY.current = y;
  };
  
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const { data: likedSongs = [] } = useQuery({ queryKey: ['liked'], queryFn: () => apiFetch('/api/liked') });
  const { data: downloadsData } = useQuery({ queryKey: ['downloads'], queryFn: () => apiFetch('/api/downloads') });
  const { data: playlists = [], refetch: refetchPlaylists } = useQuery({ queryKey: ['playlists'], queryFn: () => apiFetch('/api/library/playlists') });
  const { data: savedAlbums = [] } = useQuery({ queryKey: ['saved_albums'], queryFn: () => apiFetch('/api/library/albums') });
  const { data: followedArtists = [] } = useQuery({ queryKey: ['followed_artists'], queryFn: () => apiFetch('/api/library/artists') });

  const downloads = downloadsData?.downloads || [];

  const renderRecentActivity = () => {
    const recentPlaylists = playlists.slice(0, 2);
    const recentAlbums = savedAlbums.slice(0, 2);
    const recentArtists = followedArtists.slice(0, 2);

    return (
      <View>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Activité récente</Text>
          <TouchableOpacity><Ionicons name="grid-outline" size={20} color="#fff" /></TouchableOpacity>
        </View>

        {likedSongs.length > 0 && (
          <PlaylistCard
            title="Titres likés"
            subtitle={`Playlist automatique • ${likedSongs.length} titres`}
            icon="heart"
            gradientColor="#e91e63"
            onPress={() => router.push('/liked')}
          />
        )}

        {recentPlaylists.map((p: any) => (
          <PlaylistCard key={`p-${p.id}`} title={p.name} subtitle="Playlist" thumbnails={p.thumbnails} onPress={() => {}} />
        ))}
        
        {recentAlbums.map((a: any) => (
          <PlaylistCard 
            key={`a-${a.id}`} 
            title={a.title} 
            subtitle={`Album • ${a.artist}`} 
            thumbnails={a.thumbnail ? [a.thumbnail] : []} 
            onPress={() => router.push(`/album/${a.id}`)} 
          />
        ))}

        {recentArtists.map((a: any) => (
          <TouchableOpacity key={`ar-${a.id}`} style={styles.artistRow} onPress={() => router.push(`/artist/${a.id}`)}>
            {a.thumbnail ? (
              <Image source={{ uri: a.thumbnail }} style={styles.artistImg} />
            ) : (
              <View style={[styles.artistImg, { justifyContent: 'center', alignItems: 'center' }]}>
                <Ionicons name="person" size={30} color="#888" />
              </View>
            )}
            <View style={{ flex: 1, marginLeft: 15 }}>
              <Text style={styles.artistName}>{a.name}</Text>
              <Text style={styles.artistSub}>Artiste</Text>
            </View>
          </TouchableOpacity>
        ))}

        {likedSongs.length === 0 && playlists.length === 0 && savedAlbums.length === 0 && followedArtists.length === 0 && (
          <Text style={styles.emptyText}>Aucune activité récente.</Text>
        )}
      </View>
    );
  };

  const renderDownloads = () => (
    <View>
      <PlaylistCard
        title="Titres téléchargés"
        subtitle={`Playlist automatique • ${downloads.length} titres`}
        icon="download"
        gradientColor="#4a148c"
        onPress={() => {}}
      />
      
      <Text style={styles.sectionTitle}>Fichiers téléchargés</Text>
      {downloads.length === 0 ? (
        <Text style={styles.emptyText}>Aucun téléchargement.</Text>
      ) : (
        downloads.map((d: any, index: number) => (
          <PlaylistCard key={index} title={d.display_name} subtitle="Fichier audio" thumbnails={d.thumbnail ? [d.thumbnail] : []} onPress={() => {}} />
        ))
      )}
    </View>
  );

  const renderPlaylists = () => (
    <View>
      <PlaylistCard
        title="Titres likés"
        subtitle={`Playlist automatique • ${likedSongs.length} titres`}
        icon="heart"
        gradientColor="#e91e63"
        onPress={() => router.push('/liked')}
      />
      {playlists.map((p: any) => (
        <PlaylistCard key={p.id} title={p.name} subtitle={`Playlist • ${p.track_count} titres`} thumbnails={p.thumbnails} onPress={() => {}} />
      ))}
      {playlists.length === 0 && <Text style={styles.emptyText}>Aucune playlist créée.</Text>}
    </View>
  );

  const renderAlbums = () => (
    <View>
      {savedAlbums.map((a: any) => (
        <PlaylistCard 
          key={a.id} 
          title={a.title} 
          subtitle={`Album • ${a.artist}`} 
          thumbnails={a.thumbnail ? [a.thumbnail] : []} 
          onPress={() => router.push(`/album/${a.id}`)} 
        />
      ))}
      {savedAlbums.length === 0 && <Text style={styles.emptyText}>Aucun album sauvegardé.</Text>}
    </View>
  );

  const renderArtists = () => (
    <View>
      {followedArtists.map((a: any) => (
        <TouchableOpacity key={a.id} style={styles.artistRow} onPress={() => router.push(`/artist/${a.id}`)}>
          {a.thumbnail ? (
            <Image source={{ uri: a.thumbnail }} style={styles.artistImg} />
          ) : (
            <View style={[styles.artistImg, { justifyContent: 'center', alignItems: 'center' }]}>
              <Ionicons name="person" size={30} color="#888" />
            </View>
          )}
          <View style={{ flex: 1, marginLeft: 15 }}>
            <Text style={styles.artistName}>{a.name}</Text>
            <Text style={styles.artistSub}>Artiste</Text>
          </View>
        </TouchableOpacity>
      ))}
      {followedArtists.length === 0 && <Text style={styles.emptyText}>Aucun artiste suivi.</Text>}
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bibliothèque</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={{ marginRight: 15 }}><Ionicons name="time-outline" size={24} color="#fff" /></TouchableOpacity>
          <TouchableOpacity style={{ marginRight: 15 }}><Ionicons name="search" size={24} color="#fff" /></TouchableOpacity>
          <View style={styles.avatar} />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={{ paddingHorizontal: 15, gap: 10 }}>
        {FILTERS.map(f => (
          <TouchableOpacity 
            key={f} 
            onPress={() => setActiveFilter(activeFilter === f ? null : f)} 
            style={[styles.filterBtn, activeFilter === f && styles.filterBtnActive]}
          >
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={{ flex: 1, marginTop: 15 }} contentContainerStyle={{ paddingBottom }} onScroll={onScroll} scrollEventThrottle={16}>
        {activeFilter === null && renderRecentActivity()}
        {activeFilter === 'Téléchargés' && renderDownloads()}
        {activeFilter === 'Playlists' && renderPlaylists()}
        {activeFilter === 'Albums' && renderAlbums()}
        {activeFilter === 'Artistes' && renderArtists()}
      </ScrollView>

      <Animated.View style={[styles.fab, { bottom: bottomBar + 16 }]}>
        <TouchableOpacity onPress={() => setModalVisible(true)} activeOpacity={0.8} style={styles.fabInner}>
          <Ionicons name="add" size={26} color="#000" />
          <Animated.View style={{ width: expand.interpolate({ inputRange: [0, 1], outputRange: [0, 78] }), opacity: expand, overflow: 'hidden' }}>
            <Text numberOfLines={1} style={styles.fabText}>Nouveau</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>

      <CreatePlaylistModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)} 
        onSuccess={() => {
          refetchPlaylists();
          queryClient.invalidateQueries({ queryKey: ['playlists'] });
        }} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030303' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#333' },
  filterBar: { flexGrow: 0, marginTop: 10, marginBottom: 5 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#212121' },
  filterBtnActive: { backgroundColor: '#fff' },
  filterText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  filterTextActive: { color: '#000' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 20 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 20, marginTop: 15, marginBottom: 15 },
  emptyText: { color: '#888', textAlign: 'center', marginTop: 20 },
  artistRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
  artistImg: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#212121' },
  artistName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  artistSub: { color: '#aaa', fontSize: 14 },
  fab: { position: 'absolute', right: 16, height: 56, borderRadius: 28, backgroundColor: '#fff', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 6 },
  fabInner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, height: 56 },
  fabText: { width: 78, color: '#000', fontWeight: 'bold', fontSize: 16, marginLeft: 6 }
});