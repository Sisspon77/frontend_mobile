import { Tabs } from 'expo-router';

// La barre d'onglets native est masquée : c'est <BottomBar /> (dans app/_layout.tsx)
// qui affiche les onglets + le mini-lecteur sur tous les écrans.
export default function TabLayout() {
  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="search" />
      <Tabs.Screen name="library" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
