/*
 * 4.35 (U61): veilige HTML-sjablonen. kmaHtml`<b>${naam}</b>` maakt elke ingevoegde waarde onschadelijk (escapen), zodat
 * een naam of tekst met < > & " ' de pagina nooit kan verstoren. Voor HTML die al veilig is gemaakt: kmaHtml.raw(html).
 * Lijsten worden aan elkaar geplakt (elk element apart geëscapet, tenzij het zelf kmaHtml-uitvoer is).
 * Nieuwe code gebruikt kmaHtml in plaats van tekst + '<b>' + waarde + '</b>'.
 * Copyright (c) 2026 T.T.W. Gramser. Alle rechten voorbehouden.
 */
/* global module */
(function (root) {
  'use strict';
  var TEKENS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
  function Veilig(s) { this.html = String(s); }
  Veilig.prototype.toString = function () { return this.html; };
  function esc(v) {
    if (v == null || v === false) return '';
    if (v instanceof Veilig) return v.html;
    if (Array.isArray(v)) return v.map(esc).join('');
    return String(v).replace(/[&<>"'`]/g, function (c) { return TEKENS[c]; });
  }
  function kmaHtml(delen) {
    var uit = delen[0];
    for (var i = 1; i < delen.length; i++) uit += esc(arguments[i]) + delen[i];
    return new Veilig(uit);
  }
  kmaHtml.raw = function (html) { return new Veilig(html == null ? '' : html); };
  kmaHtml.esc = esc;
  /* 4.41: de datum van hier (JJJJ-MM-DD). toISOString geeft de datum in UTC; in Nederland is dat tussen 0.00 en 1.00 uur (zomer: 2.00)
   * nog gisteren, zodat een notitie of bestandsnaam dan een dag te vroeg stond. Zonder argument: vandaag. */
  function kmaDag(d) {
    var x = d instanceof Date ? d : d == null ? new Date() : new Date(d);
    return isNaN(+x) ? '' : x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2);
  }
  kmaHtml.dag = kmaDag;
  if (typeof module !== 'undefined' && module.exports) module.exports = kmaHtml; else root.kmaHtml = kmaHtml;
  if (typeof window !== 'undefined') window.kmaDag = kmaDag;
})(typeof window !== 'undefined' ? window : this);
