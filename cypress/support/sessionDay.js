/**
 * Sesión de índices de EE.UU.
 * El cron de las 9:00 ART corre antes de la apertura (9:30 ET), así que
 * la fecha calendario de hoy todavía no tiene velas de sesión.
 */

function formatUtcDate(date) {
  return date.toISOString().slice(0, 10);
}

/** Último día hábil anterior a hoy (UTC). Lunes → viernes. */
function lastBusinessDayUtc(from = new Date()) {
  const date = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  do {
    date.setUTCDate(date.getUTCDate() - 1);
  } while (date.getUTCDay() === 0 || date.getUTCDay() === 6);
  return formatUtcDate(date);
}

module.exports = {
  formatUtcDate,
  lastBusinessDayUtc,
};
