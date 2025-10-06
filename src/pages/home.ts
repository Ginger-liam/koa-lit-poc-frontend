import { html, css, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import "../components/content-card";

@customElement("home-page")
export class HomePage extends LitElement {
  render() {
    return html`
    <div>
      <h1>This is the home page</h1>
      <content-card title="this is a test title"></content-card>
    </div>
    `;
  }
}
