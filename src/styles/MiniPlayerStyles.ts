import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 10,
    right: 10,
    backgroundColor: '#212121',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: '#333',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  image: { width: 45, height: 45, borderRadius: 5, backgroundColor: '#333' },
  textContainer: { flex: 1 },
  title: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  artist: { color: '#aaa', fontSize: 12 },
  playButton: { padding: 10, backgroundColor: '#1db954', borderRadius: 25 },
  playIcon: { fontSize: 16, color: '#000', fontWeight: 'bold' }
});