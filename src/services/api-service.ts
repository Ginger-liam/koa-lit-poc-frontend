import type { VKM } from '../types/vkm';

const TOKEN: string | undefined = import.meta.env.VITE_API_TOKEN;
const BASE_URL: string | undefined = import.meta.env.VITE_API_BASE;

// Simple authenticated fetch
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const url = BASE_URL + path;

  const headers = new Headers(init.headers ?? {});
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (TOKEN && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${TOKEN}`);
  }

  return fetch(url, { ...init, headers });
}

// VKMs API
export async function getVKMs(): Promise<VKM[]> {
  const res = await apiFetch('/vkms');
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GET /vkms failed: ${res.status} ${res.statusText} ${text}`.trim());
  }
  return res.json() as Promise<VKM[]>;
}

export type CreateVKMInput = {
  name: string;
  shortdescription?: string;
  description: string;
  content?: string;
  studycredit: number;
  location: string;
  contact_id?: number;
  level: string;
  learningoutcomes: string;
};

export async function createVKM(input: CreateVKMInput): Promise<VKM> {
  const res = await apiFetch('/vkms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`POST /vkms failed: ${res.status} ${res.statusText} ${text}`.trim());
  }
  return res.json() as Promise<VKM>;
}
