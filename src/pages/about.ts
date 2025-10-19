import { html, css, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("about-page")
export class AboutPage extends LitElement {
  render() {
    return html`
    <div>
      <h1>This is the about page</h1>
    </div>
    `;
  }
}
