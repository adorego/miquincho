# Miquincho (miquincho.com.py): la landing

La landing está hecha en **HTML, CSS y JS plano**, en un solo archivo, sin frameworks ni proceso de build.
Se publica en Vercel con Cloudflare delante. El dominio canónico es **https://www.miquincho.com.py/**, con www.

La página tiene un solo objetivo: que el visitante **agende una visita técnica sin costo**.
Para eso hay una acción principal ("Agendar visita sin costo") y una secundaria ("Ver modelos y precios").

Todo lo que se toca en el día a día está en el objeto **`CONFIG`**, al principio del `<script>` en `index.html`.

---

## 1. Recorrido de la página
La página sigue un domingo, de día a noche: el fondo se va oscureciendo en cada sección.

1. **Hero:** diseño 3D del modelo Pro con la etiqueta "Diseño 3D", precio desde Gs. 48.000.000 y las dos acciones.
2. **Franja de confianza:** más de 20 quinchos, más de 15 años, precio cerrado por escrito y visita sin costo.
3. **Modelos y precios** (`#modelos`):
   - escalera de tamaños y tres modelos, cada uno con lo que suma respecto del anterior;
   - "Qué incluye", "Qué no incluye" (desde CONFIG) y la nota de precio de referencia.
4. **¿Entra en tu patio?** (`#patio`): el simulador.
5. **Quinchos que construimos** (`#obras`): solo se muestra con 3 o más obras reales en CONFIG.
6. **Quién lo construye** (`#quien`): Hause, la arquitecta (desde CONFIG) y los dos testimonios.
7. **Qué pasa después de agendar** (`#como-sigue`): 4 pasos, cada uno con lo que hace el cliente y lo que hace el equipo.
8. **Preguntas frecuentes** (`#preguntas`).
9. **Agenda en 4 pasos** (`#agenda`), de noche, junto al fuego.
10. **Pie:** WhatsApp directo, mail e Instagram.

En el celular hay una **barra fija abajo**. Aparece después del hero y se oculta cuando la agenda está en pantalla.

## 2. Marca y contacto
En `CONFIG.brand`:
- `whatsapp`: número internacional **sin +** (`595972827903`).
- `whatsappText`: saludo del WhatsApp del pie.
- `email` e `instagram`.
- `facebook`: dejalo en `""` hasta tener la URL. Cuando la cargues, aparece en el pie; sumala también a `sameAs` en el JSON-LD.

## 3. Precios
- La fuente de verdad es `CONFIG.designs[].priceFromGs`, en guaraníes.
- El JS los escribe en estos lugares:
  - hero y barra inferior;
  - escalera y tarjetas;
  - preguntas frecuentes;
  - agenda (modelos y rangos de inversión);
  - mensaje de WhatsApp.
- **Hay que actualizar a mano** estos duplicados, que existen para Google y para quien navega sin JS:
  - El HTML con `data-price-from`, `data-price-min` y `data-price-millions`. Si no coincide con CONFIG, la consola avisa.
  - `<title>`, meta description, og y twitter (precio mínimo en millones).
  - JSON-LD (`minPrice`).
  - La imagen `imagenes/og-miquincho-v2.jpg`. Si cambia el precio, generá una nueva **con otro nombre**.
- Los códigos de inversión (`menos_48`, `48_84`, `84_135`, `mas_135`) no cambian aunque cambien los precios.

## 4. Contenido que se completa desde CONFIG
Una sección sin datos queda oculta: en la página no aparece nada inventado ni vacío.

| Campo | Qué es | Cuándo aparece |
|---|---|---|
| `works` | Obras **reales** terminadas, nunca diseños 3D: `{ src, w, h, alt, barrio, m2, year }` | Con 3 o más |
| `architect` | `{ name, role, photo, quote }` de la arquitecta | Con nombre, foto y frase |
| `notIncluded` | Lista de lo que **no** incluye el precio (ítems confirmados) | Con 1 o más |
| `designs[].dims` | Medidas reales `{ w, d }` en metros, para el simulador | Si faltan, se usa un rectángulo 3:2 con la superficie correcta y se aclara "Proporción orientativa" |
| `hero.video` | `{ src, poster }`: video corto sin sonido para el hero | Con `src`; no se carga con ahorro de datos, 2G/3G ni "reducir movimiento" |
| `share` | Link y textos del botón Compartir | Siempre |

Los textos y las imágenes de los modelos están en el HTML para que Google los lea sin JavaScript.
Las imágenes optimizadas están en `imagenes/web/`, en WebP y con varios tamaños; los originales quedan en `imagenes/`.

## 5. Simulador "¿Entra en tu patio?"
- La persona escribe el ancho y el fondo del patio en metros. Acepta coma decimal y valores de 2 a 200 m.
- Elige el tamaño (18, 30 o 42 m²) y puede girar y arrastrar el quincho, con el mouse, el dedo o el teclado:
  - flechas: mueven 0,25 m;
  - Shift + flechas: mueven 1 m;
  - G o R: giran el quincho.
- Muestra los m² del patio, los ocupados y los libres.
- Si el quincho no entra, sugiere un modelo más chico o "lo adaptamos en la visita".
- Sin medidas, usa un patio de ejemplo de 8 × 12 m y lo aclara.
- "Agendar visita con estas medidas" lleva el modelo y las medidas a la agenda, al CRM y al mensaje de WhatsApp.

## 6. Agenda en 4 pasos
1. **Modelo:** Esencial, Pro, Elite o "No sé todavía".
2. **Proyecto:**
   - `tiene_lugar`: `si` / `no`
   - `plazo`: `0_3` / `3_6` / `mas_6`
   - `inversion`: `menos_48` / `48_84` / `84_135` / `mas_135`
3. **Visita:** ciudad o barrio; si califica, también día preferido (próximos 14 días) y mañana o tarde.
4. **Datos:** nombre y celular paraguayo (`09xx xxx xxx` o `+595 9xx xxx xxx`).

La regla de calificación es la función `isQualified`:
`calificado = tiene_lugar === "si" && (plazo === "0_3" || plazo === "3_6") && inversion !== "menos_48"`

Calificación:
- Todos pueden enviar y nadie ve si calificó.
- Quien no califica no elige día: su botón dice "Recibir información por WhatsApp".

Al enviar:
- La página muestra un resumen y abre WhatsApp con el mensaje completo, además de un botón de respaldo.
- El CRM se manda en segundo plano: si falla o tarda, WhatsApp se abre igual.
- El doble toque no duplica el envío.
- En el celular y en los navegadores de Instagram y Facebook, WhatsApp abre en la misma pestaña.

Sin JavaScript se ven los modelos, los precios y un enlace a WhatsApp.

## 7. Medición
La página guarda `utm_*`, `gclid`, `fbclid`, referrer y página como **primer contacto** y **último contacto**.
Viajan con cada pedido al CRM y aparecen en el mensaje de WhatsApp como `(Origen: …)`.

| Acción | Meta Pixel | GA4 |
|---|---|---|
| Carga de la página | `PageView` | config de `gtag` |
| Tarjeta de modelo visible | `ViewContent` | `view_design` |
| Envío **calificado** | `Lead` | `generate_lead` |
| Envío **no calificado** | `ConsultaGeneral` (personalizado) | `consulta_general` |
| WhatsApp del pie | `Contact` | `contact_whatsapp` |
| Uso del simulador (una vez por visita) | `SimuladorPatio` (personalizado) | `simulador_patio` |
| Avance de la agenda (pasos 2 a 4, una vez cada uno) | — | `agenda_paso` (`paso`) |
| Botón de un modelo / otros "Agendar" | — | `open_quote` / `cta_agendar` |
| Compartir | — | `share` |

- Hay un solo evento por envío válido y ninguno si el formulario es inválido.
- Los eventos llevan modelo, plazo e inversión. **Nunca** nombre, celular, barrio ni textos libres.
- `ga4Id` está vacío: GA4 no se carga hasta que pegues tu `G-XXXX`.

Ejemplo de link para anuncios:
```
https://www.miquincho.com.py/?utm_source=facebook&utm_medium=cpc&utm_campaign=quinchos_verano&utm_content=video
```

## 8. CRM (Google Sheets)
Ver `crm-google-apps-script.gs`. El script escribe por nombre de columna y agrega al final las columnas que falten, sin reordenar las existentes.
- Columnas de la versión anterior: `Tiene lugar`, `Plazo`, `Inversión`, `Calificado`, `Precio desde`.
- Columnas de esta versión: `Ciudad o barrio`, `Día preferido`, `Franja`, `Medidas del patio`.

Sigue aceptando envíos sin esos campos.

Para actualizar el script sin cambiar la URL: **Implementar → Gestionar implementaciones → Editar → Versión: Nueva versión**. No uses "Nueva implementación".

## 9. SEO y redes
- `robots.txt` y `sitemap.xml` apuntan a `https://www.miquincho.com.py/`. Cloudflare agrega su propio bloque al `robots.txt` publicado: no lo copies acá.
- La imagen para compartir es `imagenes/og-miquincho-v2.jpg` (1200 × 630). Si la cambiás, usá **otro nombre** para que WhatsApp y Facebook no muestren la vieja guardada en caché.

---

## Archivos
- `index.html`: la landing.
- `crm-google-apps-script.gs`: el CRM en Google Sheets.
- `robots.txt`, `sitemap.xml` e `imagenes/site.webmanifest`.
- `imagenes/`: los originales.
- `imagenes/web/`: las versiones optimizadas que usa la página.

## Pendientes, por impacto en ventas
- [ ] `works`: fotos de al menos 3 quinchos **construidos**, con barrio, m² y año.
- [ ] `architect`: nombre, foto y una frase de la arquitecta.
- [ ] Plazo concreto de obra por modelo, si se puede comprometer (hoy la respuesta es general).
- [ ] `notIncluded`: qué no incluye el precio.
- [ ] `designs[].dims`: medidas reales de cada modelo.
- [ ] `ga4Id`.
- [ ] URL de Facebook.
- [ ] `hero.video`, si hay un video propio.
- [ ] Confirmar si las fotos de piscinas de `imagenes/` son obras propias. Hoy no se muestran.
