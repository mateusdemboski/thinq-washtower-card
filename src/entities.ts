import { CARD_TYPE, INTEGRATION } from "./const";
import type { CardConfig, EntityRole, HomeAssistant, MachineEntities, MachineKind } from "./types";

/**
 * How the LG ThinQ integration identifies each entity. Translation keys don't change when the user
 * renames an entity or switches language, so they are safer to match than entity IDs.
 */
const ROLES: Record<EntityRole, { domain: string; key: string }> = {
  status: { domain: "sensor", key: "current_state" },
  remaining: { domain: "sensor", key: "remain" },
  total: { domain: "sensor", key: "total" },
  delayed_end: { domain: "sensor", key: "relative_to_stop_wm" },
  remote_start: { domain: "binary_sensor", key: "remote_control_enabled" },
  notification: { domain: "event", key: "notification" },
  error: { domain: "event", key: "error" },
};

const MODEL_HINT: Record<MachineKind, string> = {
  washer: "WASHTOWER_WASHER",
  dryer: "WASHTOWER_DRYER",
};

export function resolveEntities(
  hass: HomeAssistant,
  deviceId: string | undefined,
  overrides: MachineEntities = {},
): MachineEntities {
  const found: MachineEntities = {};
  if (deviceId) {
    const entries = Object.values(hass.entities).filter(
      (entry) => entry.device_id === deviceId && entry.platform === INTEGRATION,
    );
    for (const [role, { domain, key }] of Object.entries(ROLES)) {
      const match = entries.find(
        (entry) => entry.translation_key === key && entry.entity_id.startsWith(`${domain}.`),
      );
      if (match) found[role as EntityRole] = match.entity_id;
    }
  }
  return { ...found, ...overrides };
}

/** The first washer and dryer that the integration reports as halves of a WashTower. */
export function findTower(hass: HomeAssistant): Pick<CardConfig, MachineKind> {
  const byModel = (kind: MachineKind) =>
    Object.values(hass.devices).find((device) => device.model?.includes(MODEL_HINT[kind]))?.id;
  return { washer: byModel("washer"), dryer: byModel("dryer") };
}

/** Card suggestion for the entity picker: only for the status sensor of a WashTower half. */
export function suggestCard(hass: HomeAssistant, entityId: string): { config: CardConfig } | null {
  const entry = hass.entities[entityId];
  if (entry?.platform !== INTEGRATION || entry.translation_key !== ROLES.status.key) return null;
  const tower = findTower(hass);
  if (!tower.washer || !tower.dryer) return null;
  if (entry.device_id !== tower.washer && entry.device_id !== tower.dryer) return null;
  return { config: { type: `custom:${CARD_TYPE}`, ...tower } };
}
