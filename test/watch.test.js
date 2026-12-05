import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { parsePayload } from '../src/payload.js';
import { createStore } from '../src/store.js';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { handleWebhook, BATTERY_LOW_TRIGGER, WATCH_SYNCED_TRIGGER } from '../src/webhook.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { WIDGETS } from '../src/widgets.js';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

const config = normalizeConfig();
const post = (body) => ({
  method: 'POST',
  query: {},
  body: JSON.stringify(body),
  contentType: 'application/json',
});
const newStore = async () => createStore(await mkdtemp(join(tmpdir(), 'zepp-')));
const payload = {
  device: { id: 'ABC 123', name: 'Amazfit GTR' },
  battery: { level: 80, charging: false },
  steps: { current: 4200 },
  heart_rate: { last: 72 },
  sleep: { total_minutes: 430 },
  calories: 210,
};

test('parsePayload reads the metrics and sanitizes the watch id', () => {
  const parsed = parsePayload(JSON.stringify(payload));
  assert.equal(parsed.watchId, 'ABC-123');
  assert.equal(parsed.name, 'Amazfit GTR');
  assert.deepEqual(parsed.metrics, {
    battery: 80,
    charging: false,
    steps: 4200,
    heart_rate: 72,
    calories: 210,
    sleep: 430,
  });
});

test('parsePayload drops invalid values and refuses non-objects', () => {
  assert.equal(parsePayload('not json'), null);
  assert.equal(parsePayload('[1]'), null);
  const parsed = parsePayload(JSON.stringify({ battery: 250, steps: 'abc', heart_rate: 0 }));
  assert.deepEqual(parsed.metrics, {});
  assert.equal(parsed.watchId, 'watch');
});

test('config defaults match and the threshold is clamped', () => {
  assert.equal(normalizeConfig({ low_battery_threshold: '500' }).low_battery_threshold, 100);
  assert.equal(normalizeConfig({ low_battery_threshold: 'x' }).low_battery_threshold, 20);
  assert.equal(DEFAULT_CONFIG.low_battery_threshold, 20);
});

test('a webhook creates the watch, publishes states and fires watch_synced', async () => {
  const gladys = createFakeGladys();
  const store = await newStore();
  const result = await handleWebhook(gladys, store, config, post(payload));
  assert.equal(result.created, true);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  const [device] = gladys.fake.discoveredDevices;
  assert.equal(gladys.fake.lastState(`${device.external_id}:steps`), 4200);
  assert.equal(gladys.fake.lastState(`${device.external_id}:battery`), 80);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, WATCH_SYNCED_TRIGGER);
});

test('battery_low fires once on the crossing, not on every low report', async () => {
  const gladys = createFakeGladys();
  const store = await newStore();
  const send = (level) =>
    handleWebhook(gladys, store, config, post({ ...payload, battery: level }));
  await send(50);
  await send(15);
  await send(14);
  const lows = gladys.fake.sceneEvents.filter((e) => e.key === BATTERY_LOW_TRIGGER);
  assert.equal(lows.length, 1);
  await send(60);
  await send(10);
  assert.equal(gladys.fake.sceneEvents.filter((e) => e.key === BATTERY_LOW_TRIGGER).length, 2);
});

test('bad requests are ignored', async () => {
  const gladys = createFakeGladys();
  const store = await newStore();
  assert.equal(
    await handleWebhook(gladys, store, config, { method: 'GET', query: {}, body: null }),
    null,
  );
  assert.equal(await handleWebhook(gladys, store, config, { method: 'POST', body: 'nope' }), null);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('the store persists watches across restarts', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zepp-'));
  const first = createStore(dir);
  await first.update('w1', { name: 'A', metrics: { steps: 5 } });
  const second = createStore(dir);
  await second.load();
  assert.equal(second.get('w1').metrics.steps, 5);
  assert.ok(JSON.parse(await readFile(join(dir, 'watches.json'), 'utf8')).length === 1);
});

test('the discovery payload is accepted by Gladys, with every column', async () => {
  const gladys = createFakeGladys();
  const store = await newStore();
  await store.update('w1', { name: 'A', metrics: {} });
  const devices = buildDiscoveredDevices(gladys, store.list());
  await gladys.publishDiscoveredDevices(devices);
  for (const feature of devices[0].features) {
    for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[column], undefined, `${feature.external_id}: ${column}`);
    }
    assert.ok(feature.min <= feature.max);
  }
});

test('get_watch_data returns the last values, and fails on an unknown watch', async () => {
  const gladys = createFakeGladys();
  const store = await newStore();
  await handleWebhook(gladys, store, config, post(payload));
  const [device] = gladys.fake.discoveredDevices;
  const out = await SCENE_ACTIONS.get_watch_data(gladys, {
    fields: { device: device.external_id },
    store,
  });
  assert.equal(out.steps, 4200);
  assert.equal(out.received, true);
  await assert.rejects(SCENE_ACTIONS.get_watch_data(gladys, { fields: { device: 'x' }, store }));
});

test('the widget is valid, with and without a watch', async () => {
  const gladys = createFakeGladys();
  const store = await newStore();
  const get = () => WIDGETS.watch_status.get(gladys, { settings: {}, store });
  assert.deepEqual(validateWidgetContent(await get()), []);
  await handleWebhook(gladys, store, config, post(payload));
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  const featureIds = new Set(gladys.fake.discoveredDevices[0].features.map((f) => f.external_id));
  for (const c of content.components) assert.ok(featureIds.has(c.device_feature));
});
