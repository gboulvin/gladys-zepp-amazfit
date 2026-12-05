# Zepp (Amazfit)

Zepp and Amazfit watches: steps, heart rate, sleep, battery sent via webhook

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Zepp (Amazfit)** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The watch pushes its data to a **webhook**, relayed by **Gladys Plus** (a local Gladys is not reachable from the Internet). A Gladys Plus subscription is required.

1. In the **Configuration** tab, paste your Gladys Plus Open API key in the _Gladys Plus webhooks_ block: Gladys shows the public URL of the **watch** webhook.
2. Copy that URL into the watch app ([zepp2hass](https://github.com/davidepalleschi/zepp2hass)) and send data.
3. The watch appears in the **Discovery** screen: add it. Battery, charging, steps, heart rate, calories and sleep (minutes) are updated at each push.

Option: **Low battery threshold** (default 20 %).

**Security:** the webhook URL is the only secret. Keep it private; anyone holding it can send data.

## Usage

Each watch is a Gladys device with six sensors. Add them to your dashboards and scenes. Values only change when the watch sends data.

## Scenes and dashboards

- **Triggers:** _Watch data received_ (variables: steps, heart rate, battery) and _Watch battery low_ (fires once when the battery crosses the threshold).
- **Action:** _Read the watch data_ returns battery, steps, heart rate, sleep, calories and whether data was received.
- **Widget:** _Watch_ shows heart rate, steps, sleep and battery live.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-zepp-amazfit/issues).
