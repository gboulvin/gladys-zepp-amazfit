# Zepp (Amazfit)

Montres Zepp et Amazfit : pas, rythme cardiaque, sommeil, batterie via webhook

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Zepp (Amazfit)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

La montre envoie ses données à un **webhook**, relayé par **Gladys Plus** (un Gladys local n'est pas joignable depuis Internet). Un abonnement Gladys Plus est nécessaire.

1. Dans l'onglet **Configuration**, collez votre clé Open API Gladys Plus dans le bloc _Webhooks Gladys Plus_ : Gladys affiche l'URL publique du webhook **watch**.
2. Copiez cette URL dans l'app de la montre ([zepp2hass](https://github.com/davidepalleschi/zepp2hass)) et envoyez des données.
3. La montre apparaît dans l'écran **Découverte** : ajoutez-la. Batterie, charge, pas, rythme cardiaque, calories et sommeil (minutes) sont mis à jour à chaque envoi.

Option : **Seuil de batterie faible** (20 % par défaut).

**Sécurité :** l'URL du webhook est le seul secret. Gardez-la privée : qui la détient peut envoyer des données.

## Utilisation

Chaque montre est un appareil Gladys avec six capteurs. Ajoutez-les à vos tableaux de bord et scènes. Les valeurs ne changent que lorsque la montre envoie des données.

## Scènes et tableaux de bord

- **Déclencheurs :** _Données de montre reçues_ (variables : pas, rythme cardiaque, batterie) et _Batterie de montre faible_ (part une fois quand la batterie passe sous le seuil).
- **Action :** _Lire les données de la montre_ renvoie batterie, pas, rythme cardiaque, sommeil, calories et si des données ont été reçues.
- **Widget :** _Montre_ affiche en direct rythme cardiaque, pas, sommeil et batterie.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-zepp-amazfit/issues).
