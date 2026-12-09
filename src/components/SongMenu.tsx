import React from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable, ScrollView, ActivityIndicator, Share, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiFetch } from '../api/client';
import { useMenuStore } from '../store/menuStore';
import { usePlayerStore } from '../store/playerStore';
import type { Song } from '../store/playerStore';
import { playQueue, playShuffled, playNext, addToQueue } from '../services/audioService';
import { useLibrary } from '../hooks/useLibrary';
import { toast } from '../utils/toast';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const GREEN = '#1ed760';

/**
 * Menu contextuel façon YouTube Music (appui long 1,5 s ou bouton ⋮).
 *  - Titre / single : Lire ensuite · J'aime · Partager + mix, file d'attente, téléchargement, artiste
 *  - Album / playlist : Lire ensuite · Enregistrer · Partager + lecture aléatoire, file d'attente
 *  Un album qui contient une seule piste est traité comme un single.
 */
export default function SongMenu() {
  const target = useMenuStore((s) => s.target);
  const close = useMenuStore((s) => s.close);
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const lib = useLibrary();

  const albumId = target?.kind === 'album' ? target.album.id : undefined;

  const { data: albumData, isLoading: albumLoading } = useQuery({
    queryKey: ['album', albumId],
    queryFn: () => apiFetch(`/api/albums/${albumId}`),
    enabled: !!albumId,
  });
  const { data: savedAlbums = [] } = useQuery({
    queryKey: ['saved_albums'],
    queryFn: () => apiFetch('/api/library/albums'),
    enabled: !!albumId,
  });

  if (!target) return null;

  // ───── Données de la cible ─────
  const tracks: Song[] = (albumData?.tracks ?? []).map((t: any) => ({
    ...t,
    thumbnail: t.thumbnail ?? albumData?.thumbnail,
    artist: t.artist || albumData?.artist || '',
  }));

  let mode: 'song' | 'single' | 'album' = 'song';
  let song: Song | null = null;
  if (target.kind === 'song') {
    song = target.song;
  } else if (albumData && tracks.length === 1) {
    mode = 'single';
    song = tracks[0];
  } else {
    mode = 'album';
  }

  const album = target.kind === 'album' ? target.album : null;
  const title = song ? song.title : album?.title ?? '';
  const subtitle = song ? song.artist : `Album • ${albumData?.artist ?? album?.artist ?? ''}`;
  const isSaved = !!albumId && savedAlbums.some((a: any) => a.id === albumId);
  const waitingAlbum = mode === 'album' && albumLoading;

  // ───── Actions ─────
  const run = (fn: () => void | Promise<void>) => () => { close(); fn(); };

  const doShare = () => {
    const url = song
      ? `https://music.youtube.com/watch?v=${song.id}`
      : `https://music.youtube.com/browse/${albumId}`;
    setTimeout(() => Share.share({ message: `${title} — ${subtitle}\n${url}` }), 250);
  };

  const doPlayNext = () => {
    if (song) { playNext(song); toast('Sera lu ensuite'); }
    else if (tracks.length) { playNext(tracks); toast('Album ajouté à la suite'); }
  };

  const doAddQueue = () => {
    if (song) { addToQueue(song); toast("Ajouté à la file d'attente"); }
    else if (tracks.length) { addToQueue(tracks); toast("Album ajouté à la file d'attente"); }
  };

  const doMix = async () => {
    if (!song) return;
    const seed = song;
    toast('Démarrage du mix…');
    playQueue([seed], 0);
    let list: Song[] = [];
    try { list = await apiFetch(`/api/recommendations/${encodeURIComponent(seed.id)}?limit=20`); } catch {}
    if (!list?.length) {
      // Radio YouTube indisponible sans cookies : on se rabat sur une recherche de l'artiste
      try { list = await apiFetch(`/api/search/songs?q=${encodeURIComponent(seed.artist)}&limit=15`); } catch {}
    }
    const more = (list ?? []).filter((s) => s.id !== seed.id);
    // On n'ajoute la suite que si l'utilisateur écoute toujours cette musique
    if (more.length && usePlayerStore.getState().currentSong?.id === seed.id) addToQueue(more);
  };

  const doToggleSaveAlbum = async () => {
    if (!album) return;
    try {
      await apiFetch('/api/library/albums', {
        method: 'POST',
        body: JSON.stringify({
          id: album.id,
          title: albumData?.title ?? album.title,
          artist: albumData?.artist ?? album.artist ?? '',
          thumbnail: albumData?.thumbnail ?? album.thumbnail ?? null,
        }),
      });
      toast(isSaved ? 'Retiré de la bibliothèque' : 'Playlist enregistrée');
    } catch (e: any) {
      toast(`Erreur : ${e?.message ?? ''}`);
    } finally {
      qc.invalidateQueries({ queryKey: ['saved_albums'] });
    }
  };

  const doGoArtist = () => {
    if (!song?.artist_id) return;
    const go = () => router.push(`/artist/${song!.artist_id}` as any);
    if (pathname === '/player') { router.back(); setTimeout(go, 300); } else go();
  };

  // ───── Construction du menu ─────
  type Tile = { icon: IconName; label: string; onPress: () => void; color?: string; disabled?: boolean };
  type Item = { icon: IconName; label: string; sub?: string; onPress: () => void; color?: string; disabled?: boolean };

  const tiles: Tile[] = [];
  const items: Item[] = [];

  tiles.push({ icon: 'list', label: 'Lire ensuite', onPress: run(doPlayNext), disabled: !song && !tracks.length });

  if (song) {
    const liked = lib.isLiked(song.id);
    tiles.push({
      icon: liked ? 'heart' : 'heart-outline',
      label: liked ? 'Liké' : "J'aime",
      color: liked ? GREEN : undefined,
      onPress: run(() => lib.toggleLike(song!)),
    });
  } else {
    tiles.push({
      icon: isSaved ? 'bookmark' : 'bookmark-outline',
      label: isSaved ? 'Enregistré' : 'Enregistrer',
      color: isSaved ? GREEN : undefined,
      onPress: run(doToggleSaveAlbum),
    });
  }
  tiles.push({ icon: 'arrow-redo-outline', label: 'Partager', onPress: run(doShare) });

  if (mode === 'album') {
    items.push({
      icon: 'shuffle',
      label: 'Lecture aléatoire',
      onPress: run(() => playShuffled(tracks)),
      disabled: !tracks.length,
    });
  }
  if (song) {
    items.push({ icon: 'radio-outline', label: 'Démarrer le mix', onPress: run(doMix) });
  }
  items.push({
    icon: 'add-circle-outline',
    label: "Ajouter à la file d'attente",
    onPress: run(doAddQueue),
    disabled: !song && !tracks.length,
  });
  if (song) {
    const downloaded = lib.isDownloaded(song.id);
    const downloading = lib.isDownloading(song.id);
    items.push({
      icon: downloaded ? 'arrow-down-circle' : 'arrow-down-circle-outline',
      label: downloaded ? 'Supprimer le téléchargement' : downloading ? 'Téléchargement en cours…' : 'Télécharger',
      color: downloaded ? GREEN : undefined,
      onPress: run(() => lib.toggleDownload(song!)),
      disabled: downloading,
    });
    if (song.artist_id) {
      items.push({ icon: 'person-outline', label: "Accéder à l'artiste", onPress: run(doGoArtist) });
    }
  }

  return (
    <Modal transparent visible animationType="slide" onRequestClose={close} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={close} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
          </View>
          {waitingAlbum && <ActivityIndicator color="#aaa" style={{ marginRight: 12 }} />}
          <TouchableOpacity onPress={close} hitSlop={12}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView bounces={false}>
          <View style={styles.tiles}>
            {tiles.map((t) => (
              <TouchableOpacity
                key={t.label}
                style={[styles.tile, t.disabled && styles.disabled]}
                onPress={t.onPress}
                disabled={t.disabled}
                activeOpacity={0.7}
              >
                <Ionicons name={t.icon} size={26} color={t.color ?? '#fff'} />
                <Text style={[styles.tileLabel, t.color ? { color: t.color } : null]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {items.map((it) => (
            <TouchableOpacity
              key={it.label}
              style={[styles.row, it.disabled && styles.disabled]}
              onPress={it.onPress}
              disabled={it.disabled}
              activeOpacity={0.7}
            >
              <Ionicons name={it.icon} size={26} color={it.color ?? '#fff'} />
              <Text style={[styles.rowLabel, it.color ? { color: it.color } : null]}>{it.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: '#212121',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#3a3a3a',
  },
  title: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  subtitle: { color: '#aaa', fontSize: 14, marginTop: 2 },
  tiles: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 16 },
  tile: {
    flex: 1,
    height: 84,
    borderRadius: 12,
    backgroundColor: '#303030',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tileLabel: { color: '#fff', fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16, gap: 24 },
  rowLabel: { color: '#fff', fontSize: 16 },
  disabled: { opacity: 0.4 },
});
