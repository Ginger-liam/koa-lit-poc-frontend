import { html, css, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { getVKMById } from "../services/api-service";
import { VKM } from "../types/vkm";

@customElement("content-card")
export class ContentCard extends LitElement {
  @property({ type: Object }) vkm?: VKM;

  render() {
    return html`
    <div>
      <h1>${this.vkm?.name}</h1>
    </div>
    `;
  }
}
