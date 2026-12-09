import { Platform } from 'react-native';
import Constants from 'expo-constants';

const API_PORT = 8080;

// Utilisé uniquement quand l'app est installée (APK) sans serveur Metro :
// mets ici l'IP de ton PC (ipconfig → "Adresse IPv4").
const FALLBACK_HOST = '192.168.100.3';

/**
 * En développement (Expo / dev client), l'IP du PC est détectée automatiquement
 * grâce à l'adresse du serveur Metro : plus besoin de la changer à la main.
 */
function resolveHost(): string {
  const hostUri: string | undefined =
    Constants.expoConfig?.hostUri ?? (Constants as any).expoGoConfig?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split(':')[0];
    // Émulateur Android : "localhost" désigne l'émulateur lui-même, le PC est 10.0.2.2
    if ((host === 'localhost' || host === '127.0.0.1') && Platform.OS === 'android') {
      return '10.0.2.2';
    }
    return host;
  }
  return FALLBACK_HOST;
}

export const API_BASE = `http://${resolveHost()}:${API_PORT}`;

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE}${endpoint}`;
  const hasBody = options.body != null;

  const merged = {
    ...options,
    headers: {
      ...(hasBody && { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  };

  const response = await fetch(url, merged);

  if (!response.ok) {
    let message = `Erreur ${response.status}`;
    try {
      const data = await response.json();
      message = data.detail || data.error?.message || message;
    } catch (e) {}
    throw new Error(message);
  }

  return response.json();
}
