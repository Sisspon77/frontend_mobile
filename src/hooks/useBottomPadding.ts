import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/playerStore';
import { TAB_BAR_HEIGHT, MINI_PLAYER_HEIGHT } from '../constants/layout';

/** Hauteur occupée en bas de l'écran par la barre d'onglets (+ le mini-lecteur s'il y a une musique). */
export function useBottomBarHeight() {
  const insets = useSafeAreaInsets();
  const hasSong = usePlayerStore((s) => !!s.currentSong);
  return TAB_BAR_HEIGHT + insets.bottom + (hasSong ? MINI_PLAYER_HEIGHT : 0);
}

/** Espace à laisser en bas d'un ScrollView / FlatList pour que le contenu ne passe pas sous la barre. */
export function useBottomPadding() {
  return useBottomBarHeight() + 24;
}
