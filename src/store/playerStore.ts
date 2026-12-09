import { create } from 'zustand';

export interface Song {
  id: string;
  title: string;
  artist: string;
  artist_id?: string | null;
  thumbnail?: string | null;
  duration?: number;
}

export type RepeatMode = 'off' | 'all' | 'one';

interface PlayerData {
  currentSong: Song | null;
  queue: Song[];          // ordre de lecture actuel
  originalQueue: Song[];  // ordre d'origine (pour désactiver le shuffle)
  index: number;          // position de currentSong dans queue
  isPlaying: boolean;
  isLoading: boolean;     // récupération de l'URL / mise en mémoire tampon
  error: string | null;
  position: number;       // secondes
  duration: number;       // secondes
  shuffle: boolean;
  repeat: RepeatMode;
}

interface PlayerState extends PlayerData {
  patch: (partial: Partial<PlayerData>) => void;
}

// Ce store ne fait que stocker l'état. Toute la logique est dans services/audioService.ts
export const usePlayerStore = create<PlayerState>((set) => ({
  currentSong: null,
  queue: [],
  originalQueue: [],
  index: 0,
  isPlaying: false,
  isLoading: false,
  error: null,
  position: 0,
  duration: 0,
  shuffle: false,
  repeat: 'off',
  patch: (partial) => set(partial),
}));
