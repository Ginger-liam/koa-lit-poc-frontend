import { html, css, LitElement } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { VKM } from '../types/vkm';
import { getVKMs } from '../services/api-service';
import { userStore } from '../state/user-store';
import '../components/content-modal';

@customElement('favorites-page')
export class FavoritesPage extends LitElement {
  @state() private vkms?: VKM[];
  @state() private filtered?: VKM[];
  @state() private error?: string;
  @state() private loading = true;
  private unsubscribe?: () => void;

  static styles = css`
    .container {
      display: grid;
      gap: 1rem;
    }

    .status {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #e5e7eb;
    }

    .status.error {
      color: #fecaca;
    }

    .list {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0 10px;
    }

    .row {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: start;
      background: rgba(148, 163, 184, 0.1);
      border-radius: 10px;
      padding: 0.9rem 1rem;
    }

    .name {
      font-weight: 600;
      margin: 0;
    }
    .meta {
      opacity: 0.9;
      margin: 0.25rem 0 0;
    }

    .empty {
      opacity: 0.9;
    }

    .actions {
      display: inline-flex;
      gap: 0.5rem;
      align-self: center;
    }

    .btn {
      background: transparent;
      color: #cbd5e1;
      border: 1px solid #94a3b8;
      border-radius: 8px;
      padding: 0.35rem 0.7rem;
      cursor: pointer;
    }

    .btn:hover {
      background: rgba(148, 163, 184, 0.15);
    }
    .btn.danger {
      border-color: #fca5a5;
      color: #fecaca;
    }
    .btn.danger:hover {
      background: rgba(252, 165, 165, 0.15);
    }
  `;

  async firstUpdated() {
    await this.load();
    // keep in sync with favorites changes elsewhere
    this.unsubscribe = userStore.subscribe(() => this.recompute());
  }

  disconnectedCallback(): void {
    this.unsubscribe?.();
    super.disconnectedCallback();
  }

  private async load() {
    this.loading = true;
    this.error = undefined;
    try {
      const data = await getVKMs();
      this.vkms = [...data].sort((a, b) => (b.id as number) - (a.id as number));
      this.recompute();
    } catch (err) {
      this.error = (err as Error).message || 'Failed to load favorites';
    } finally {
      this.loading = false;
    }
  }

  private recompute() {
    const all = this.vkms ?? [];
    const favIds = userStore.getSnapshot()?.favorites ?? [];
    this.filtered = all.filter((v) => favIds.includes(v.id as unknown as number));
  }

  private openDetails(v: VKM) {
    let modal = document.querySelector('content-modal') as any;
    if (!modal) {
      modal = document.createElement('content-modal');
      document.body.appendChild(modal);
    }
    modal.openWith(v);
  }

  private removeFavorite(v: VKM) {
    if (v?.id == null) return;
    userStore.toggleFavorite(v.id as unknown as number);
    // recompute immediately for responsiveness
    this.recompute();
  }

  render() {
    if (this.loading) {
      return html`<div class="container">
        <div class="status" role="status">Loading favorites…</div>
      </div>`;
    }
    if (this.error) {
      return html`<div class="container"><div class="status error">${this.error}</div></div>`;
    }
    const items = this.filtered ?? [];
    return html`
      <div class="container">
        ${items.length === 0
          ? html`<p class="empty">No favorites yet.</p>`
          : html`${items.map(
              (v) => html`
                <div class="row">
                  <div>
                    <p class="name">${v.name}</p>
                    <p class="meta">${v.location} • ${v.level ?? ''}</p>
                  </div>
                  <div class="actions">
                    <button class="btn" @click=${() => this.openDetails(v)}>View</button>
                    <button class="btn danger" @click=${() => this.removeFavorite(v)}>
                      Remove
                    </button>
                  </div>
                </div>
              `
            )}`}
      </div>
    `;
  }
}
