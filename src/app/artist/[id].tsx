import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HeaderImage from '../../components/HeaderImage';
import { apiFetch } from '../../api/client';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';
import { useBottomPadding } from '../../hooks/useBottomPadding';
import { openAlbumMenu, openSongMenu } from '../../store/menuStore';
import { LONG_PRESS_MS } from '../../constants/layout';

export default function ArtistScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { playSong, playQueue } = useMusicPlayer();
  const queryClient = useQueryClient();
  const paddingBottom = useBottomPadding();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const headerHeight = width; // en-tête carré, comme YouTube Music

  const { data: artist, isLoading, isError } = useQuery({
    queryKey: ['artist', id],
    queryFn: () => apiFetch(`/api/artists/${id}`),
  });

  const { data: followedArtists = [] } = useQuery({
    queryKey: ['followed_artists'],
    queryFn: () => apiFetch('/api/library/artists'),
  });

  const isFollowed = followedArtists.some((a: any) => a.id === id);

  const toggleFollow = async () => {
    if (!artist) return;
    try {
      await apiFetch('/api/library/artists', {
        method: 'POST',
        body: JSON.stringify({
          id: artist.id,
          name: artist.name,
          thumbnail: artist.image,
        })
      });
      queryClient.invalidateQueries({ queryKey: ['followed_artists'] });
    } catch (e) {
      console.error("Erreur d'abonnement", e);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#030303', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1db954" />
      </View>
    );
  }

  if (isError || !artist) {
    return (
      <View style={{ flex: 1, backgroundColor: '#030303', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#fff' }}>Impossible de charger l'artiste.</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20, padding: 10, backgroundColor: '#333', borderRadius: 8 }}>
          <Text style={{ color: '#fff' }}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const latestRelease = artist.singles?.[0] || artist.albums?.[0];

  return (
    <View style={{ flex: 1, backgroundColor: '#030303' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom }} showsVerticalScrollIndicator={false}>
        <View style={{ height: headerHeight, backgroundColor: '#111' }}>
          <HeaderImage uri={artist.image} height={headerHeight} />

          {/* dégradé en haut : garde les icônes lisibles même sur une image claire */}
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent']}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 80 }}
          />
          {/* dégradé noir en bas : l'image fond dans le fond de la page */}
          <LinearGradient
            colors={['transparent', 'rgba(3,3,3,0.55)', '#030303']}
            locations={[0, 0.55, 1]}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: headerHeight * 0.55 }}
          />

          <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', zIndex: 10 }}>
            <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="arrow-back" size={26} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={{ position: 'absolute', bottom: 16, left: 20, right: 20, zIndex: 10 }}>
            <Text style={{ color: '#fff', fontSize: 42, fontWeight: '900', letterSpacing: -1 }} numberOfLines={2}>
              {artist.name}
            </Text>
            <Text style={{ color: '#e0e0e0', fontSize: 14, marginTop: 4 }}>
              {artist.subscribers} abonnés
            </Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 5, paddingBottom: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
            <TouchableOpacity 
              onPress={toggleFollow}
              style={{ 
                backgroundColor: isFollowed ? 'transparent' : '#333', 
                borderWidth: isFollowed ? 1 : 0, 
                borderColor: '#666',
                paddingHorizontal: 20, 
                paddingVertical: 8, 
                borderRadius: 20 
              }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>{isFollowed ? 'Abonné' : "S'abonner"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={{ backgroundColor: '#333', padding: 10, borderRadius: 20 }}>
              <Ionicons name="radio-outline" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            onPress={() => artist.top_songs?.length && playQueue(artist.top_songs)}
            style={{ backgroundColor: '#fff', width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' }}
          >
            <Ionicons name="play" size={24} color="#000" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        {latestRelease && (
          <TouchableOpacity 
            onPress={() => router.push(`/album/${latestRelease.id}` as any)}
            style={{ marginHorizontal: 20, marginBottom: 20, backgroundColor: '#212121', borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center' }}
          >
            <Image source={{ uri: latestRelease.thumbnail }} style={{ width: 50, height: 50, borderRadius: 4 }} contentFit="cover" cachePolicy="memory-disk" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>Écoutez le nouveau {artist.singles?.length > 0 ? 'single' : 'album'}</Text>
              <Text style={{ color: '#aaa', fontSize: 14 }} numberOfLines={1}>{latestRelease.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#aaa" />
          </TouchableOpacity>
        )}

        <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold' }}>Top des titres</Text>
            <TouchableOpacity onPress={() => artist.top_songs?.length && playQueue(artist.top_songs)} style={{ borderWidth: 1, borderColor: '#aaa', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 15 }}>
              <Text style={{ color: '#fff', fontSize: 12 }}>Tout lire</Text>
            </TouchableOpacity>
          </View>

          {artist.top_songs?.slice(0, 5).map((song: any) => (
            <TouchableOpacity key={song.id} onPress={() => playSong(song, artist.top_songs)} onLongPress={() => openSongMenu(song)} delayLongPress={LONG_PRESS_MS} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <Image source={{ uri: song.thumbnail }} style={{ width: 50, height: 50, borderRadius: 4 }} contentFit="cover" cachePolicy="memory-disk" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }} numberOfLines={1}>{song.title}</Text>
                <Text style={{ color: '#aaa', fontSize: 12 }} numberOfLines={1}>{artist.name}</Text>
              </View>
              <TouchableOpacity onPress={() => openSongMenu(song)} hitSlop={10}>
                <Ionicons name="ellipsis-vertical" size={20} color="#aaa" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {artist.albums && artist.albums.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold', marginLeft: 20, marginBottom: 15 }}>Albums</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 15 }}>
              {artist.albums.map((album: any) => (
                <TouchableOpacity key={album.id} onPress={() => router.push(`/album/${album.id}` as any)} onLongPress={() => openAlbumMenu(album)} delayLongPress={LONG_PRESS_MS} style={{ width: 140 }}>
                  <Image source={{ uri: album.thumbnail }} style={{ width: 140, height: 140, borderRadius: 8, backgroundColor: '#212121' }} contentFit="cover" cachePolicy="memory-disk" />
                  <Text style={{ color: '#fff', fontSize: 14, fontWeight: 'bold', marginTop: 8 }} numberOfLines={1}>{album.title}</Text>
                  <Text style={{ color: '#aaa', fontSize: 12 }}>{album.year}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {artist.singles && artist.singles.length > 0 && (
          <View style={{ marginTop: 30 }}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold', marginLeft: 20, marginBottom: 15 }}>Singles et EP</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 15 }}>
              {artist.singles.map((single: any) => (
                <TouchableOpacity key={single.id} onPress={() => router.push(`/album/${single.id}` as any)} onLongPress={() => openAlbumMenu(single)} delayLongPress={LONG_PRESS_MS} style={{ width: 140 }}>
                  <Image source={{ uri: single.thumbnail }} style={{ width: 140, height: 140, borderRadius: 8, backgroundColor: '#212121' }} contentFit="cover" cachePolicy="memory-disk" />
                  <Text style={{ color: '#fff', fontSize: 14, fontWeight: 'bold', marginTop: 8 }} numberOfLines={1}>{single.title}</Text>
                  <Text style={{ color: '#aaa', fontSize: 12 }}>{single.year}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {artist.related?.length > 0 && (
          <View style={{ marginTop: 30 }}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold', marginLeft: 20, marginBottom: 15 }}>Vous aimerez peut-être aussi</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 20 }}>
              {artist.related.map((rel: any) => (
                <TouchableOpacity key={rel.id} onPress={() => router.push(`/artist/${rel.id}` as any)} style={{ width: 100, alignItems: 'center' }}>
                  <Image source={{ uri: rel.thumbnail }} style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#212121' }} contentFit="cover" cachePolicy="memory-disk" />
                  <Text style={{ color: '#fff', fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginTop: 8 }} numberOfLines={1}>{rel.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}