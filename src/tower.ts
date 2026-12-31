import { html, nothing, svg, type SVGTemplateResult, type TemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { isRunning, type MachineView } from "./machine";
import type { MachineKind } from "./types";

const RING_RADIUS = 91;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const WAVE = "M-240 0Q-210-11-180 0T-120 0T-60 0T0 0T60 0T120 0T180 0T240 0V120H-240Z";

/** Drum perforations: three rings of evenly spaced dots. */
const HOLES = [30, 54, 74].flatMap((radius, ring) => {
  const count = 8 + ring * 6;
  return Array.from({ length: count }, (_, i) => {
    const angle = (i * 2 * Math.PI) / count;
    return svg`<circle cx=${radius * Math.cos(angle)} cy=${radius * Math.sin(angle)} r="1.7" />`;
  });
});

const SUDS = [
  [-44, 20, 7],
  [-24, 14, 10],
  [-4, 19, 7],
  [14, 13, 11],
  [36, 18, 8],
  [54, 15, 6],
  [-60, 15, 6],
].map(
  ([x, y, r], i) =>
    svg`<circle style="animation-delay: ${-i * 0.37}s" cx=${x} cy=${y} r=${r} fill-opacity=".75" />`,
);

export const REMOTE_ICON = svg`<path d="M-7-2A10 10 0 0 1 7-2M-4 1.5A5.6 5.6 0 0 1 4 1.5" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle cy="5" r="1.5" stroke="none"/>`;

/** Panel icons, lit according to the machine's real state. */
function keys(
  kind: MachineKind,
  x: number,
  { phase, remoteStart }: MachineView,
): SVGTemplateResult {
  const powered = !["off", "offline", "unconfigured"].includes(phase);
  const active = isRunning(phase) || phase === "paused";
  return svg`<g class="keys ${kind}" transform="translate(${x} 336)">
    <g class=${classMap({ on: powered })} transform="translate(-24 0)"><path d="M-4-4A6 6 0 1 0 4-4M0-7V0" fill="none" stroke-width="1.8" stroke-linecap="round"/></g>
    <g class=${classMap({ on: remoteStart })}>${REMOTE_ICON}</g>
    <g class=${classMap({ on: active })} transform="translate(24 0)"><path d="M-6-5 1 0-6 5ZM4-5V5M7.5-5V5" stroke-width="1.6" stroke-linejoin="round"/></g>
  </g>`;
}

function door(kind: MachineKind, y: number, { phase, progress }: MachineView): SVGTemplateResult {
  return svg`<g class="door ${kind}" data-phase=${phase} transform="translate(120 ${y})">
  <ellipse cx="3" cy="6" rx="104" ry="102" fill="#000" fill-opacity=".35"/>
  <circle r="100" fill="#0c0e10"/><circle r="99" fill="none" stroke="url(#rim)" stroke-width="2"/>
  <g clip-path="url(#glass)">
    <circle r="82" fill="url(#drum)"/>
    <g class="drum"><g fill="#07090a">${HOLES}</g><path d="M0-80V-58M69 40 50 29M-69 40-50 29" stroke="#4b525a" stroke-width="7" stroke-linecap="round"/></g>
    <circle class="heat" r="82" fill="url(#heat)"/>
    <g class="water"><g class="w1"><path d="${WAVE}" fill="#2f8fc4" fill-opacity=".55"/></g><g class="w2"><path d="${WAVE}" fill="#7cc7ea" fill-opacity=".4"/></g></g>
    <g class="suds" fill="#eaf7fd">${SUDS}</g>
    <circle r="82" class="shade"/>
    <path d="M-66-34A74 74 0 0 1-14-73L-6-60A60 60 0 0 0-53-26Z" fill="#fff" fill-opacity=".13"/>
  </g>
  <circle class="track" r="91"/><circle
        class="ring"
        r=${RING_RADIUS}
        transform="rotate(-90)"
        stroke-dasharray=${RING_LENGTH}
        stroke-dashoffset=${RING_LENGTH * (1 - (progress ?? 0))}
        opacity=${progress === undefined ? 0 : 1}
      />
</g>`;
}

/** The tower itself: a generic stacked washer and dryer, drawn in a 240 x 662 box. */
export function renderTower(
  washer: MachineView,
  dryer: MachineView,
  brand?: string,
): TemplateResult {
  return html`<svg class="tower" viewBox="0 0 240 662" aria-hidden="true">
    <defs>
      <linearGradient id="body" x1="0" x2="1">
        <stop stop-color="#4a4f55" />
        <stop offset=".12" stop-color="#363a3f" />
        <stop offset=".7" stop-color="#2a2d31" />
        <stop offset="1" stop-color="#1d2023" />
      </linearGradient>
      <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#aeb6be" />
        <stop offset=".5" stop-color="#3a3f45" />
        <stop offset="1" stop-color="#6d757d" />
      </linearGradient>
      <radialGradient id="drum">
        <stop stop-color="#14171a" />
        <stop offset=".65" stop-color="#23282d" />
        <stop offset="1" stop-color="#3b4249" />
      </radialGradient>
      <radialGradient id="heat" cy=".95" r=".95">
        <stop stop-color="#ff9a3d" stop-opacity=".95" />
        <stop offset=".5" stop-color="#e8622a" stop-opacity=".45" />
        <stop offset="1" stop-color="#e8622a" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#454a50" />
        <stop offset="1" stop-color="#2b2f33" />
      </linearGradient>
      <pattern id="brush" width="240" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 1H240M0 4.5H240" stroke="#fff" stroke-opacity=".035" />
        <path d="M0 2.5H240M0 6H240" stroke="#000" stroke-opacity=".1" />
      </pattern>
      <clipPath id="glass"><circle r="82" /></clipPath>
    </defs>
    <rect
      x="1"
      y="1"
      width="238"
      height="652"
      rx="9"
      fill="url(#body)"
      stroke="#5a6067"
      stroke-opacity=".6"
    />
    <rect x="1" y="1" width="238" height="652" rx="9" fill="url(#brush)" />
    <path d="M8 2.5H232" stroke="#aeb6be" stroke-opacity=".5" />
    <text class="brand" x="14" y="26">${brand ?? nothing}</text>
    <rect x="16" y="652" width="30" height="9" fill="#0b0c0e" />
    <rect x="194" y="652" width="30" height="9" fill="#0b0c0e" />
    <rect x="1" y="276" width="238" height="76" fill="#090a0c" />
    <path d="M1 276H239M1 352H239" stroke="#6d757d" stroke-opacity=".7" />
    <path d="M1 277 90 277 40 351H1Z" fill="#fff" fill-opacity=".035" />
    <g class="led">
      <text x="50" y="313">${dryer.display}</text>
      <text x="190" y="313">${washer.display}</text>
    </g>
    <g class="knob" transform="translate(120 314)">
      <circle r="23" fill="#14171a" stroke="#6d757d" stroke-width="1.5" />
      <circle r="17" fill="url(#body)" />
      <path d="M0-14V-8" stroke="#f4efe6" stroke-width="2" stroke-linecap="round" />
    </g>
    ${keys("dryer", 50, dryer)}${keys("washer", 190, washer)}
    <g class="drawer">
      <rect
        x="9"
        y="358"
        width="84"
        height="34"
        rx="3"
        fill="url(#panel)"
        stroke="#0b0c0e"
        stroke-width="1.5"
      />
      <rect x="18" y="374" width="66" height="10" rx="3" fill="#0b0c0e" />
      <path d="M20 385H82" stroke="#8b939b" stroke-opacity=".5" />
    </g>
    <path d="M1 604H239" stroke="#0b0c0e" stroke-width="1.6" />
    <path d="M1 605.5H239" stroke="#8b939b" stroke-opacity=".3" />
    <rect
      x="172"
      y="613"
      width="54"
      height="32"
      rx="4"
      fill="url(#panel)"
      stroke="#0b0c0e"
      stroke-width="1.5"
    />
    <path d="M190 616H208" stroke="#0b0c0e" stroke-width="4" stroke-linecap="round" />
    ${door("dryer", 142, dryer)}${door("washer", 498, washer)}
  </svg>`;
}
