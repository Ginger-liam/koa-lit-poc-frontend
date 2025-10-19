import { html, css, LitElement } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { VKM } from '../types/vkm';
import { userStore } from '../state/user-store';
import './content-modal';

@customElement('content-card')
export class ContentCard extends LitElement {
  @property({ type: Object }) vkm?: VKM;
  @state() private isFavorited = false;
  private unsubscribe?: () => void;

  static styles = css`
    :host {
      display: block; /* ensure each card is a block-level grid item */
      box-sizing: border-box;
    }

    .content-card {
      background-color: #6b7484;
      border-radius: 1rem;
      padding: 1rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      /* Ensure all cards are the same height regardless of content */
      height: var(--content-card-height, 260px);
      overflow: hidden;
    }

    .content-card:hover {
      background-color: #848fa3;
    }

    .content-card p,
    h1 {
      margin: 0;
    }

    .card-header {
      display: flex;
      align-items: flex-start; /* top-align so multi-line titles don't misalign */
      justify-content: space-between;
      column-gap: 0.75rem;
    }

    .favorite-button {
      width: 2rem;
      height: 2rem;
      flex: 0 0 auto; /* prevent shrinking/growing */
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      background: none;
      color: inherit;
      border: none;
      padding: 0;
      outline: inherit;
    }

    .favorite-button svg {
      width: 1.25rem;
      height: 1.25rem;
      display: block;
      pointer-events: none; /* click lands on the button */
    }

    /* Title: single-line ellipsis */
    .title {
      font-size: 1.125rem;
      font-weight: 600;
      margin: 0;
      flex: 1 1 auto; /* let title take space, keep button fixed */
      /* Allow wrapping for long titles */
      white-space: normal;
      overflow-wrap: anywhere;
      word-break: break-word;
    }

    /* Description: clamp to 3 lines with ellipsis */
    .description {
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      margin: 0;
      flex: 1; /* take remaining space to keep cards balanced */
    }

    /* Location: single-line ellipsis */
    .location {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      opacity: 0.85;
      margin: 0;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribe = userStore.subscribe(() => {
      this.isFavorited = this.vkm?.id != null ? userStore.isFavorite(this.vkm.id) : false;
      this.requestUpdate();
    });
    // Initialize once in case the user is already loaded
    this.isFavorited = this.vkm?.id != null ? userStore.isFavorite(this.vkm.id) : false;
  }

  disconnectedCallback(): void {
    this.unsubscribe?.();
    super.disconnectedCallback();
  }

  private _setFavorite(e: Event) {
    e.stopPropagation();
    if (this.vkm?.id == null) return;
    userStore.toggleFavorite(this.vkm.id);
  }

  private _openDetails = () => {
    if (!this.vkm) return;
    let modal = document.querySelector('content-modal') as any;
    if (!modal) {
      modal = document.createElement('content-modal');
      document.body.appendChild(modal);
    }
    modal.openWith(this.vkm);
  };

  render() {
    return html`
      <div class="content-card" @click=${this._openDetails}>
        <div class="card-header">
          <h1 class="title">${this.vkm?.name}</h1>
          <button class="favorite-button" @click="${this._setFavorite}">
            ${this.isFavorited
              ? html`<svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  class="size-6"
                >
                  <path
                    fill-rule="evenodd"
                    d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                    clip-rule="evenodd"
                  />
                </svg> `
              : html`<svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="size-6"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
                  />
                </svg> `}
          </button>
        </div>
        <p class="description">${this.vkm?.description}</p>
        <p class="location">${this.vkm?.location}</p>
      </div>
    `;
  }
}
