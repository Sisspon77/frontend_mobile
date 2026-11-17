// ⚠️ REMPLACE PAR L'IP DE TON PC (visible dans le terminal Expo, ex: 192.168.100.3)
const API_BASE = "http://192.168.100.3:8080"; 

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE}${endpoint}`;
  const hasBody = options.body != null;

  const merged = {
    ...options,
    headers: {
      ...(hasBody && { "Content-Type": "application/json" }),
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