import { html, css, LitElement, render as litRender, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { VKM } from '../types/vkm';
import '@vaadin/dialog';

@customElement('content-modal')
export class ContentModal extends LitElement {
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: Object }) vkm?: VKM;

  static styles = css`
    :host {
      display: contents;
    }
    .dialog-content {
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
      align-items: flex-start;
      justify-content: space-between;
      column-gap: 0.75rem;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid #e5e7eb;
    }
    .title {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 600;
      flex: 1 1 auto;
    }
    .body {
      padding: 1rem 1.25rem 1.25rem;
      display: grid;
      gap: 0.75rem;
    }
    .close-btn {
      width: 2rem;
      height: 2rem;
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border: none;
      background: none;
      color: inherit;
    }
  `;

  private _dialog?: HTMLElement;

  firstUpdated(): void {
    this._setupRenderer();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('vkm') || changed.has('open')) {
      (this._dialog as any)?.requestContentUpdate?.();
    }
  }

  private _setupRenderer() {
    const dialog = this.renderRoot.querySelector('vaadin-dialog') as any;
    this._dialog = dialog;
    if (!dialog) return;
    dialog.renderer = (root: HTMLElement) => {
      litRender(this._dialogTemplate(), root);
    };
    dialog.closeOnEsc = true;
    dialog.closeOnOutsideClick = true;
    dialog.requestContentUpdate?.();
  }

  openWith(vkm: VKM) {
    this.vkm = vkm;
    this.open = true;
  }

  close() {
    this.open = false;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  render() {
    const v = this.vkm;
    return html`
      <vaadin-dialog
        .opened=${this.open}
        @opened-changed=${(e: CustomEvent) => {
          // When user closes via ESC or outside click, sync and emit close
          const opened = (e as any).detail.value;
          if (!opened && this.open) this.close();
        }}
      ></vaadin-dialog>
    `;
  }

  private _dialogTemplate() {
    const v = this.vkm;
    return html`
      <article
        class="dialog-content"
        role="dialog"
        aria-modal="true"
        aria-label=${v?.name ?? 'VKM details'}
      >
        <header class="header">
          <h2 class="title">${v?.name ?? 'Details'}</h2>
          <button class="close-btn" @click=${() => this.close()} aria-label="Close">✕</button>
        </header>
        <section class="body">
          ${v?.shortdescription
            ? html`<p><strong>Short:</strong> ${v.shortdescription}</p>`
            : nothing}
          ${v?.description ? html`<p><strong>Description:</strong> ${v.description}</p>` : nothing}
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
    `;
  }
}
