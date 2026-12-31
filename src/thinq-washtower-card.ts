import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { CARD_NAME, CARD_TYPE, DOCS_URL, TICK_MS } from "./const";
import { getConfigForm } from "./editor";
import { findTower, resolveEntities, suggestCard } from "./entities";
import { language } from "./format";
import { createLocalize, type Localize } from "./localize";
import { describeMachine, isRunning, STEP_COUNT, type MachineView } from "./machine";
import { styles } from "./styles";
import { REMOTE_ICON, renderTower } from "./tower";
import type { CardConfig, HomeAssistant, MachineEntities, MachineKind } from "./types";

@customElement(CARD_TYPE)
export class ThinqWashtowerCard extends LitElement {
  static override styles = styles;

  @property({ attribute: false }) hass?: HomeAssistant;

  @state() private _config?: CardConfig;

  private _entities: Record<MachineKind, MachineEntities> = { washer: {}, dryer: {} };
  private _localize: Localize = createLocalize("en");
  private _timer?: ReturnType<typeof setInterval>;

  static getConfigForm = getConfigForm;

  static getStubConfig(hass: HomeAssistant): Omit<CardConfig, "type"> {
    return findTower(hass);
  }

  setConfig(config: CardConfig): void {
    for (const key of ["washer", "dryer"] as const) {
      if (config[key] !== undefined && typeof config[key] !== "string") {
        throw new Error(`"${key}" must be a device ID`);
      }
    }
    if (config.appearance && !["dark", "theme"].includes(config.appearance)) {
      throw new Error('"appearance" must be "dark" or "theme"');
    }
    this._config = config;
  }

  getCardSize(): number {
    return 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._timer = setInterval(() => this.requestUpdate(), TICK_MS);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  /** `hass` changes with every state in the house, so only react to what this card shows. */
  protected override shouldUpdate(changed: PropertyValues): boolean {
    const previous = changed.get("hass") as HomeAssistant | undefined;
    if (!previous || !this.hass || changed.has("_config")) return true;
    const { hass } = this;
    return (
      previous.entities !== hass.entities ||
      previous.locale !== hass.locale ||
      previous.language !== hass.language ||
      Object.values(this._entities)
        .flatMap((entities) => Object.values(entities))
        .some((id) => previous.states[id] !== hass.states[id])
    );
  }

  protected override willUpdate(): void {
    if (!this.hass || !this._config) return;
    const { washer, dryer, washer_entities, dryer_entities } = this._config;
    this._localize = createLocalize(language(this.hass));
    this._entities = {
      washer: resolveEntities(this.hass, washer, washer_entities),
      dryer: resolveEntities(this.hass, dryer, dryer_entities),
    };
  }

  protected override render() {
    if (!this.hass || !this._config) return nothing;
    const now = new Date();
    const washer = this._describe("washer", now);
    const dryer = this._describe("dryer", now);
    return html`
      <ha-card class=${classMap({ theme: this._config.appearance === "theme" })}>
        <div class=${classMap({ glow: true, dryer: true, on: isRunning(dryer.phase) })}></div>
        <div class=${classMap({ glow: true, washer: true, on: isRunning(washer.phase) })}></div>
        <div class="in">
          ${renderTower(washer, dryer, this._config.brand)}
          <div class="info">
            ${this._renderMachine("dryer", dryer)} ${this._renderMachine("washer", washer)}
          </div>
        </div>
      </ha-card>
    `;
  }

  private _describe(kind: MachineKind, now: Date): MachineView {
    return describeMachine(
      kind,
      this._entities[kind],
      this.hass as HomeAssistant,
      this._localize,
      now,
    );
  }

  private _renderMachine(kind: MachineKind, view: MachineView): TemplateResult {
    const { phase, label, detail, minutesLeft, remoteStart } = view;
    return html`
      <button class=${kind} data-phase=${phase} data-kind=${kind} @click=${this._showMoreInfo}>
        <span class="name">${this._localize(`machine.${kind}`)}</span>
        ${
          minutesLeft === undefined
            ? html`<span class="big text">${label}</span>`
            : html`<span class="big">${this._renderDuration(minutesLeft)}</span>
                <span class="status">${label}</span>`
        }
        ${detail ? html`<span class="detail">${detail}</span>` : nothing}
        ${
          remoteStart
            ? html`<span class="remote">
                <svg viewBox="-9 -9 18 18" aria-hidden="true">${REMOTE_ICON}</svg>
                ${this._localize("remote_start")}
              </span>`
            : nothing
        }
        ${this._renderSteps(kind, view)}
      </button>
    `;
  }

  private _renderDuration(minutes: number): TemplateResult {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    // prettier-ignore
    return html`${hours
      ? html`${hours}<small>${this._localize("unit.hour")}</small>`
      : nothing}${hours ? String(rest).padStart(2, "0") : rest}<small>${this._localize("unit.minute")}</small>`;
  }

  private _renderSteps(kind: MachineKind, { step }: MachineView) {
    if (step === undefined) return nothing;
    return html`<span class="steps" aria-hidden="true">
      ${Array.from(
        { length: STEP_COUNT[kind] },
        (_, i) => html`<i class=${classMap({ past: i < step, now: i === step })}></i>`,
      )}
    </span>`;
  }

  private _showMoreInfo(event: Event): void {
    const kind = (event.currentTarget as HTMLElement).dataset["kind"] as MachineKind;
    const entityId = this._entities[kind].status;
    if (!entityId) return;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }),
    );
  }
}

declare global {
  const __VERSION__: string;
  interface HTMLElementTagNameMap {
    [CARD_TYPE]: ThinqWashtowerCard;
  }
  interface Window {
    customCards?: Record<string, unknown>[];
  }
}

window.customCards ??= [];
window.customCards.push({
  type: CARD_TYPE,
  name: CARD_NAME,
  description: createLocalize(navigator.language)("card.description"),
  preview: true,
  documentationURL: DOCS_URL,
  getEntitySuggestion: suggestCard,
});

console.info(`%c ${CARD_TYPE} ${__VERSION__} `, "background:#191c20;color:#5cb8e6");
