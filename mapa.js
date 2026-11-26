/* Conecta Territorio · mapa esquemático de la red.
   Contorno simplificado a mano (lon, lat): orienta, no sirve para medir. */
(function () {
  'use strict';
  var CT = window.CT;
  var K = 62, LON0 = -9.7, LAT0 = 44.1, CX = Math.cos(40 * Math.PI / 180);

  function px(lon, lat) {
    return [Math.round((lon - LON0) * CX * K * 10) / 10, Math.round((LAT0 - lat) * K * 10) / 10];
  }

  var PENINSULA = [
    [-9.27, 42.9], [-9.22, 43.15], [-8.85, 43.32], [-8.4, 43.38], [-8.25, 43.48], [-8.05, 43.71], [-7.69, 43.79], [-7.25, 43.57],
    [-7.04, 43.55], [-6.55, 43.56], [-6.08, 43.58], [-5.85, 43.66], [-5.66, 43.55], [-5.1, 43.48], [-4.52, 43.4], [-4.05, 43.44],
    [-3.8, 43.48], [-3.58, 43.51], [-3.22, 43.4], [-3.03, 43.37], [-2.75, 43.45], [-2.35, 43.31], [-1.98, 43.33], [-1.79, 43.38],
    [-1.73, 43.3], [-1.5, 43.28], [-1.4, 43.1], [-1.3, 43.07], [-0.95, 42.96], [-0.72, 42.89], [-0.55, 42.79], [-0.31, 42.84],
    [-0.05, 42.7], [0.18, 42.73], [0.48, 42.69], [0.67, 42.69], [0.67, 42.85], [0.86, 42.82], [1.1, 42.78], [1.36, 42.72],
    [1.44, 42.6], [1.42, 42.48], [1.52, 42.43], [1.73, 42.49], [1.96, 42.45], [2.26, 42.43], [2.48, 42.34], [2.68, 42.4],
    [3.03, 42.47], [3.17, 42.44], [3.32, 42.32], [3.16, 42.25], [3.12, 42.12], [3.22, 41.95], [3.13, 41.85], [2.8, 41.67],
    [2.45, 41.53], [2.18, 41.37], [1.9, 41.25], [1.6, 41.18], [1.25, 41.11], [1.05, 41.04], [0.88, 40.9], [0.72, 40.81],
    [0.87, 40.72], [0.6, 40.6], [0.48, 40.47], [0.2, 40.18], [0, 39.97], [-0.2, 39.7], [-0.32, 39.45], [-0.23, 39.18],
    [-0.15, 38.99], [0.11, 38.84], [0.23, 38.74], [0.05, 38.63], [-0.13, 38.53], [-0.4, 38.36], [-0.52, 38.19], [-0.65, 38],
    [-0.75, 37.8], [-0.69, 37.63], [-0.98, 37.58], [-1.3, 37.56], [-1.58, 37.4], [-1.82, 37.18], [-1.9, 36.95], [-2.19, 36.72],
    [-2.46, 36.83], [-2.7, 36.69], [-3.02, 36.75], [-3.52, 36.72], [-3.87, 36.74], [-4.42, 36.71], [-4.63, 36.51], [-4.88, 36.5],
    [-5.15, 36.42], [-5.34, 36.15], [-5.44, 36.07], [-5.61, 36.01], [-6.03, 36.18], [-6.29, 36.53], [-6.43, 36.74], [-6.5, 36.96],
    [-6.9, 37.18], [-7.2, 37.2], [-7.41, 37.18], [-7.44, 37.4], [-7.51, 37.55], [-7.28, 37.95], [-7, 38.03], [-6.93, 38.21],
    [-7.14, 38.26], [-7.33, 38.45], [-7.27, 38.72], [-7.03, 38.88], [-6.96, 39.02], [-7.14, 39.14], [-7.31, 39.36], [-7.31, 39.46],
    [-7.54, 39.66], [-7.02, 39.67], [-6.9, 39.86], [-6.87, 40.02], [-6.95, 40.2], [-6.8, 40.36], [-6.8, 40.55], [-6.82, 40.85],
    [-6.93, 41.03], [-6.69, 41.2], [-6.48, 41.3], [-6.32, 41.4], [-6.19, 41.57], [-6.35, 41.67], [-6.55, 41.69], [-6.52, 41.87],
    [-6.57, 41.95], [-6.83, 41.95], [-7.19, 41.88], [-7.43, 41.81], [-7.7, 41.9], [-8.05, 41.82], [-8.16, 41.82], [-8.2, 42.15],
    [-8.52, 42.08], [-8.65, 42.04], [-8.75, 41.93], [-8.87, 41.87], [-8.88, 42.11], [-8.72, 42.25], [-8.87, 42.26], [-8.75, 42.4],
    [-8.93, 42.46], [-8.8, 42.6], [-9.05, 42.55], [-8.95, 42.77], [-9.13, 42.76]
  ];
  var ISLAS = [
    [[2.33, 39.57], [2.7, 39.81], [3.2, 39.96], [3.12, 39.8], [3.36, 39.77], [3.47, 39.71], [3.33, 39.53], [3.06, 39.27], [2.79, 39.36], [2.63, 39.56], [2.52, 39.46]],
    [[3.8, 40.05], [4.1, 40.07], [4.32, 39.9], [4.2, 39.82], [3.82, 39.93]],
    [[1.22, 38.97], [1.38, 39.08], [1.62, 39.03], [1.52, 38.9], [1.4, 38.84], [1.25, 38.87]],
    [[1.4, 38.73], [1.58, 38.67], [1.45, 38.66]]
  ];
  /* Canarias en recuadro: [cx, cy, rx, ry, giro] dentro de una caja de 96 x 60 */
  var CANARIAS = [[10, 44, 4, 5, 0], [15, 20, 4, 7, 10], [25, 37, 4, 4, 0], [40, 31, 11, 5, -28], [57, 40, 6, 6, 0], [77, 27, 4, 11, 24], [86, 11, 6, 3, -35]];

  function trazo(pts) {
    return 'M' + pts.map(function (p) { return px(p[0], p[1]).join(','); }).join('L') + 'Z';
  }
  var D_TIERRA = trazo(PENINSULA) + ISLAS.map(trazo).join('');

  function punto(id) {
    var t = CT.territorios.filter(function (x) { return x.id === id; })[0];
    return px(t.lon, t.lat);
  }

  function arco(a, b) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    if (ny > 0) { nx = -nx; ny = -ny; }          /* la curva siempre se arquea hacia arriba */
    var h = len * 0.22;
    return 'M' + a[0] + ',' + a[1] + ' Q' + (mx + nx * h).toFixed(1) + ',' + (my + ny * h).toFixed(1) + ' ' + b[0] + ',' + b[1];
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* o: { tema: 'oscuro' | 'claro', sel: id de territorio, etiquetas: bool, estado: 'validada' | 'prueba' | '' } */
  CT.mapa = function (o) {
    o = o || {};
    var rutas = CT.ideas.filter(function (r) { return !o.estado || r.estado === o.estado; });
    var peso = {};
    CT.ideas.forEach(function (r) { peso[r.de] = (peso[r.de] || 0) + 1; peso[r.a] = (peso[r.a] || 0) + 1; });

    var h = '<svg class="mapa mapa-' + (o.tema || 'claro') + (o.sel ? ' con-sel' : '') + '" viewBox="-6 0 692 520" role="img" aria-label="Mapa esquemático de la red: territorios e ideas que viajan entre ellos">';
    h += '<path class="tierra" d="' + D_TIERRA + '"/>';
    h += '<g class="canarias" transform="translate(4,446)"><rect class="caja" x="0" y="0" width="96" height="60" rx="6"/>';
    CANARIAS.forEach(function (c) {
      h += '<ellipse class="tierra" cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="' + c[3] + '" transform="rotate(' + c[4] + ' ' + c[0] + ' ' + c[1] + ')"/>';
    });
    h += '</g>';

    rutas.forEach(function (r, i) {
      var d = arco(punto(r.de), punto(r.a));
      var act = o.sel && (r.de === o.sel || r.a === o.sel);
      var cls = 'ruta ruta-' + r.estado + (act ? ' act' : '');
      h += '<path class="' + cls + '" d="' + d + '"/>';
      h += '<circle class="viajero viajero-' + r.estado + (act ? ' act' : '') + '" r="4"><animateMotion dur="' + (5 + (i % 4)) + 's" begin="-' + (i * 1.3).toFixed(1) + 's" repeatCount="indefinite" path="' + d + '"/></circle>';
    });

    CT.territorios.forEach(function (t) {
      var p = px(t.lon, t.lat), n = peso[t.id] || 0, r = 5 + Math.min(3, n) * 1.4;
      var dx = 0, dy = 4, anc = 'start';
      if (t.lab === 'r') { dx = r + 6; }
      if (t.lab === 'l') { dx = -(r + 6); anc = 'end'; }
      if (t.lab === 't') { dy = -(r + 7); anc = 'middle'; }
      if (t.lab === 'b') { dy = r + 15; anc = 'middle'; }
      var cls = 'nodo' + (o.sel === t.id ? ' sel' : '');
      h += '<g class="' + cls + '" data-act="terr" data-id="' + t.id + '" data-tip="' + esc(t.nombre + ' · ' + t.region) + '" tabindex="0" role="button" aria-label="' + esc(t.nombre + ', ' + t.region) + '">';
      h += '<circle class="halo" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r + 7) + '"/>';
      h += '<circle class="pto" cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"/>';
      if (o.etiquetas !== false) {
        h += '<text x="' + (p[0] + dx) + '" y="' + (p[1] + dy) + '" text-anchor="' + anc + '">' + esc(t.nombre) + '</text>';
      }
      h += '</g>';
    });
    return h + '</svg>';
  };
})();
