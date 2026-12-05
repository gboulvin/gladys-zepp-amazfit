import { buildDevice } from './watch.js';

/** Discovery payload: one device per known watch. */
export function buildDiscoveredDevices(gladys, watches) {
  return watches.map((watch) => buildDevice(gladys, watch));
}
