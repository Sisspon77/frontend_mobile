import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { apiFetch } from '../api/client';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreatePlaylistModal({ visible, onClose, onSuccess }: Props) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      await apiFetch('/api/library/playlists', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim() })
      });
      setName('');
      onSuccess();
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Nouvelle playlist</Text>
          <TextInput
            style={styles.input}
            placeholder="Nom de la playlist"
            placeholderTextColor="#888"
            value={name}
            onChangeText={setName}
            autoFocus
          />
          <View style={styles.actions}>
            <TouchableOpacity onPress={onClose} style={styles.btnCancel}>
              <Text style={styles.btnTextCancel}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleCreate} style={styles.btnCreate} disabled={loading}>
              {loading ? <ActivityIndicator color="#000" size="small" /> : <Text style={styles.btnTextCreate}>Créer</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#212121', borderRadius: 12, padding: 20 },
  title: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  input: { backgroundColor: '#121212', color: '#fff', padding: 15, borderRadius: 8, marginBottom: 20 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  btnCancel: { padding: 10 },
  btnTextCancel: { color: '#aaa', fontWeight: 'bold' },
  btnCreate: { backgroundColor: '#1db954', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  btnTextCreate: { color: '#000', fontWeight: 'bold' }
});