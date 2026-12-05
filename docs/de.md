# Zepp (Amazfit)

Zepp- und Amazfit-Uhren: Schritte, Puls, Schlaf und Akku per Webhook

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche **Zepp (Amazfit)** und klicke auf **Installieren**.
3. Warte, bis der Container startet: Die Integration erscheint in der Liste.

## Konfiguration

Die Uhr sendet ihre Daten an einen **Webhook**, der über **Gladys Plus** weitergeleitet wird (ein lokales Gladys ist aus dem Internet nicht erreichbar). Ein Gladys-Plus-Abo ist erforderlich.

1. Füge im Tab **Konfiguration** deinen Gladys-Plus-Open-API-Schlüssel in den Block _Gladys-Plus-Webhooks_ ein: Gladys zeigt die öffentliche URL des Webhooks **watch**.
2. Kopiere diese URL in die Uhren-App ([zepp2hass](https://github.com/davidepalleschi/zepp2hass)) und sende Daten.
3. Die Uhr erscheint in der Ansicht **Erkennung**: Füge sie hinzu. Akku, Ladestatus, Schritte, Puls, Kalorien und Schlaf (Minuten) werden bei jedem Senden aktualisiert.

Option: **Schwelle für schwachen Akku** (Standard 20 %).

**Sicherheit:** Die Webhook-URL ist das einzige Geheimnis. Halte sie privat; wer sie kennt, kann Daten senden.

## Verwendung

Jede Uhr ist ein Gladys-Gerät mit sechs Sensoren. Füge sie deinen Dashboards und Szenen hinzu. Werte ändern sich nur, wenn die Uhr Daten sendet.

## Szenen und Dashboards

- **Auslöser:** _Uhrendaten empfangen_ (Variablen: Schritte, Puls, Akku) und _Uhr-Akku schwach_ (löst einmal aus, wenn der Akku die Schwelle unterschreitet).
- **Aktion:** _Uhrendaten lesen_ liefert Akku, Schritte, Puls, Schlaf, Kalorien und ob Daten empfangen wurden.
- **Widget:** _Uhr_ zeigt Puls, Schritte, Schlaf und Akku live an.

## Hilfe

Eine Frage oder ein Problem? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-zepp-amazfit/issues).
