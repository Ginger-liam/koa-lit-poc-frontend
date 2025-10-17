import { html, css, LitElement, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { VKM } from '../types/vkm';

@customElement('content-modal')
export class ContentModal extends LitElement {
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: Object }) vkm?: VKM;

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      display: none;
      z-index: 1000;
    }

    :host([open]) {
      display: block;
    }

    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
    }

    .dialog {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #ffffff;
      color: #111827;
      width: min(720px, 92vw);
      max-height: 85vh;
      border-radius: 12px;
      overflow: auto;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .title {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .body {
      padding: 1rem 1.25rem 1.25rem;
      display: grid;
      gap: 0.75rem;
    }

    .close-btn {
      width: 2rem;
      height: 2rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border: none;
      background: none;
      color: inherit;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('keydown', this.onKeyDown);
  }

  disconnectedCallback(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    super.disconnectedCallback();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.open) return;
    if (e.key === 'Escape') this.close();
  };

  private onBackdropClick = () => this.close();
  private stop = (e: Event) => e.stopPropagation();

  openWith(vkm: VKM) {
    this.vkm = vkm;
    this.open = true;
  }

  close() {
    this.open = false;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  render() {
    if (!this.open) return nothing;
    const v = this.vkm;
    return html`
      <div class="backdrop" @click=${this.onBackdropClick}>
        <article
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-label=${v?.name ?? 'VKM details'}
          @click=${this.stop}
        >
          <header class="header">
            <h2 class="title">${v?.name ?? 'Details'}</h2>
            <button class="close-btn" @click=${this.close} aria-label="Close">✕</button>
          </header>
          <section class="body">
            ${v?.shortdescription
              ? html`<p><strong>Short:</strong> ${v.shortdescription}</p>`
              : nothing}
            ${v?.description
              ? html`<p><strong>Description:</strong> ${v.description}</p>`
              : nothing}
            ${v?.content ? html`<p><strong>Content:</strong> ${v.content}</p>` : nothing}
            ${v?.location ? html`<p><strong>Location:</strong> ${v.location}</p>` : nothing}
            ${v?.studycredit != null
              ? html`<p><strong>Study credit:</strong> ${v.studycredit}</p>`
              : nothing}
            ${v?.level ? html`<p><strong>Level:</strong> ${v.level}</p>` : nothing}
            ${v?.learningoutcomes
              ? html`<p><strong>Learning outcomes:</strong> ${v.learningoutcomes}</p>`
              : nothing}
          </section>
        </article>
      </div>
    `;
  }
}
