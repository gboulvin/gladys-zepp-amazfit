// -----------------------------------------------------------------------------
// Dashboard widget: the live values of one watch. Device-bound `value` tiles
// follow the published states in real time (no TTL involved).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { FEATURE, featureExternalId } from './devices/watch.js';

const logger = createLogger({ name: 'widgets' });

export const WATCH_STATUS_WIDGET = 'watch_status';

const NO_WATCH = {
  en: 'No watch yet: send data from the Zepp app first.',
  fr: "Aucune montre pour l'instant : envoyez d'abord des données depuis l'app Zepp.",
  de: 'Noch keine Uhr: Sende zuerst Daten aus der Zepp-App.',
  es: 'Aún no hay reloj: envía primero datos desde la app Zepp.',
};

export const WIDGETS = {
  [WATCH_STATUS_WIDGET]: {
    async get(gladys, { settings, store }) {
      logger.debug(`onWidgetGet <- ${WATCH_STATUS_WIDGET}`);
      // The chosen device is an external_id; with none chosen, show the first
      // watch seen.
      const watches = store.list();
      const chosen = watches.find(
        (w) => gladys.externalIds('watch', w.id).device === settings?.device,
      );
      const watch = chosen ?? watches[0];
      if (!watch) {
        return { ttl_seconds: 300, components: [{ type: 'text', text: NO_WATCH }] };
      }
      const tile = (key, label, icon) => ({
        type: 'value',
        label,
        icon,
        device_feature: featureExternalId(gladys, watch.id, key),
      });
      return {
        // Refreshed on every webhook (requestWidgetRefresh): the TTL is a net.
        ttl_seconds: 300,
        components: [
          tile(
            FEATURE.HEART_RATE,
            {
              en: 'Heart rate',
              fr: 'Fréquence cardiaque',
              de: 'Herzfrequenz',
              es: 'Frecuencia cardíaca',
            },
            'heart',
          ),
          tile(FEATURE.STEPS, { en: 'Steps', fr: 'Pas', de: 'Schritte', es: 'Pasos' }, 'activity'),
          tile(FEATURE.SLEEP, { en: 'Sleep', fr: 'Sommeil', de: 'Schlaf', es: 'Sueño' }, 'moon'),
          tile(
            FEATURE.BATTERY,
            { en: 'Battery', fr: 'Batterie', de: 'Akku', es: 'Batería' },
            'battery',
          ),
        ],
      };
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
