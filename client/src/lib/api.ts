import { WorkoutLog } from '../data/types';
import { API_URL } from './config';
import { RemoteSettings, User } from './state';

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`Server answered ${status}`);
  }
}

const TIMEOUT_MS = 15_000;

const request = async <T>(method: string, path: string, token: string | null, body?: unknown): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}/api${path}`, {
      method,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      ...(body !== undefined && { body: JSON.stringify(body) })
    });
    if (!res.ok) throw new ApiError(res.status);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

export const api = {
  googleLogin: (idToken: string) => request<{ token: string; user: User }>('POST', '/auth/google', null, { idToken }),
  getMe: (token: string) => request<{ user: User; profile: RemoteSettings | null; token: string }>('GET', '/me', token),
  putProfile: (token: string, profile: RemoteSettings) => request('PUT', '/me/profile', token, profile),
  deleteMe: (token: string) => request('DELETE', '/me', token),
  getWorkouts: (token: string) => request<{ workouts: WorkoutLog[] }>('GET', '/me/workouts', token),
  postWorkouts: (token: string, workouts: WorkoutLog[]) => request('POST', '/me/workouts', token, { workouts })
};
