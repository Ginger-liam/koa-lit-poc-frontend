import type { User } from '../types/user';
import { getUser, updateFavorites } from '../services/user-service';

export type UserListener = () => void;

class UserStoreImpl {
  private user: User | null = null;
  private listeners = new Set<UserListener>();
  private persistTimeout: number | null = null;

  async init(userId: number) {
    this.user = await getUser(userId);
    this.notify();
  }

  subscribe(fn: UserListener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getSnapshot(): User | null {
    return this.user;
  }

  isFavorite(vkmId: number): boolean {
    return !!this.user?.favorites?.includes(vkmId);
  }

  setFavorites(favorites: number[]) {
    if (!this.user) return;
    this.user = { ...this.user, favorites: [...favorites] };
    this.schedulePersist();
    this.notify();
  }

  toggleFavorite(vkmId: number) {
    if (!this.user) return;
    const favs = new Set(this.user.favorites ?? []);
    if (favs.has(vkmId)) favs.delete(vkmId);
    else favs.add(vkmId);
    this.setFavorites(Array.from(favs));
  }

  private schedulePersist() {
    if (!this.user) return;
    if (this.persistTimeout) window.clearTimeout(this.persistTimeout);
    this.persistTimeout = window.setTimeout(async () => {
      if (!this.user) return;
      try {
        await updateFavorites(this.user.id, this.user.favorites);
      } catch (e) {
        // Rollback not implemented for simplicity; surface error for now
        console.error('Failed to persist favorites', e);
      }
    }, 300);
  }

  private notify() {
    for (const fn of Array.from(this.listeners)) {
      try {
        fn();
      } catch (e) {
        console.error(e);
      }
    }
  }
}

export const userStore = new UserStoreImpl();
