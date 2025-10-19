import { html, css, LitElement, CSSResultGroup } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import '../components/create-vkm-modal';

@customElement('app-header')
export class AppHeader extends LitElement {
  static styles = css`
    :host {
      display: block;
      position: sticky;
      top: max(0px, env(safe-area-inset-top));
      z-index: 100;
      width: min(1080px, 100%);
      margin: 0 auto 2rem;
      padding: 1rem 1.25rem;
      border-radius: 1rem;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(18px);
      box-shadow: 0 18px 48px rgba(15, 23, 42, 0.35);
    }

    .container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .brand {
      font-size: clamp(1.1rem, 2vw + 0.5rem, 1.5rem);
      font-weight: 700;
      color: #fff;
      text-decoration: none;
      letter-spacing: 0.01em;
    }

    nav {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    nav a {
      color: rgba(255, 255, 255, 0.82);
      font-weight: 600;
      text-decoration: none;
      padding: 0.55rem 1rem;
      border-radius: 999px;
      transition: background 120ms ease, color 120ms ease;
    }

    nav a:hover,
    nav a:focus-visible {
      background: rgba(99, 102, 241, 0.24);
      color: #fff;
    }

    @media (max-width: 640px) {
      :host {
        padding: 0.9rem 1rem;
      }
      nav {
        width: 100%;
        justify-content: space-between;
        border-top: 1px solid rgba(148, 163, 184, 0.2);
        padding-top: 0.75rem;
      }
    }

    .cta {
      border: 1px solid #6366f1;
      background: #6366f1;
      color: #fff;
      border-radius: 999px;
      padding: 0.55rem 1rem;
      font-weight: 600;
      cursor: pointer;
    }
  `;

  render() {
    return html`
      <header class="container">
        <a class="brand" href="/">My App</a>
        <nav>
          <a href="/">Home</a>
          <a href="/favorites">Favorites</a>
          <a href="/about">About</a>
          <button class="cta" @click=${this.openCreate}>Create VKM</button>
        </nav>
      </header>
      <create-vkm-modal @vkm:created=${this.handleCreated}></create-vkm-modal>
    `;
  }

  private openCreate = () => {
    const modal = this.renderRoot.querySelector('create-vkm-modal') as any;
    modal?.openModal();
  };

  private handleCreated = (e: CustomEvent) => {
    // Optionally, you could dispatch a global event so pages can refresh
    // window.dispatchEvent(new CustomEvent('vkm:created', { detail: e.detail }));
  };
}
