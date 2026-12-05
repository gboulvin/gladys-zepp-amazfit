# Zepp (Amazfit)

Relojes Zepp y Amazfit: pasos, pulso, sueño y batería mediante webhook

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Zepp (Amazfit)** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

El reloj envía sus datos a un **webhook**, retransmitido por **Gladys Plus** (un Gladys local no es accesible desde Internet). Se necesita una suscripción a Gladys Plus.

1. En la pestaña **Configuración**, pega tu clave Open API de Gladys Plus en el bloque _Webhooks de Gladys Plus_: Gladys muestra la URL pública del webhook **watch**.
2. Copia esa URL en la app del reloj ([zepp2hass](https://github.com/davidepalleschi/zepp2hass)) y envía datos.
3. El reloj aparece en la pantalla **Descubrimiento**: añádelo. Batería, carga, pasos, pulso, calorías y sueño (minutos) se actualizan en cada envío.

Opción: **Umbral de batería baja** (20 % por defecto).

**Seguridad:** la URL del webhook es el único secreto. Mantenla privada; quien la tenga puede enviar datos.

## Uso

Cada reloj es un dispositivo de Gladys con seis sensores. Añádelos a tus paneles y escenas. Los valores solo cambian cuando el reloj envía datos.

## Escenas y paneles

- **Disparadores:** _Datos del reloj recibidos_ (variables: pasos, pulso, batería) y _Batería del reloj baja_ (se activa una vez cuando la batería baja del umbral).
- **Acción:** _Leer los datos del reloj_ devuelve batería, pasos, pulso, sueño, calorías y si se recibieron datos.
- **Widget:** _Reloj_ muestra en vivo pulso, pasos, sueño y batería.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-zepp-amazfit/issues).
