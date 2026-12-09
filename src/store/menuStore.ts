import { create } from 'zustand';
import type { Song } from './playerStore';

export interface AlbumRef {
  id: string;
  title: string;
  artist?: string;
  thumbnail?: string | null;
}

export type MenuTarget =
  | { kind: 'song'; song: Song }
  | { kind: 'album'; album: AlbumRef };

interface MenuState {
  target: MenuTarget | null;
  open: (target: MenuTarget) => void;
  close: () => void;
}

export const useMenuStore = create<MenuState>((set) => ({
  target: null,
  open: (target) => set({ target }),
  close: () => set({ target: null }),
}));

// Raccourcis utilisables partout (appui long, bouton ⋮)
export const openSongMenu = (song: Song) => useMenuStore.getState().open({ kind: 'song', song });
export const openAlbumMenu = (album: AlbumRef) => useMenuStore.getState().open({ kind: 'album', album });
