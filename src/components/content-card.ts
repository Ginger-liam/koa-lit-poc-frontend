import { html, css, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("content-card")
export class ContentCard extends LitElement {
  @property({ type: String })
  title = "";

  render() {
    return html`
    <div>
      <h1>${this.title}</h1>
    </div>
    `;
  }
}
