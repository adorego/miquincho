/**
 * Miquincho (miquincho.com.py) — CRM gratis con Google Sheets
 * ------------------------------------------------------------------
 * Convierte una planilla de Google en tu CRM. Recibe cada lead de la
 * landing y lo agrega como una fila, con el origen del anuncio incluido.
 *
 * CÓMO ACTIVARLO POR PRIMERA VEZ (5 minutos, sin servidor ni costo):
 *  1. Creá una Google Sheet nueva. Copiá su ID desde la URL
 *     (https://docs.google.com/spreadsheets/d/ESTE_ES_EL_ID/edit).
 *  2. Pegá ese ID abajo en SHEET_ID.
 *  3. En la Sheet: menú Extensiones → Apps Script. Borrá todo y pegá este archivo.
 *  4. Implementar → Nueva implementación → tipo "Aplicación web".
 *       - Ejecutar como: Yo
 *       - Quién tiene acceso: Cualquier persona
 *  5. Copiá la URL que termina en /exec y pegala en la landing:
 *       CONFIG.crm.endpoint = "https://script.google.com/.../exec";
 *
 * CÓMO ACTUALIZAR UNA IMPLEMENTACIÓN QUE YA FUNCIONA (sin cambiar la URL /exec):
 *  1. Abrí el proyecto de Apps Script actual. Copiá el valor de SHEET_ID que ya tiene.
 *  2. Reemplazá el código por este archivo y volvé a pegar TU SHEET_ID. Guardá.
 *  3. Implementar → Gestionar implementaciones → elegí la implementación activa →
 *     ícono de lápiz (Editar) → Versión: "Nueva versión" → Implementar.
 *     NO uses "Nueva implementación": eso genera otra URL.
 *
 * COLUMNAS: el script escribe cada dato buscando su columna por el título de la fila 1.
 * Si falta alguna columna nueva, la agrega AL FINAL. No reordena ni borra columnas,
 * así que las filas que ya están cargadas no se tocan.
 *
 * Cuando un lead se convierte en venta, marcá la columna "Estado" = Ganado:
 * así sabés qué CAMPAÑA trajo COMPRADORES, no solo clicks.
 */

const SHEET_ID  = "1GiJUa1VCK8WyCWsRjoT1Vq5f1tGvJPDEyidpr4K-07E";
const SHEET_TAB = "Leads";

// Orden de columnas. Las 15 primeras son las originales; las nuevas van siempre al final.
const HEADERS = [
  "Fecha", "Nombre", "WhatsApp", "Diseño", "Descuento %", "Zona",
  "Mensaje", "Origen (campaña/anuncio)", "utm_source", "utm_medium",
  "utm_campaign", "fbclid/gclid", "Referrer", "Página", "Estado",
  // nuevas (calificación)
  "Tiene lugar", "Plazo", "Inversión", "Calificado", "Precio desde",
  // nuevas (agenda de visita y simulador)
  "Ciudad o barrio", "Día preferido", "Franja", "Medidas del patio"
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SHEET_ID);
    let sh = ss.getSheetByName(SHEET_TAB);

    if (!sh) {
      sh = ss.insertSheet(SHEET_TAB);
      sh.appendRow(HEADERS);
      sh.setFrozenRows(1);
    }
    const header = ensureHeaders(sh);

    const last = data.last_touch  || {};
    const first = data.first_touch || {};

    // Los campos nuevos son opcionales: un envío viejo (sin ellos) deja esas celdas vacías.
    const values = {
      "Fecha": data.submitted_at || new Date().toISOString(),
      "Nombre": data.name || "",
      "WhatsApp": "'" + (data.phone || ""),              // ' fuerza texto y conserva el 0 inicial
      "Diseño": data.design || "",
      "Descuento %": data.discount || 0,
      "Zona": data.zona || "",
      "Mensaje": data.message || "",
      "Origen (campaña/anuncio)": data.source || "",
      "utm_source": last.utm_source   || first.utm_source   || "",
      "utm_medium": last.utm_medium   || first.utm_medium   || "",
      "utm_campaign": last.utm_campaign || first.utm_campaign || "",
      "fbclid/gclid": last.fbclid || last.gclid || first.fbclid || first.gclid || "",
      "Referrer": last.referrer || "",
      "Página": data.page || "",
      "Estado": "Nuevo",
      "Tiene lugar": data.tiene_lugar_label || data.tiene_lugar || "",
      "Plazo": data.plazo_label || data.plazo || "",
      "Inversión": data.inversion_label || data.inversion || "",
      "Calificado": typeof data.calificado === "boolean" ? (data.calificado ? "Sí" : "No") : "",
      "Precio desde": typeof data.price_from_gs === "number" ? data.price_from_gs : "",
      "Ciudad o barrio": data.ciudad || "",
      "Día preferido": data.dia_label || data.dia || "",
      "Franja": data.franja_label || data.franja || "",
      "Medidas del patio": data.medidas_patio || ""
    };

    const row = header.map(function (h) {
      if (!(h in values)) return "";                       // columnas propias tuyas: quedan vacías
      return h === "WhatsApp" ? values[h] : safeCell(values[h]);
    });
    sh.appendRow(row);

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

// Lee la fila 1 y agrega al final los títulos de HEADERS que falten. Devuelve la fila de títulos.
function ensureHeaders(sh) {
  const lastCol = Math.max(sh.getLastColumn(), 1);
  const header = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); });
  // si la hoja estaba vacía, getValues devuelve [""]
  const current = header.filter(function (h) { return h !== ""; }).length ? header : [];
  const missing = HEADERS.filter(function (h) { return current.indexOf(h) === -1; });
  if (missing.length) {
    sh.getRange(1, current.length + 1, 1, missing.length).setValues([missing]);
  }
  return current.concat(missing);
}

// Evita que un texto que empieza con = + - @ (o tab/retorno) se ejecute como fórmula.
function safeCell(v) {
  if (typeof v !== "string") return v;
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function doGet() {
  return json({ ok: true, service: "Miquincho CRM" });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
