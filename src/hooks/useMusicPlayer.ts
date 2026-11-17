import { useEffect, useRef } from 'react';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { usePlayerStore } from '../store/playerStore';

export function useMusicPlayer() {
  const { currentSong, isPlaying, audioUrl, setUrl, setPlaying } = usePlayerStore();
  const player = useAudioPlayer(audioUrl || '');
  const lastSongIdRef = useRef<string | null>(null);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });
  }, []);

  const playSong = async (song: any) => {
    if (lastSongIdRef.current === song.id && audioUrl) {
      if (isPlaying) {
        player.pause();
        setPlaying(false);
      } else {
        player.play();
        setPlaying(true);
      }
      return;
    }

    // Nouvelle chanson
    usePlayerStore.getState().setSong(song);
    lastSongIdRef.current = song.id;
    
    try {
      const res = await fetch(`http://192.168.100.3:8080/api/stream/${song.id}`);
      const data = await res.json();
      setUrl(data.url);
    } catch (e) {
      console.error("Erreur de chargement audio", e);
    }
  };

  useEffect(() => {
    if (audioUrl && currentSong) {
      player.setActiveForLockScreen(true, {
        title: currentSong.title,
        artist: currentSong.artist,
        artworkUrl: currentSong.thumbnail,
      });
      player.play();
      setPlaying(true);
    }
  }, [audioUrl, currentSong]);

  const togglePlay = () => {
    if (isPlaying) {
      player.pause();
      setPlaying(false);
    } else {
      player.play();
      setPlaying(true);
    }
  };

  return { playSong, togglePlay };
}