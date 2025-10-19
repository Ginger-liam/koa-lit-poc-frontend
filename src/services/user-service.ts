import type { User } from '../types/user';
import { apiFetch } from './api-service';

export async function getUser(userId: number): Promise<User> {
  const res = await apiFetch(`/users/${userId}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GET /users/${userId} failed: ${res.status} ${res.statusText} ${text}`.trim());
  }
  return res.json() as Promise<User>;
}

// Updates just the favorites array; handles 200 OK with JSON or 204 No Content
export async function updateFavorites(userId: number, favorites: number[]): Promise<User | void> {
  const res = await apiFetch(`/users/${userId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ favorites }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `PATCH /users/${userId} failed: ${res.status} ${res.statusText} ${text}`.trim()
    );
  }

  if (res.status === 204) return; // No Content
  return res.json().catch(() => undefined);
}
