import type { HassConfig, HassEntities, HassEntity } from "home-assistant-js-websocket";

export type MachineKind = "washer" | "dryer";
export type EntityRole =
  "status" | "remaining" | "total" | "delayed_end" | "remote_start" | "notification" | "error";
export type MachineEntities = Partial<Record<EntityRole, string>>;
export type Appearance = "dark" | "theme";

export interface CardConfig {
  type: string;
  /** Device ID of the washer. */
  washer?: string;
  /** Device ID of the dryer. */
  dryer?: string;
  appearance?: Appearance;
  /** Free text printed on the top left corner of the tower. */
  brand?: string;
  /** Entity overrides, for setups where the entities can't be found through the device. */
  washer_entities?: MachineEntities;
  dryer_entities?: MachineEntities;
}

/** The parts of the entity registry that Home Assistant shares with cards. */
export interface EntityRegistryEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  translation_key?: string;
}

export interface DeviceRegistryEntry {
  id: string;
  model?: string | null;
}

/** The parts of the `hass` object that this card uses. */
export interface HomeAssistant {
  states: HassEntities;
  entities: Record<string, EntityRegistryEntry>;
  devices: Record<string, DeviceRegistryEntry>;
  config: Pick<HassConfig, "time_zone">;
  language: string;
  locale?: { language: string; time_format?: string; time_zone?: string };
  formatEntityState?: (stateObj: HassEntity, state?: string) => string;
  formatEntityAttributeValue?: (stateObj: HassEntity, attribute: string) => string;
}
