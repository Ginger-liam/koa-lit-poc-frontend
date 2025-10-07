import { html, css, LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";
import "../components/content-card";
import "../components/card-section";
import { VKM } from "../types/vkm";
import { getVKMs } from "../services/api-service";

@customElement("home-page")
export class HomePage extends LitElement {
  @state() private vkms?: VKM[];
  @state() private error?: string;
  @state() private loading = true;

  async firstUpdated() {
    try {
      this.vkms = await getVKMs();
      console.log(this.vkms);
      console.log("called");
    } catch (err) {
      this.error = (err as Error).message;
    } finally {
      this.loading = false;
    }
  }

  render() {
    return html`
    <div>
      <card-section .vkms=${this.vkms}></card-section>
    </div>
    `;
  }
}
