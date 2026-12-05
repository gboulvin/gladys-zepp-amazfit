// -----------------------------------------------------------------------------
// Parsing of the JSON the Zepp watch app posts to the webhook.
//
// The sender (zepp2hass) nests its sections (battery, steps, heart rate, sleep)
// and its layout may evolve, so each metric is looked up under several
// plausible paths, and anything unreadable is simply left out: a partial
// payload never fails, it only updates what it carries.
// -----------------------------------------------------------------------------

// Paths tried in order, for each metric.
const PATHS = {
  battery: ['battery.level', 'battery.percent', 'battery.current', 'battery'],
  charging: ['battery.charging', 'battery.is_charging', 'charging'],
  steps: ['steps.current', 'steps.total', 'steps.count', 'steps', 'step.current', 'step'],
  heart_rate: [
    'heart_rate.last',
    'heart_rate.current',
    'heart_rate.value',
    'heart_rate',
    'heartrate.last',
    'heartrate',
    'hr',
  ],
  calories: ['calories.current', 'calories.total', 'calories', 'calorie.current', 'calorie'],
  sleep: [
    'sleep.total_minutes',
    'sleep.total',
    'sleep.duration',
    'sleep.score_minutes',
    'sleep_total',
    'sleep',
  ],
};

const ID_PATHS = [
  'device.id',
  'device.serial',
  'device.sn',
  'device.device_id',
  'device_id',
  'serial',
  'sn',
];
const NAME_PATHS = ['device.name', 'device.model', 'device_name', 'name', 'model'];

function get(object, path) {
  return path.split('.').reduce((node, key) => (node == null ? undefined : node[key]), object);
}

function firstValue(object, paths) {
  for (const path of paths) {
    const value = get(object, path);
    if (value !== undefined && value !== null && typeof value !== 'object') {
      return value;
    }
  }
  return undefined;
}

function toNumber(value, { min = 0, max = Infinity } = {}) {
  if (value === undefined || value === '' || typeof value === 'boolean') {
    return undefined;
  }
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    return undefined;
  }
  return Math.round(number);
}

function toBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === 'true' || value === '1') return true;
  if (value === 0 || value === 'false' || value === '0') return false;
  return undefined;
}

// Platform ids end up in an external_id: keep a safe, bounded alphabet.
function toPlatformId(value) {
  const id = String(value ?? '')
    .trim()
    .replace(/[^A-Za-z0-9_-]/g, '-')
    .slice(0, 64);
  return id || undefined;
}

export const DEFAULT_WATCH_ID = 'watch';

/**
 * Parse the raw webhook body.
 * @returns {{ watchId: string, name: string, metrics: Record<string, number|boolean> } | null}
 *   null when the body is not a JSON object.
 */
export function parsePayload(body) {
  let data;
  try {
    data = typeof body === 'string' ? JSON.parse(body) : body;
  } catch {
    return null;
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return null;
  }
  const metrics = {};
  const battery = toNumber(firstValue(data, PATHS.battery), { max: 100 });
  const steps = toNumber(firstValue(data, PATHS.steps));
  const heartRate = toNumber(firstValue(data, PATHS.heart_rate), { min: 1, max: 255 });
  const calories = toNumber(firstValue(data, PATHS.calories));
  const sleep = toNumber(firstValue(data, PATHS.sleep), { max: 1440 });
  const charging = toBoolean(firstValue(data, PATHS.charging));
  if (battery !== undefined) metrics.battery = battery;
  if (charging !== undefined) metrics.charging = charging;
  if (steps !== undefined) metrics.steps = steps;
  if (heartRate !== undefined) metrics.heart_rate = heartRate;
  if (calories !== undefined) metrics.calories = calories;
  if (sleep !== undefined) metrics.sleep = sleep;

  const name = firstValue(data, NAME_PATHS);
  return {
    watchId: toPlatformId(firstValue(data, ID_PATHS)) ?? DEFAULT_WATCH_ID,
    name: name === undefined ? undefined : String(name).slice(0, 64),
    metrics,
  };
}
