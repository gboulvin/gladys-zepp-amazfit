// Defaults mirror the `default` values of the manifest `config_schema`.
export const DEFAULT_CONFIG = {
  // Below this battery percentage, the `battery_low` scene trigger fires.
  low_battery_threshold: 20,
  // Reserved key (not in config_schema): sent by Gladys when the manifest
  // declares both transports. This integration is cloud-only (webhook relayed
  // by Gladys Plus), so it is never read.
  GLADYS_PREFER_LOCAL: true,
};

/**
 * Merge the user config with the defaults and force the types.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const threshold = Number(raw.low_battery_threshold ?? DEFAULT_CONFIG.low_battery_threshold);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    low_battery_threshold: Number.isFinite(threshold)
      ? Math.min(100, Math.max(1, threshold))
      : DEFAULT_CONFIG.low_battery_threshold,
    GLADYS_PREFER_LOCAL: raw.GLADYS_PREFER_LOCAL !== false,
  };
}
