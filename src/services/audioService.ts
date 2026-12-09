/**
 * UN SEUL lecteur audio pour toute l'application (singleton).
 * Avant, chaque écran qui appelait useMusicPlayer() créait son propre lecteur :
 * c'est ce qui faisait jouer plusieurs musiques en même temps.
 */
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import type { AudioPlayer, AudioStatus } from 'expo-audio';
import { apiFetch } from '../api/client';
import { usePlayerStore } from '../store/playerStore';
import type { Song } from '../store/playerStore';
import { toast } from '../utils/toast';

let player: AudioPlayer | null = null;
let initialized = false;
let loadToken = 0;          // identifie la dernière demande de lecture (anti-conditions de course)
let lastLoadAt = 0;
let lastEndedToken = -1;    // évite de déclencher "fin de piste" deux fois
let sourceReady = false;    // true une fois la nouvelle source injectée dans le lecteur
let abortCtl: AbortController | null = null;
let watchdog: ReturnType<typeof setTimeout> | null = null;

const SKIP_SETTLE_MS = 600;     // on attend ce délai SANS nouveau skip avant d'appeler l'API
const FETCH_TIMEOUT_MS = 15000; // le backend ne répond pas
const LOAD_TIMEOUT_MS = 10000;  // le lecteur n'arrive pas à charger l'URL

// Fast Refresh (rechargement du code en dev) : on réutilise le même lecteur natif
// au lieu d'en créer un nouveau, sinon l'ancien continue de jouer en cachette.
const G = globalThis as any;

function clearWatchdog() {
  if (watchdog) { clearTimeout(watchdog); watchdog = null; }
}

const store = () => usePlayerStore.getState();
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ───────────────────────── Initialisation ─────────────────────────

export function initAudio() {
  if (initialized) return;
  initialized = true;
  setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: 'doNotMix',
  }).catch((e) => console.warn('[audio] setAudioModeAsync', e));
  getPlayer();
}

function getPlayer(): AudioPlayer {
  if (!player) {
    player = (G.__musicPlayer as AudioPlayer | undefined) ?? createAudioPlayer(null, { updateInterval: 500 });
    G.__musicPlayer = player;
    G.__musicPlayerSub?.remove?.();
    G.__musicPlayerSub = player.addListener('playbackStatusUpdate', onStatus);
  }
  return player;
}

function onStatus(s: AudioStatus) {
  if (!sourceReady) return; // on ignore les événements de l'ancienne piste

  const st = store();
  const patch: Parameters<typeof st.patch>[0] = {
    position: s.currentTime,
    isPlaying: s.playing,
  };
  if (s.duration > 0) patch.duration = s.duration;
  // Dès que le lecteur donne un signe de vie, on arrête le spinner
  if (st.isLoading && (s.isLoaded || s.playing || s.currentTime > 0 || s.duration > 0)) {
    patch.isLoading = false;
    clearWatchdog();
  }
  st.patch(patch);

  if (s.didJustFinish && lastEndedToken !== loadToken) {
    lastEndedToken = loadToken;
    next(true);
  }
}

// ───────────────────────── Chargement d'une piste ─────────────────────────

function activateLockScreen(song: Song) {
  try {
    getPlayer().setActiveForLockScreen(true, {
      title: song.title,
      artist: song.artist,
      artworkUrl: song.thumbnail ?? undefined,
    });
  } catch (e) {
    // Normal dans Expo Go : il faut un development build (voir explications)
    console.warn('[audio] lock screen', e);
  }
}

/**
 * @param fromSkip true quand l'utilisateur appuie sur suivant/précédent : on attend qu'il ait
 *                 fini d'enchaîner les skips avant d'appeler l'API (une seule requête, pour la dernière piste).
 */
async function loadAndPlay(song: Song, fromSkip = false) {
  const token = ++loadToken;
  const p = getPlayer();
  sourceReady = false;
  abortCtl?.abort();          // annule la requête de la piste précédente
  clearWatchdog();
  try { p.pause(); } catch {}

  // L'interface affiche tout de suite la nouvelle piste
  store().patch({
    currentSong: song,
    isLoading: true,
    isPlaying: false,
    error: null,
    position: 0,
    duration: song.duration ?? 0,
  });

  if (fromSkip) {
    await sleep(SKIP_SETTLE_MS);
    if (token !== loadToken) return;
  }

  const ctl = new AbortController();
  abortCtl = ctl;
  let timedOut = false;
  const fetchTimer = setTimeout(() => { timedOut = true; ctl.abort(); }, FETCH_TIMEOUT_MS);

  try {
    // Même appel que l'ancienne version : /api/stream/{id} tout simple (pas de next_id / préchargement)
    const data = await apiFetch(`/api/stream/${encodeURIComponent(song.id)}`, { signal: ctl.signal });
    clearTimeout(fetchTimer);
    if (token !== loadToken) return; // une autre musique a été demandée entre-temps

    p.replace({ uri: data.url });
    sourceReady = true;
    p.play();
    store().patch({ isPlaying: true });
    activateLockScreen(song);

    // Garde-fou : si rien ne se charge au bout de 10 s, on arrête le spinner et on propose de réessayer
    watchdog = setTimeout(() => {
      if (token !== loadToken || !store().isLoading) return;
      try { getPlayer().pause(); } catch {}
      store().patch({ isLoading: false, isPlaying: false, error: 'Chargement trop long' });
      toast('Chargement trop long, appuie sur lecture pour réessayer');
    }, LOAD_TIMEOUT_MS);
  } catch (e: any) {
    clearTimeout(fetchTimer);
    if (token !== loadToken) return;
    const message = timedOut ? 'Le serveur ne répond pas' : (e?.message ?? 'Lecture impossible');
    store().patch({ isLoading: false, isPlaying: false, error: message });
    toast(message);
  }
}

// ───────────────────────── API publique ─────────────────────────

/** Lance une liste de lecture à partir de startIndex. */
export function playQueue(songs: Song[], startIndex = 0) {
  if (!songs.length) return;
  const i = Math.min(Math.max(startIndex, 0), songs.length - 1);

  let queue = songs;
  let index = i;
  if (store().shuffle) {
    queue = [songs[i], ...shuffled(songs.filter((_, k) => k !== i))];
    index = 0;
  }
  store().patch({ queue, originalQueue: songs, index });
  loadAndPlay(queue[index]);
}

/** Lecture aléatoire d'une liste. */
export function playShuffled(songs: Song[]) {
  if (!songs.length) return;
  store().patch({ shuffle: true });
  playQueue(songs, Math.floor(Math.random() * songs.length));
}

/** Clic sur une musique : la joue (dans le contexte de la liste), ou pause/reprise si c'est déjà elle. */
export function playSong(song: Song, context?: Song[]) {
  const st = store();
  // Même musique : pause/reprise. Sauf si le chargement précédent a échoué (error) → on relance.
  if (st.currentSong?.id === song.id && !st.error) {
    togglePlay();
    return;
  }
  if (context && context.length) {
    const idx = context.findIndex((s) => s.id === song.id);
    playQueue(context, idx >= 0 ? idx : 0);
    return;
  }
  playQueue([song], 0);
}

export function togglePlay() {
  const st = store();
  const p = getPlayer();
  if (!st.currentSong) return;
  if (st.error) { loadAndPlay(st.currentSong); return; }
  if (st.isLoading) return;
  // La source ne s'est jamais chargée (échec silencieux) : on relance au lieu de ne rien faire
  if (!p.playing && p.isLoaded === false) { loadAndPlay(st.currentSong); return; }

  if (p.playing) {
    p.pause();
    st.patch({ isPlaying: false });
  } else {
    if (st.duration > 0 && st.position >= st.duration - 0.5) {
      p.seekTo(0).catch(() => {});
    }
    p.play();
    st.patch({ isPlaying: true });
  }
}

function restart() {
  const p = getPlayer();
  p.seekTo(0).catch(() => {});
  p.play();
  store().patch({ isPlaying: true, position: 0 });
}

function stopAtEnd() {
  const p = getPlayer();
  p.pause();
  p.seekTo(0).catch(() => {});
  store().patch({ isPlaying: false, position: 0 });
}

export function next(fromEnd = false) {
  const { queue, index, repeat } = store();
  if (!queue.length) return;
  if (fromEnd && repeat === 'one') { restart(); return; }

  let ni = index + 1;
  if (ni >= queue.length) {
    if (repeat === 'all') ni = 0;
    else if (fromEnd) { stopAtEnd(); return; }
    else return; // dernier titre : rien après
  }
  if (queue.length === 1) { restart(); return; }

  store().patch({ index: ni });
  loadAndPlay(queue[ni], !fromEnd); // fin de piste = immédiat ; bouton suivant = on attend la fin des skips
}

export function previous() {
  const { queue, index, position } = store();
  if (!queue.length) return;
  // Règle des 3 secondes : on revient au début si la piste a déjà bien avancé
  if (position > 3 || index === 0) { seekTo(0); return; }
  store().patch({ index: index - 1 });
  loadAndPlay(queue[index - 1], true);
}

export function seekTo(seconds: number) {
  if (!store().currentSong) return;
  getPlayer().seekTo(Math.max(0, seconds)).catch(() => {});
  store().patch({ position: Math.max(0, seconds) });
}

export function toggleShuffle() {
  const st = store();
  if (!st.shuffle) {
    if (st.currentSong && st.queue.length) {
      const cur = st.queue[st.index] ?? st.currentSong;
      const rest = st.queue.filter((_, i) => i !== st.index);
      st.patch({ shuffle: true, queue: [cur, ...shuffled(rest)], index: 0 });
    } else {
      st.patch({ shuffle: true });
    }
  } else {
    const idx = st.originalQueue.findIndex((s) => s.id === st.currentSong?.id);
    st.patch({
      shuffle: false,
      queue: st.originalQueue,
      index: idx >= 0 ? idx : 0,
    });
  }
}

export function cycleRepeat() {
  const order = ['off', 'all', 'one'] as const;
  const cur = store().repeat;
  store().patch({ repeat: order[(order.indexOf(cur) + 1) % order.length] });
}

/** "Lire ensuite" */
export function playNext(songs: Song | Song[]) {
  const list = Array.isArray(songs) ? songs : [songs];
  const st = store();
  if (!st.currentSong) { playQueue(list, 0); return; }
  const queue = [...st.queue];
  queue.splice(st.index + 1, 0, ...list);
  st.patch({ queue, originalQueue: [...st.originalQueue, ...list] });
}

/** "Ajouter à la file d'attente" */
export function addToQueue(songs: Song | Song[]) {
  const list = Array.isArray(songs) ? songs : [songs];
  const st = store();
  if (!st.currentSong) { playQueue(list, 0); return; }
  st.patch({
    queue: [...st.queue, ...list],
    originalQueue: [...st.originalQueue, ...list],
  });
}
