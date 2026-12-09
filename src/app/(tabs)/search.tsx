import { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, Image, 
  ActivityIndicator, ScrollView, Keyboard 
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiFetch } from '../../api/client';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';
import { useBottomPadding } from '../../hooks/useBottomPadding';
import { openSongMenu } from '../../store/menuStore';
import { LONG_PRESS_MS } from '../../constants/layout';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { playSong } = useMusicPlayer();
  const paddingBottom = useBottomPadding();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showResults, setShowResults] = useState(false);

  const { data: historyData, refetch: refetchHistory } = useQuery({
    queryKey: ['search_history'],
    queryFn: () => apiFetch('/api/search/history'),
  });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 700);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: suggestions, isLoading: isLoadingSuggestions } = useQuery({
    queryKey: ['search_suggestions', debouncedQuery],
    queryFn: () => apiFetch(`/api/search/songs?q=${encodeURIComponent(debouncedQuery)}&limit=5`),
    enabled: debouncedQuery.length >= 2 && !showResults,
  });

  const { data: results, isLoading: isLoadingResults } = useQuery({
    queryKey: ['search_results', debouncedQuery],
    queryFn: () => apiFetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}&songs_limit=10`),
    enabled: debouncedQuery.length >= 2 && showResults,
  });

  const handleSubmit = () => {
    if (query.trim().length >= 2) {
      Keyboard.dismiss();
      setShowResults(true);
      setDebouncedQuery(query.trim());
      apiFetch(`/api/search/history?query=${encodeURIComponent(query.trim())}`, { method: 'POST' })
        .then(() => refetchHistory());
    }
  };

  const handleHistoryClick = (historyQuery: string) => {
    setQuery(historyQuery);
    setDebouncedQuery(historyQuery);
    setShowResults(true);
    Keyboard.dismiss();
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#030303', paddingTop: insets.top }}>
      
      <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#212121', borderRadius: 30, paddingHorizontal: 15, height: 50 }}>
          <TouchableOpacity onPress={() => { if (showResults) setShowResults(false); else setQuery(''); }}>
            <Ionicons name={showResults || query.length > 0 ? "arrow-back" : "search"} size={24} color="#aaa" />
          </TouchableOpacity>
          
          <TextInput
            style={{ flex: 1, color: '#fff', fontSize: 16, marginLeft: 10 }}
            placeholder="Saisir une recherche"
            placeholderTextColor="#aaa"
            value={query}
            onChangeText={(text) => { setQuery(text); if (showResults) setShowResults(false); }}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
          />
          
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setShowResults(false); }}>
              <Ionicons name="close-circle" size={20} color="#aaa" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {!showResults && (
        <ScrollView contentContainerStyle={{ paddingBottom }}>
          {historyData?.history?.length > 0 && query.length < 2 && (
            <View style={{ marginTop: 10 }}>
              {historyData.history.map((h: string, index: number) => (
                <TouchableOpacity key={index} onPress={() => handleHistoryClick(h)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20 }}>
                  <Ionicons name="time-outline" size={24} color="#aaa" />
                  <Text style={{ color: '#fff', fontSize: 16, flex: 1, marginLeft: 16 }}>{h}</Text>
                  <Ionicons name="arrow-up-outline" size={20} color="#aaa" style={{ transform: [{ rotate: '45deg' }] }} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {isLoadingSuggestions && <ActivityIndicator color="#1db954" style={{ marginTop: 20 }} />}
          {suggestions && suggestions.length > 0 && query.length >= 2 && (
            <View style={{ marginTop: 10 }}>
              {suggestions.map((song: any) => (
                <TouchableOpacity key={song.id} onPress={() => { Keyboard.dismiss(); playSong(song, suggestions); }} onLongPress={() => openSongMenu(song)} delayLongPress={LONG_PRESS_MS} style={{ flexDirection: 'row', alignItems: 'center', padding: 12, paddingHorizontal: 20 }}>
                  <Image source={{ uri: song.thumbnail }} style={{ width: 45, height: 45, borderRadius: 4 }} />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={{ color: '#fff', fontSize: 15, fontWeight: 'bold' }} numberOfLines={1}>{song.title}</Text>
                    <Text style={{ color: '#aaa', fontSize: 13 }} numberOfLines={1}>{song.artist}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {showResults && (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom }}>
          {isLoadingResults ? (
            <ActivityIndicator color="#1db954" size="large" style={{ marginTop: 50 }} />
          ) : (
            <View style={{ padding: 16 }}>
              
              {results?.songs?.length > 0 && (
                <View style={{ marginBottom: 24 }}>
                  <Text style={{ color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>Titres</Text>
                  {results.songs.map((song: any) => (
                    <TouchableOpacity key={song.id} onPress={() => playSong(song, results.songs)} onLongPress={() => openSongMenu(song)} delayLongPress={LONG_PRESS_MS} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                      <Image source={{ uri: song.thumbnail }} style={{ width: 50, height: 50, borderRadius: 4 }} />
                      <View style={{ marginLeft: 12, flex: 1 }}>
                        <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }} numberOfLines={1}>{song.title}</Text>
                        <Text style={{ color: '#aaa', fontSize: 14 }} numberOfLines={1}>{song.artist}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {results?.artists?.length > 0 && (
                <View style={{ marginBottom: 24 }}>
                  <Text style={{ color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>Artistes</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {results.artists.map((artist: any) => (
                      <TouchableOpacity 
                        key={artist.id} 
                        onPress={() => router.push(`/artist/${artist.id}` as any)}
                        style={{ width: 100, marginRight: 16 }}
                      >
                        <Image source={{ uri: artist.thumbnail }} style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#212121' }} />
                        <Text style={{ color: '#fff', fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginTop: 8 }} numberOfLines={1}>{artist.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {results?.albums?.length > 0 && (
                <View style={{ marginBottom: 24 }}>
                  <Text style={{ color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>Albums</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {results.albums.map((album: any) => (
                      <TouchableOpacity 
                        key={album.id} 
                        onPress={() => router.push(`/album/${album.id}` as any)}
                        style={{ width: 120, marginRight: 16 }}
                      >
                        <Image source={{ uri: album.thumbnail }} style={{ width: 120, height: 120, borderRadius: 8, backgroundColor: '#212121' }} />
                        <Text style={{ color: '#fff', fontSize: 14, fontWeight: 'bold', marginTop: 8 }} numberOfLines={1}>{album.title}</Text>
                        <Text style={{ color: '#aaa', fontSize: 12 }} numberOfLines={1}>{album.year || 'Année inconnue'}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}