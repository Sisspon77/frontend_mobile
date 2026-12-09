import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030303' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, marginTop: 30 },
  greeting: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#e94560', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  logoutText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  sectionTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginLeft: 20, marginBottom: 15, marginTop: 30 },
  card: { width: 140 },
  cardImage: { width: 140, height: 140, borderRadius: 8, backgroundColor: '#212121' },
  cardTitle: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 8 },
  cardArtist: { color: '#aaa', fontSize: 12, marginTop: 2 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 15, gap: 10 },
  moodCard: { backgroundColor: '#212121', width: '47%', padding: 20, borderRadius: 8, marginBottom: 10 },
  moodText: { color: '#fff', fontWeight: 'bold' },
  scrollPadding: { height: 20 } // ✅ On réduit à 20 car la barre ne cache plus le contenu
});