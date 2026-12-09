import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    // ✅ On enlève position absolute et bottom: 20
    backgroundColor: '#212121',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingBottom: 25, // ✅ On ajoute un espace en bas pour la barre de navigation du téléphone
    borderRadius: 0,   // On peut mettre 0 pour faire une vraie barre de lecteur
    gap: 10,
    borderTopWidth: 1, // Une bordure en haut au lieu de partout
    borderColor: '#333',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
    width: '100%', // Prend toute la largeur de l'écran
  },
  image: { width: 45, height: 45, borderRadius: 5, backgroundColor: '#333' },
  textContainer: { flex: 1 },
  title: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  artist: { color: '#aaa', fontSize: 12 },
  playButton: { padding: 10, backgroundColor: '#1db954', borderRadius: 25 },
  playIcon: { fontSize: 16, color: '#000', fontWeight: 'bold' }
});