import { html, css, LitElement } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "../components/content-card";
import { VKM } from "../types/vkm";
import { getVKMById } from "../services/api-service";

@customElement("home-page")
export class HomePage extends LitElement {
  @state() private vkm?: VKM;
  @state() private error?: string;
  @state() private loading = true;

  async firstUpdated() {
    try {
      this.vkm = await getVKMById(1);
    } catch (err) {
      this.error = (err as Error).message;
    } finally {
      this.loading = false;
    }
  }

  render() {
    return html`
    <div>
      <content-card .vkm=${this.vkm}></content-card>
    </div>
    `;
  }
}
