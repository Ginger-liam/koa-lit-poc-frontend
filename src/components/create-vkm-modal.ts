import { html, css, LitElement, nothing, render as litRender } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { VKM } from '../types/vkm';
import { createVKM, type CreateVKMInput } from '../services/api-service';
import { showToast } from '../utils/toast';
import '@vaadin/dialog';

@customElement('create-vkm-modal')
export class CreateVkmModal extends LitElement {
  @property({ type: Boolean, reflect: true }) open = false;

  @state() private formData: Partial<CreateVKMInput> = {};
  @state() private errors: Record<string, string> = {};
  @state() private submitting = false;
  @state() private submitError?: string;

  static styles = css`
    :host {
      display: contents;
    }

    .dialog-content {
      background: #fff;
      color: #111;
      width: min(640px, 90vw);
      max-height: 85vh;
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .close-btn {
      border: none;
      background: none;
      color: #6b7280;
      font-size: 1.25rem;
      cursor: pointer;
      transition: color 0.2s;
    }
    .close-btn:hover {
      color: #111827;
    }

    .body {
      padding: 1.25rem 1.5rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    label {
      font-weight: 500;
      font-size: 0.9rem;
      color: #374151;
      margin-bottom: 0.25rem;
      display: block;
    }

    input,
    textarea {
      width: 100%;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 0.6rem 0.75rem;
      font: inherit;
      color: #111827;
      background: #f9fafb;
      transition: border-color 0.2s, background 0.2s;
    }

    input:focus,
    textarea:focus {
      outline: none;
      border-color: #6366f1;
      background: #fff;
    }

    textarea {
      min-height: 100px;
      resize: vertical;
    }

    .error {
      color: #dc2626;
      font-size: 0.8rem;
      margin-top: 0.25rem;
    }

    .grid-2 {
      display: grid;
      gap: 1rem;
    }

    @media (min-width: 600px) {
      .grid-2 {
        grid-template-columns: 1fr 1fr;
      }
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
    }

    .btn {
      border: 1px solid #d1d5db;
      background: #fff;
      color: #111827;
      border-radius: 8px;
      padding: 0.5rem 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s, border-color 0.2s;
    }

    .btn:hover {
      background: #f3f4f6;
    }

    .btn.primary {
      background: #4f46e5;
      border-color: #4f46e5;
      color: #fff;
    }

    .btn.primary:hover {
      background: #4338ca;
    }

    .btn[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `;

  private _dialog?: HTMLElement;

  firstUpdated(): void {
    this._setupRenderer();
  }

  updated(changed: Map<string, unknown>): void {
    if (
      changed.has('open') ||
      changed.has('formData') ||
      changed.has('errors') ||
      changed.has('submitting') ||
      changed.has('submitError')
    ) {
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
  }

  private close = () => {
    if (this.submitting) return;
    this.open = false;
    this.formData = {};
    this.errors = {};
    this.submitError = undefined;
  };

  openModal() {
    this.open = true;
  }

  private onInput = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    const key = target.name as keyof CreateVKMInput;
    const value =
      target.type === 'number'
        ? target.value === ''
          ? undefined
          : Number(target.value)
        : target.value;
    this.formData = { ...this.formData, [key]: value };
    if (this.errors[key as string]) {
      const newErrors = { ...this.errors };
      delete newErrors[key as string];
      this.errors = newErrors;
    }
  };

  private validate = (): boolean => {
    const errs: Record<string, string> = {};
    const f = this.formData;
    if (!f?.name?.trim()) errs.name = 'Name is required';
    if (!f?.description?.trim()) errs.description = 'Description is required';
    if (f?.studycredit == null || Number.isNaN(f.studycredit))
      errs.studycredit = 'Study credit is required';
    if (!f?.location?.trim()) errs.location = 'Location is required';
    if (!f?.level?.trim()) errs.level = 'Level is required';
    if (!f?.learningoutcomes?.trim()) errs.learningoutcomes = 'Learning outcomes are required';
    this.errors = errs;
    return Object.keys(errs).length === 0;
  };

  private submit = async () => {
    if (!this.validate()) return;
    this.submitting = true;
    this.submitError = undefined;
    try {
      const created = await createVKM(this.formData as CreateVKMInput);
      this.dispatchEvent(
        new CustomEvent<VKM>('vkm:created', { detail: created, bubbles: true, composed: true })
      );
      this.close();
      showToast('VKM created successfully', 'success');
    } catch (e) {
      const msg = (e as Error)?.message || 'Failed to create VKM';
      this.submitError = msg;
    } finally {
      this.submitting = false;
    }
  };

  render() {
    return html`
      <vaadin-dialog
        .opened=${this.open}
        @opened-changed=${(e: CustomEvent) => {
          const opened = (e as any).detail.value;
          if (!opened && this.open) this.close();
        }}
      ></vaadin-dialog>
    `;
  }

  private _dialogTemplate() {
    const f = this.formData as Partial<CreateVKMInput>;
    const errs = this.errors;
    return html`
      <article class="dialog-content">
        <header class="header">
          <h2 class="title">Create VKM</h2>
          <button class="close-btn" @click=${this.close} aria-label="Close">✕</button>
        </header>

        <section class="body">
          <div>
            <label for="name">Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              .value=${f.name ?? ''}
              @input=${this.onInput}
            />
            ${errs.name ? html`<div class="error">${errs.name}</div>` : nothing}
          </div>

          <div>
            <label for="shortdescription">Short description</label>
            <input
              id="shortdescription"
              name="shortdescription"
              type="text"
              .value=${f.shortdescription ?? ''}
              @input=${this.onInput}
            />
          </div>

          <div class="grid-2">
            <div>
              <label for="studycredit">Study credit *</label>
              <input
                id="studycredit"
                name="studycredit"
                type="number"
                .value=${f.studycredit ?? ('' as any)}
                @input=${this.onInput}
              />
              ${errs.studycredit ? html`<div class="error">${errs.studycredit}</div>` : nothing}
            </div>
            <div>
              <label for="level">Level *</label>
              <input
                id="level"
                name="level"
                type="text"
                .value=${f.level ?? ''}
                @input=${this.onInput}
              />
              ${errs.level ? html`<div class="error">${errs.level}</div>` : nothing}
            </div>
          </div>

          <div class="grid-2">
            <div>
              <label for="location">Location *</label>
              <input
                id="location"
                name="location"
                type="text"
                .value=${f.location ?? ''}
                @input=${this.onInput}
              />
              ${errs.location ? html`<div class="error">${errs.location}</div>` : nothing}
            </div>
            <div>
              <label for="contact_id">Contact ID</label>
              <input
                id="contact_id"
                name="contact_id"
                type="number"
                .value=${f.contact_id ?? ('' as any)}
                @input=${this.onInput}
              />
            </div>
          </div>

          <div>
            <label for="description">Description *</label>
            <textarea
              id="description"
              name="description"
              .value=${f.description ?? ''}
              @input=${this.onInput}
            ></textarea>
            ${errs.description ? html`<div class="error">${errs.description}</div>` : nothing}
          </div>

          <div>
            <label for="content">Content</label>
            <textarea
              id="content"
              name="content"
              .value=${f.content ?? ''}
              @input=${this.onInput}
            ></textarea>
          </div>

          <div>
            <label for="learningoutcomes">Learning outcomes *</label>
            <textarea
              id="learningoutcomes"
              name="learningoutcomes"
              .value=${f.learningoutcomes ?? ''}
              @input=${this.onInput}
            ></textarea>
            ${errs.learningoutcomes
              ? html`<div class="error">${errs.learningoutcomes}</div>`
              : nothing}
          </div>

          ${this.submitError ? html`<div class="error">${this.submitError}</div>` : nothing}
        </section>

        <footer class="actions">
          <button class="btn" @click=${this.close} ?disabled=${this.submitting}>Cancel</button>
          <button class="btn primary" @click=${this.submit} ?disabled=${this.submitting}>
            Create
          </button>
        </footer>
      </article>
    `;
  }
}
