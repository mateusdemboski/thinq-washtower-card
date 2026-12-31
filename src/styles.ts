import { css } from "lit";

export const styles = css`
  :host {
    display: block;
  }
  ha-card {
    display: block;
    position: relative;
    overflow: hidden;
    container-type: inline-size;
    border-radius: var(--ha-card-border-radius, 12px);
    border: 1px solid var(--edge, #2b3036);
    background: var(--bg);
    color: var(--ink);
    --bg: #191c20;
    --ink: #ebe6dd;
    --soft: #cfc9be;
    --line: #ffffff1c;
    --seg: #ffffff24;
    font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
    --wash: #5cb8e6;
    --dry: #f0934a;
    --done: #8fd19e;
    --err: #ff7b6b;
    --mute: #a09b92;
  }
  .glow {
    position: absolute;
    inset: 0 0 50%;
    opacity: 0;
    transition: opacity 0.8s;
    background: radial-gradient(90% 120% at 20% 45%, #a8481f, #a8481f00 75%);
  }
  .glow.washer {
    inset: 50% 0 0;
    background: radial-gradient(90% 120% at 20% 50%, #14618f, #14618f00 75%);
  }
  .glow.on {
    opacity: 0.75;
  }
  .in {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 39%) minmax(0, 1fr);
    gap: 0 18px;
    padding: 18px 18px 16px;
    max-width: 560px;
    margin: auto;
  }
  .tower {
    display: block;
    width: 100%;
    height: auto;
  }
  .info {
    display: grid;
    grid-template-rows: 1fr 1fr;
  }
  button {
    all: unset;
    -webkit-tap-highlight-color: transparent;
    box-sizing: border-box;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: center;
    border-radius: 10px;
    padding: 6px 4px;
    min-width: 0;
  }
  button + button {
    border-top: 1px solid var(--line);
    border-radius: 0 0 10px 10px;
  }
  button:focus-visible {
    outline: 2px solid #e8b46a;
    outline-offset: 2px;
  }
  .name {
    font-size: 13px;
    color: var(--soft);
  }
  .big {
    font-size: clamp(34px, 15cqi, 68px);
    line-height: 1;
    font-weight: 300;
    letter-spacing: -0.03em;
    margin: 4px 0 6px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .big small {
    font-size: 0.42em;
    letter-spacing: 0;
    font-weight: 400;
    margin: 0 0.22em 0 0.08em;
  }
  .big.text {
    font-size: clamp(22px, 8cqi, 36px);
    line-height: 1.08;
    font-weight: 400;
    letter-spacing: -0.015em;
    white-space: normal;
  }
  .status {
    font-size: 15px;
    font-weight: 500;
    color: var(--c);
  }
  .detail {
    font-size: 13px;
    color: var(--soft);
    margin-top: 2px;
  }
  .remote {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: var(--soft);
    margin-top: 6px;
  }
  .remote svg {
    width: 16px;
    height: 16px;
    flex: none;
    fill: currentColor;
    stroke: currentColor;
  }
  ha-card.theme {
    --bg: var(--ha-card-background, var(--card-background-color, #fff));
    --ink: var(--primary-text-color, #212121);
    --soft: var(--secondary-text-color, #5e5e5e);
    --line: var(--divider-color, #0000001f);
    --seg: color-mix(in srgb, var(--ink) 16%, transparent);
    --edge: var(--ha-card-border-color, var(--divider-color, #0000001f));
  }
  .theme .status {
    color: color-mix(in srgb, var(--c) 50%, var(--ink));
  }
  .theme .steps i:is(.now, .past) {
    background: color-mix(in srgb, var(--c) 80%, var(--ink));
  }
  .theme .glow {
    background: radial-gradient(
      90% 120% at 20% 45%,
      color-mix(in srgb, var(--dry) 45%, transparent),
      transparent 75%
    );
  }
  .theme .glow.washer {
    background: radial-gradient(
      90% 120% at 20% 50%,
      color-mix(in srgb, var(--wash) 45%, transparent),
      transparent 75%
    );
  }
  .keys {
    fill: #4b525a;
    stroke: #4b525a;
  }
  .keys .on {
    fill: #f4efe6;
    stroke: #f4efe6;
  }
  .steps {
    display: flex;
    gap: 4px;
    margin-top: 12px;
  }
  .steps i {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    background: var(--seg);
  }
  .steps i.past {
    background: var(--c);
    opacity: 0.55;
  }
  .steps i.now {
    background: var(--c);
    flex: 2.2;
  }
  .dryer {
    --c: var(--dry);
  }
  .washer {
    --c: var(--wash);
  }
  [data-phase="done"] {
    --c: var(--done);
  }
  [data-phase="error"] {
    --c: var(--err);
  }
  [data-phase="paused"],
  [data-phase="scheduled"] {
    --c: #e8b46a;
  }
  [data-phase="unconfigured"],
  [data-phase="offline"],
  [data-phase="off"],
  [data-phase="idle"] {
    --c: var(--mute);
  }
  .track {
    fill: none;
    stroke: #ffffff14;
    stroke-width: 6;
  }
  .ring {
    fill: none;
    stroke: var(--c);
    stroke-width: 6;
    stroke-linecap: round;
    transition: stroke-dashoffset 1s;
  }
  .shade {
    fill: #07090b;
    fill-opacity: 0;
  }
  .led text {
    font:
      300 24px ui-monospace,
      Menlo,
      monospace;
    text-anchor: middle;
    fill: #f4efe6;
  }

  .brand {
    font:
      600 15px Roboto,
      system-ui,
      sans-serif;
    letter-spacing: 0.04em;
    fill: #d5dade;
  }
  .water,
  .suds,
  .heat {
    opacity: 0;
    transition: opacity 0.6s;
  }
  .door[data-phase="washing"] :is(.water, .suds),
  .door[data-phase="rinsing"] .water,
  .door[data-phase="drying"] .heat {
    opacity: 1;
  }
  .washer.door[data-phase="paused"] .water {
    opacity: 1;
  }
  .door:is([data-phase="paused"], [data-phase="error"]) .shade {
    fill-opacity: 0.45;
  }
  .door:is([data-phase="off"], [data-phase="offline"], [data-phase="unconfigured"]) .shade {
    fill-opacity: 0.62;
  }
  .door[data-phase="offline"] .track {
    stroke: #ffffff3a;
    stroke-dasharray: 3 9;
  }
  .water {
    transform: translateY(16px);
  }
  @keyframes rot {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes agit {
    0%,
    100% {
      transform: rotate(-70deg);
    }
    50% {
      transform: rotate(110deg);
    }
  }
  @keyframes flow {
    to {
      transform: translateX(120px);
    }
  }
  @keyframes flowb {
    to {
      transform: translateX(-120px);
    }
  }
  @keyframes bob {
    50% {
      transform: translateY(-6px);
    }
  }
  @keyframes beat {
    50% {
      opacity: 0.3;
    }
  }
  @keyframes heat {
    50% {
      opacity: 0.65;
    }
  }
  .door[data-phase="washing"] .drum,
  .door[data-phase="rinsing"] .drum {
    animation: agit 5s ease-in-out infinite;
  }
  .door:is([data-phase="sensing"], [data-phase="cooling"]) .drum {
    animation: rot 9s linear infinite;
  }
  .door[data-phase="drying"] .drum {
    animation: rot 2.6s linear infinite;
  }
  .door[data-phase="drying"] .heat {
    animation: heat 3.4s ease-in-out infinite;
  }
  .door[data-phase="spinning"] .drum {
    animation: rot 0.55s linear infinite;
  }
  .w1 {
    animation: flow 4s linear infinite;
  }
  .w2 {
    animation: flowb 5.5s linear infinite;
  }
  .suds circle {
    animation: bob 2.2s ease-in-out infinite;
  }
  .door:not([data-phase="washing"], [data-phase="rinsing"]) :is(.w1, .w2, .suds circle) {
    animation-play-state: paused;
  }
  .door:is([data-phase="done"], [data-phase="error"]) .ring {
    animation: beat 1.8s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
      transition: none !important;
    }
  }
`;
