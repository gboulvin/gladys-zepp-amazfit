// -----------------------------------------------------------------------------
// Webhook handler. The watch posts its data to the public URL Gladys Plus
// relays to the `watch` webhook declared in the manifest (fire_and_forget).
// The URL is the only secret: nothing here authenticates the sender.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { parsePayload } from './payload.js';
import { publishMetrics } from './devices/watch.js';
import { deviceExternalId } from './devices/watch.js';
import { buildDiscoveredDevices } from './devices/index.js';

const logger = createLogger({ name: 'webhook' });

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const WATCH_SYNCED_TRIGGER = 'watch_synced';
export const BATTERY_LOW_TRIGGER = 'battery_low';

export const SCENE_TRIGGER_KEYS = [WATCH_SYNCED_TRIGGER, BATTERY_LOW_TRIGGER];

// Anything bigger is not a watch payload.
const MAX_BODY_LENGTH = 64 * 1024;

/**
 * Handle one relayed request. Resolves a summary (for the tests), or null
 * when the request was ignored.
 */
export async function handleWebhook(gladys, store, config, request) {
  if (request.method !== 'POST' || !request.body || request.body.length > MAX_BODY_LENGTH) {
    logger.warn('Webhook ignored: not a POST with a reasonable body');
    return null;
  }
  const payload = parsePayload(request.body);
  if (!payload) {
    logger.warn('Webhook ignored: the body is not a JSON object');
    return null;
  }
  const result = await store.update(payload.watchId, payload);
  if (!result) {
    logger.warn('Webhook ignored: too many watches');
    return null;
  }
  const { watch, previous, created } = result;
  if (created) {
    // New watch: make it appear in the Discovery screen.
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, store.list()));
  }
  await publishMetrics(gladys, watch.id, payload.metrics);

  const device = deviceExternalId(gladys, watch.id);
  const { battery } = payload.metrics;
  // Edge only: a watch reporting 15 % every 5 minutes is one alert, not many.
  const crossedLow =
    battery !== undefined &&
    battery < config.low_battery_threshold &&
    !(typeof previous.battery === 'number' && previous.battery < config.low_battery_threshold);
  if (crossedLow) {
    await gladys.publishSceneEvent(BATTERY_LOW_TRIGGER, { device, battery });
  }
  await gladys.publishSceneEvent(WATCH_SYNCED_TRIGGER, {
    device,
    steps: watch.metrics.steps ?? 0,
    heart_rate: watch.metrics.heart_rate ?? 0,
    battery: watch.metrics.battery ?? 0,
  });
  gladys.requestWidgetRefresh('watch_status');
  return { watchId: watch.id, created, crossedLow };
}
