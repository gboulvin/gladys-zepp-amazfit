// -----------------------------------------------------------------------------
// Entry point: SDK wiring only. Handlers are registered before connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { buildDiscoveredDevices } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { createStore } from './src/store.js';
import { handleWebhook } from './src/webhook.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const store = createStore();
let config = normalizeConfig();

const publishDevices = () =>
  gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, store.list()));

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the known watches');
  await publishDevices();
});

// The watch posts here, through the Gladys Plus relay (fire and forget).
gladys.onWebhook('watch', async (request) => {
  await handleWebhook(gladys, store, config, request);
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config, store }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, store }));
}

gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
});

// Report the webhook URL state in the logs, never the URL itself (it is the
// secret of the relay).
async function logWebhookState() {
  const { available } = await gladys.getWebhooks();
  logger.info(
    available
      ? 'Gladys Plus webhook relay is available'
      : 'Gladys Plus webhook relay is not available: link Gladys Plus in the Configuration screen',
  );
}
gladys.onWebhookUpdated(() => logWebhookState().catch(() => {}));

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await store.load();
    if (store.list().length > 0) {
      await publishDevices();
    }
    refreshWidgets(gladys);
    await logWebhookState().catch(() => {});
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, prüfe die Logs der Integration.',
        es: 'La inicialización falló, revisa los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Zepp (Amazfit) integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
