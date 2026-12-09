import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { create } from 'zustand';
import { apiFetch } from '../api/client';
import type { Song } from '../store/playerStore';
import { toast } from '../utils/toast';

// IDs en cours de téléchargement (partagé entre tous les écrans)
const useDownloadingStore = create<{
  ids: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
}>((set) => ({
  ids: [],
  add: (id) => set((s) => ({ ids: [...s.ids, id] })),
  remove: (id) => set((s) => ({ ids: s.ids.filter((x) => x !== id) })),
}));

/** Le backend nomme les fichiers "[videoId] Titre.webm" : on récupère l'id depuis le nom. */
function idFromFilename(filename: string): string | null {
  const m = /^\[([^\]]+)\]/.exec(filename);
  return m ? m[1] : null;
}

function songPayload(song: Song) {
  const thumb = song.thumbnail && /^https?:\/\//.test(song.thumbnail) ? song.thumbnail : null;
  return {
    id: song.id,
    title: song.title,
    artist: song.artist || 'Artiste inconnu',
    artist_id: song.artist_id ?? null,
    thumbnail: thumb,
    duration: Math.round(song.duration ?? 0),
  };
}

// Tourne en dehors des composants : le téléchargement continue même si on ferme le menu / le lecteur.
async function runDownload(song: Song, qc: QueryClient) {
  const dl = useDownloadingStore.getState();
  if (dl.ids.includes(song.id)) return;
  dl.add(song.id);
  toast('Téléchargement lancé…');
  try {
    const { task_id } = await apiFetch(`/api/downloads/${encodeURIComponent(song.id)}`, { method: 'POST' });
    const deadline = Date.now() + 5 * 60 * 1000;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 1500));
      const s = await apiFetch(`/api/downloads/${encodeURIComponent(task_id)}/status`);
      if (s.status === 'complete') { toast('Titre téléchargé'); break; }
      if (s.status === 'error') throw new Error(s.message || 'Erreur');
    }
  } catch (e: any) {
    toast(`Échec du téléchargement : ${e?.message ?? ''}`);
  } finally {
    dl.remove(song.id);
    qc.invalidateQueries({ queryKey: ['downloads'] });
  }
}

export function useLibrary() {
  const qc = useQueryClient();

  const { data: liked = [] } = useQuery<Song[]>({
    queryKey: ['liked'],
    queryFn: () => apiFetch('/api/liked'),
    staleTime: 15000,
  });
  const { data: dlData } = useQuery({
    queryKey: ['downloads'],
    queryFn: () => apiFetch('/api/downloads'),
    staleTime: 15000,
  });
  const downloadingIds = useDownloadingStore((s) => s.ids);

  const likedIds = useMemo(() => new Set(liked.map((s) => s.id)), [liked]);
  const downloadedFiles = useMemo(() => {
    const map = new Map<string, string>(); // videoId -> filename
    for (const d of dlData?.downloads ?? []) {
      const id = idFromFilename(d.filename);
      if (id) map.set(id, d.filename);
    }
    return map;
  }, [dlData]);

  const isLiked = useCallback((id: string) => likedIds.has(id), [likedIds]);
  const isDownloaded = useCallback((id: string) => downloadedFiles.has(id), [downloadedFiles]);
  const isDownloading = useCallback((id: string) => downloadingIds.includes(id), [downloadingIds]);

  const toggleLike = useCallback(async (song: Song) => {
    const cached = qc.getQueryData<Song[]>(['liked']) ?? [];
    const was = cached.some((s) => s.id === song.id);
    // Mise à jour immédiate de l'interface (le cœur change tout de suite)
    qc.setQueryData<Song[]>(['liked'], was ? cached.filter((s) => s.id !== song.id) : [song, ...cached]);
    try {
      await apiFetch('/api/liked', { method: 'POST', body: JSON.stringify(songPayload(song)) });
      toast(was ? 'Retiré des titres likés' : 'Ajouté aux titres likés');
    } catch (e: any) {
      toast(`Erreur : ${e?.message ?? ''}`);
    } finally {
      qc.invalidateQueries({ queryKey: ['liked'] });
    }
  }, [qc]);

  const toggleDownload = useCallback(async (song: Song) => {
    const filename = qc.getQueryData<any>(['downloads'])?.downloads
      ?.find((d: any) => idFromFilename(d.filename) === song.id)?.filename;

    if (filename) {
      try {
        await apiFetch(`/api/downloads/${encodeURIComponent(filename)}`, { method: 'DELETE' });
        toast('Téléchargement supprimé');
      } catch (e: any) {
        toast(`Erreur : ${e?.message ?? ''}`);
      } finally {
        qc.invalidateQueries({ queryKey: ['downloads'] });
      }
      return;
    }
    if (useDownloadingStore.getState().ids.includes(song.id)) {
      toast('Téléchargement déjà en cours');
      return;
    }
    runDownload(song, qc);
  }, [qc]);

  return { isLiked, isDownloaded, isDownloading, toggleLike, toggleDownload };
}
