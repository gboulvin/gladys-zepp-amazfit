// Scene actions: operations a scene author places in a scene (manifest
// `scene_actions`). Throwing fails this action only.

import { deviceExternalId } from './devices/watch.js';

export const SCENE_ACTIONS = {
  // Read the last values received from a watch, for the following actions.
  // Unknown values are 0, outputs being scalars only.
  async get_watch_data(gladys, { fields, store }) {
    const watch = store.list().find((w) => deviceExternalId(gladys, w.id) === fields.device);
    if (!watch) {
      throw new Error(`Unknown watch: ${fields.device}`);
    }
    const { metrics } = watch;
    return {
      battery: metrics.battery ?? 0,
      steps: metrics.steps ?? 0,
      heart_rate: metrics.heart_rate ?? 0,
      sleep_minutes: metrics.sleep ?? 0,
      calories: metrics.calories ?? 0,
      received: watch.updated_at !== null,
    };
  },
};
