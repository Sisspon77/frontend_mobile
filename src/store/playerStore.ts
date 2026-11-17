import { create } from 'zustand';

interface PlayerState {
  currentSong: any | null;
  isPlaying: boolean;
  audioUrl: string | null;
  setSong: (song: any) => void;
  setUrl: (url: string | null) => void;
  setPlaying: (playing: boolean) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  currentSong: null,
  isPlaying: false,
  audioUrl: null,
  setSong: (song) => set({ currentSong: song, audioUrl: null }),
  setUrl: (url) => set({ audioUrl: url }),
  setPlaying: (playing) => set({ isPlaying: playing }),
}));