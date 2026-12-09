import * as audio from '../services/audioService';

/**
 * Simple façade : il n'y a plus de lecteur créé ici.
 * Tous les écrans partagent le même lecteur (services/audioService.ts).
 */
export function useMusicPlayer() {
  return {
    playSong: audio.playSong,       // playSong(song, listeDeContexte?)
    playQueue: audio.playQueue,     // playQueue(songs, startIndex?)
    playShuffled: audio.playShuffled,
    togglePlay: audio.togglePlay,
    next: audio.next,
    previous: audio.previous,
    seekTo: audio.seekTo,
    toggleShuffle: audio.toggleShuffle,
    cycleRepeat: audio.cycleRepeat,
  };
}
