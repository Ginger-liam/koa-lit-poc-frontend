import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { VKM } from '../types/vkm';

@customElement('card-section')
export class ContentModal extends LitElement {
  @property({ type: Object }) vkm?: VKM;

  render() {
    return html`
      <div class="content-modal">
        <h1>Test</h1>
      </div>
    `;
  }
}
