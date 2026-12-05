// -----------------------------------------------------------------------------
// Device type: WATCH. One Gladys device per Zepp/Amazfit watch, created from
// the watches seen by the webhook (src/store.js). The platform id is the
// watch id sent in the payload, so the external_id is stable.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'watch';

// Feature keys: forever, Gladys keys the history on them.
export const FEATURE = {
  BATTERY: 'battery',
  CHARGING: 'charging',
  STEPS: 'steps',
  HEART_RATE: 'heart_rate',
  CALORIES: 'calories',
  SLEEP: 'sleep',
};

const sensor = (extra) => ({ read_only: true, has_feedback: false, keep_history: true, ...extra });

export function buildDevice(gladys, watch) {
  const ids = gladys.externalIds(DEVICE_TYPE, watch.id);
  return {
    name: watch.name,
    external_id: ids.device,
    features: [
      sensor({
        name: 'Battery',
        external_id: ids.feature(FEATURE.BATTERY),
        category: DEVICE_FEATURE_CATEGORIES.BATTERY,
        type: DEVICE_FEATURE_TYPES.BATTERY.INTEGER,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
      }),
      sensor({
        name: 'Charging',
        external_id: ids.feature(FEATURE.CHARGING),
        category: DEVICE_FEATURE_CATEGORIES.BATTERY,
        type: DEVICE_FEATURE_TYPES.BATTERY.CHARGING,
        min: 0,
        max: 1,
      }),
      sensor({
        name: 'Steps',
        external_id: ids.feature(FEATURE.STEPS),
        category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
        min: 0,
        max: 1000000,
      }),
      sensor({
        name: 'Heart rate',
        external_id: ids.feature(FEATURE.HEART_RATE),
        category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
        type: DEVICE_FEATURE_TYPES.UNKNOWN.UNKNOWN,
        min: 0,
        max: 255,
      }),
      sensor({
        name: 'Calories',
        external_id: ids.feature(FEATURE.CALORIES),
        category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
        min: 0,
        max: 100000,
      }),
      sensor({
        name: 'Sleep',
        external_id: ids.feature(FEATURE.SLEEP),
        category: DEVICE_FEATURE_CATEGORIES.DURATION,
        type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
        unit: DEVICE_FEATURE_UNITS.MINUTES,
        min: 0,
        max: 1440,
      }),
    ],
  };
}

/** Publish the metrics a payload carried, one state per metric. */
export async function publishMetrics(gladys, watchId, metrics) {
  const ids = gladys.externalIds(DEVICE_TYPE, watchId);
  for (const [key, value] of Object.entries(metrics)) {
    const state = typeof value === 'boolean' ? Number(value) : value;
    await gladys.publishState(ids.feature(key), state);
  }
}

export const deviceExternalId = (gladys, watchId) =>
  gladys.externalIds(DEVICE_TYPE, watchId).device;
export const featureExternalId = (gladys, watchId, key) =>
  gladys.externalIds(DEVICE_TYPE, watchId).feature(key);
