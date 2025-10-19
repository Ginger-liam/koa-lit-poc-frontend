import { html, css, LitElement } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import '../components/content-card';
import '../components/card-section';
import { VKM } from '../types/vkm';
import { getVKMs } from '../services/api-service';

@customElement('home-page')
export class HomePage extends LitElement {
  @state() private vkms?: VKM[];
  @state() private error?: string;
  @state() private loading = true;

  static styles = css`
    .container {
      display: grid;
      gap: 1.5rem;
    }

    .status {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #e5e7eb;
    }

    .status.error {
      color: #fecaca; /* light red */
    }

    .spinner {
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid rgba(255, 255, 255, 0.2);
      border-top-color: #ffffff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .retry {
      background: none;
      color: inherit;
      border: 1px solid currentColor;
      border-radius: 6px;
      padding: 0.25rem 0.5rem;
      cursor: pointer;
    }
  `;

  async firstUpdated() {
    await this.load();
  }

  private async load() {
    this.loading = true;
    this.error = undefined;
    try {
      const data = await getVKMs();
      // Sort newest first; if a createdAt field exists later, switch to that.
      this.vkms = [...data].sort((a, b) => (b.id as number) - (a.id as number));
    } catch (err) {
      this.error = (err as Error).message || 'Failed to load VKMs';
    } finally {
      this.loading = false;
    }
  }

  render() {
    if (this.loading) {
      return html`
        <div class="container">
          <div class="status" role="status" aria-live="polite">
            <div class="spinner" aria-hidden="true"></div>
            <span>Loading VKMs…</span>
          </div>
        </div>
      `;
    }

    if (this.error) {
      return html`
        <div class="container">
          <div class="status error">
            <span>Failed to load VKMs: ${this.error}</span>
            <button class="retry" @click=${this.load}>Retry</button>
          </div>
        </div>
      `;
    }

    return html`
      <div class="container">
        <card-section .vkms=${this.vkms}></card-section>
      </div>
    `;
  }
}
