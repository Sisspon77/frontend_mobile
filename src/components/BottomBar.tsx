import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MiniPlayer from './MiniPlayer';
import { usePlayerStore } from '../store/playerStore';
import { TAB_BAR_HEIGHT } from '../constants/layout';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TABS: { key: string; label: string; icon: IconName; iconActive: IconName }[] = [
  { key: 'home', label: 'Accueil', icon: 'home-outline', iconActive: 'home' },
  { key: 'search', label: 'Rechercher', icon: 'search-outline', iconActive: 'search' },
  { key: 'library', label: 'Bibliothèque', icon: 'library-outline', iconActive: 'library' },
  { key: 'settings', label: 'Paramètres', icon: 'settings-outline', iconActive: 'settings' },
];

/**
 * Barre du bas GLOBALE : mini-lecteur + onglets.
 * Elle est affichée une seule fois, au-dessus de TOUS les écrans (accueil, album, artiste, likés…),
 * donc le lecteur et le menu sont toujours visibles et correctement placés.
 */
export default function BottomBar() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const hasSong = usePlayerStore((s) => !!s.currentSong);
  const lastTab = useRef('home');
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const currentTab = TABS.find((t) => pathname === `/${t.key}`)?.key;
  if (currentTab) lastTab.current = currentTab; // sur un album/artiste, on garde l'onglet d'origine en surbrillance

  const hidden = pathname === '/' || pathname === '/player' || keyboardOpen;
  if (hidden) return null;

  const goTo = (key: string) => {
    if (currentTab === key) return;
    if (!currentTab) {
      // On est sur un écran empilé (album, artiste, likés) : on revient d'abord à la racine
      try { router.dismissAll(); } catch {}
    }
    router.navigate(`/${key}` as any);
  };

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {hasSong && <MiniPlayer />}
      <View style={[styles.tabBar, { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]}>
        {TABS.map((t) => {
          const active = lastTab.current === t.key;
          return (
            <TouchableOpacity key={t.key} style={styles.tab} onPress={() => goTo(t.key)} activeOpacity={0.7}>
              <Ionicons name={active ? t.iconActive : t.icon} size={24} color={active ? '#fff' : '#888'} />
              <Text style={[styles.label, { color: active ? '#fff' : '#888' }]} numberOfLines={1}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#121212',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#2a2a2a',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '600' },
});
