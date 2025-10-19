import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { VKM } from '../types/vkm';
import './content-card';

@customElement('card-section')
export class CardSection extends LitElement {
  @property({ type: Array }) vkms?: VKM[];

  static styles = css`
    .cards-grid {
      display: grid;
      gap: 1.5rem;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    }
  `;

  render() {
    return html`
      ${this.vkms?.length === 0
        ? html`<p>Geen resultaten gevonden.</p>`
        : html`
            <div class="cards-grid">
              ${this.vkms?.map((vkm) => html` <content-card .vkm=${vkm}></content-card> `)}
            </div>
          `}
    `;
  }
}
