/* Conecta Territorio · pantallas. Cada CT.V.x devuelve el HTML de una vista;
   CT.A.x responde a los elementos con data-act="x". */
(function () {
  'use strict';
  var CT = window.CT, h = CT.h, V = CT.V, A = CT.A, esc = h.esc;

  function etq(s) { return '<span class="etq">' + esc(s) + '</span>'; }
  function cab(eyebrow, titulo, texto, extra) {
    return '<header class="cab"><div><div class="eyebrow">' + eyebrow + '</div><h1>' + titulo + '</h1>' + (texto ? '<p class="lead">' + texto + '</p>' : '') + '</div>' + (extra || '') + '</header>';
  }
  function repinta() { CT.guardar(); CT.pintar(true); }
  function desbloquear(id) {
    if (CT.S.insignias.indexOf(id) >= 0) return false;
    CT.S.insignias.push(id);
    CT.aviso('Insignia desbloqueada: ' + h.de(CT.insignias, id).nombre, 'ok');
    CT.confeti();
    return true;
  }

  /* =====================================================================
     Motor de equipos: propuesta explicable a partir de las personas inscritas
     ===================================================================== */
  var DISP = { 'Disponible': 1, 'Por turnos': 0.7, 'Limitada': 0.4 };
  var asientoSel = null;

  function puntuar(ids, r) {
    var ps = ids.map(h.persona);
    var distintos = function (campo) { var s = {}; ps.forEach(function (p) { s[p[campo]] = 1; }); return Object.keys(s).length; };
    var cubiertos = r.necesita.filter(function (s) { return ps.some(function (p) { return p.sabe.indexOf(s) >= 0; }); }).length;
    var terrs = distintos('terr'), areas = distintos('area'), etapas = distintos('etapa');
    var disp = ps.length ? ps.reduce(function (a, p) { return a + DISP[p.disp]; }, 0) / ps.length : 0;
    var c = [
      { k: 'Conocimientos complementarios', peso: 30, v: cubiertos / r.necesita.length, det: cubiertos + ' de ' + r.necesita.length + ' cubiertos' },
      { k: 'Mezcla de territorios', peso: 20, v: Math.min(1, terrs / 4), det: terrs + (terrs === 1 ? ' territorio' : ' territorios') },
      { k: 'Mezcla de áreas', peso: 20, v: Math.min(1, areas / 3), det: areas + (areas === 1 ? ' área' : ' áreas') },
      { k: 'Etapas profesionales', peso: 15, v: Math.min(1, etapas / 3), det: etapas + (etapas === 1 ? ' etapa' : ' etapas distintas') },
      { k: 'Disponibilidad en las fechas', peso: 15, v: disp, det: Math.round(disp * 100) + ' % de media' }
    ];
    var total = c.reduce(function (a, x) { return a + x.peso * x.v; }, 0) / 100;
    return { total: total, criterios: c, reglas: [[ps.length >= 5 && ps.length <= 6, '5 o 6 personas'], [areas >= 2, 'Al menos dos áreas'], [terrs >= 2, 'Al menos dos territorios']] };
  }
  function candidatos(r) {
    var c = r.inscritos.slice();
    if (CT.S.apuntado[r.id] && c.indexOf(CT.yo) < 0) c.push(CT.yo);
    return c;
  }
  function proponer(r) {
    var resto = candidatos(r), ids = [];
    while (ids.length < 6 && resto.length) {
      var mejor = 0, nota = -1;
      for (var i = 0; i < resto.length; i++) { var n = puntuar(ids.concat(resto[i]), r).total; if (n > nota + 1e-9) { nota = n; mejor = i; } }
      ids.push(resto.splice(mejor, 1)[0]);
    }
    return ids;
  }
  function equipoDe(r) {
    var paso = h.paso(r.estado);
    if (paso < 2) return { ids: [], validado: false };
    return CT.S.equipos[r.id] || { ids: proponer(r), validado: paso >= 4 };
  }
  function porQue(p, ids, r) {
    var otros = ids.filter(function (x) { return x !== p.id; }).map(h.persona), partes = [];
    var cubre = r.necesita.filter(function (s) { return p.sabe.indexOf(s) >= 0; });
    var unico = cubre.filter(function (s) { return !otros.some(function (o) { return o.sabe.indexOf(s) >= 0; }); });
    if (unico.length) partes.push('Solo esta persona sabe de ' + unico[0].toLowerCase());
    else if (cubre.length) partes.push('Refuerza ' + cubre[0].toLowerCase());
    if (!otros.some(function (o) { return o.terr === p.terr; })) partes.push('única voz de ' + h.terr(p.terr).nombre);
    if (!otros.some(function (o) { return o.area === p.area; })) partes.push('única de ' + p.area);
    if (!otros.some(function (o) { return o.etapa === p.etapa; })) partes.push('etapa ' + p.etapa.toLowerCase());
    return partes.slice(0, 2).join(' · ') || 'Completa el grupo y está disponible';
  }

  /* =====================================================================
     Piezas compartidas
     ===================================================================== */
  function viaMini(paso) {
    return '<span class="via-mini" aria-hidden="true">' + CT.estados.map(function (e, i) { return '<i class="' + (i < paso ? 'hecho' : i === paso ? 'ahora' : '') + '"></i>'; }).join('') + '</span>';
  }
  function tarjetaReto(r, porque) {
    var t = h.terr(r.terr), paso = h.paso(r.estado), eq = equipoDe(r), gente;
    if (paso < 2) gente = '<small>Sin convocatoria todavía</small>';
    else if (paso < 4 && !eq.validado) gente = h.avatares(candidatos(r), 4) + '<small>' + candidatos(r).length + ' inscritas · 6 plazas</small>';
    else gente = h.avatares(eq.ids, 4) + '<small>Equipo de ' + eq.ids.length + '</small>';
    return '<a class="tarjeta reto" href="#/retos/' + r.id + '">' +
      '<div class="reto-top">' + h.lugar(t) + h.pillEstado(r.estado) + '</div>' +
      '<h3>' + esc(r.titulo) + '</h3><p>' + esc(r.resumen) + '</p>' +
      (porque ? '<p class="porque"><b>Por qué tú</b> ' + esc(porque) + '</p>' : '') +
      '<div class="etqs">' + r.necesita.slice(0, 3).map(etq).join('') + '</div>' +
      '<div class="reto-pie"><span class="gente">' + gente + '</span><span class="xp-pend">+' + r.xp + ' XP al validar</span></div>' + viaMini(paso) + '</a>';
  }
  function filaIdea(i) {
    var guardada = CT.S.maleta.indexOf(i.id) >= 0, a = h.persona(i.autor);
    return '<li class="idea"><span class="idea-ruta estado-' + i.estado + '"><b>' + esc(h.terr(i.de).nombre) + '</b><svg viewBox="0 0 40 12" aria-hidden="true"><path d="M1 6h34m-5-4 5 4-5 4"/></svg><b>' + esc(h.terr(i.a).nombre) + '</b></span>' +
      '<div class="idea-txt"><h4>' + esc(i.titulo) + '</h4><p>' + esc(i.resumen) + '</p><small>' + h.avatar(a, 'mini') + esc(a.nombre) + ' · ' + esc(i.cuando) + '</small></div>' +
      '<button class="btn btn-mini' + (guardada ? ' hecho' : '') + '" data-act="guardar-idea" data-id="' + i.id + '" aria-pressed="' + guardada + '">' + (guardada ? '✓ En tu maleta' : 'Guardar') + '</button></li>';
  }
  function panelSalidas() {
    var filas = CT.salidas.map(function (s) {
      var r = h.reto(s.reto), pedida = CT.S.plazas[s.id], accion;
      if (s.id === 's1') accion = '<span class="sal-ok">Tienes plaza</span>';
      else if (s.estado === 'espera') accion = '<span class="sal-no">—</span>';
      else accion = '<button class="btn-panel' + (pedida ? ' pedida' : '') + '" data-act="plaza" data-id="' + s.id + '">' + (pedida ? 'Solicitada ✓' : 'Pedir plaza') + '</button>';
      return '<div class="sal-fila" role="row"><span class="sal-fecha" role="cell">' + s.fecha + '</span><span class="sal-dest" role="cell">' + esc(s.destino) + '</span>' +
        '<a class="sal-reto" role="cell" href="#/retos/' + r.id + '">' + esc(r.titulo) + '</a><span class="sal-dur" role="cell">' + s.dur + '</span><span class="sal-plz" role="cell">' + s.plazas + '</span>' +
        '<span class="sal-est sal-' + s.estado + '" role="cell"><i></i>' + s.texto + '</span><span class="sal-acc" role="cell">' + accion + '</span></div>';
    }).join('');
    return '<section class="panel-salidas" aria-label="Próximas salidas"><div class="sal-titulo"><h2>Próximas salidas</h2><span>Cada salida parte de un reto con sponsor · participación dentro de jornada</span></div>' +
      '<div class="sal-tabla" role="table"><div class="sal-fila sal-cab" role="row"><span role="columnheader">Salida</span><span role="columnheader">Destino</span><span role="columnheader">Reto</span><span role="columnheader">Duración</span><span role="columnheader">Plazas</span><span role="columnheader">Estado</span><span role="columnheader"></span></div>' + filas + '</div></section>';
  }

  /* =====================================================================
     Inicio
     ===================================================================== */
  function recomendados() {
    var yo = h.persona(CT.yo), mio = h.terr(yo.terr).nombre;
    return h.retos().filter(function (r) { var p = h.paso(r.estado); return p >= 2 && p <= 4 && !CT.S.apuntado[r.id]; }).map(function (r) {
      var comun = r.necesita.filter(function (s) { return yo.sabe.indexOf(s) >= 0; }), nota = comun.length * 3 + (r.area === yo.area ? 1 : 0), por;
      if (comun.length) por = 'Sabes de ' + comun[0].toLowerCase() + ', y es justo lo que piden.';
      else if (r.area === yo.area) por = 'Es de tu área y todavía no participa nadie de ' + mio + '.';
      else por = 'No hay nadie de ' + mio + ': aportarías una mirada distinta.';
      return { r: r, nota: nota - r.dias / 1000, por: por };
    }).sort(function (a, b) { return b.nota - a.nota; }).slice(0, 3);
  }

  V[''] = function () {
    var S = CT.S, niv = h.nivel(S.xp), activos = h.retos().filter(function (r) { return h.paso(r.estado) >= 2 && h.paso(r.estado) <= 5; }).length;
    var dias = ['D', 'L', 'M', 'X', 'J', 'V', 'S'], hoy = new Date().getDay(), racha = '';
    for (var i = 0; i < 7; i++) {
      var llena = S.misionHoy ? i > 6 - S.racha : (i >= 6 - S.racha && i < 6);
      racha += '<span class="dia' + (llena ? ' lleno' : '') + (i === 6 ? ' es-hoy' : '') + '"><i></i>' + dias[(hoy - 6 + i + 14) % 7] + '</span>';
    }
    var pasos = [['Descubre', 'Qué sabe hacer cada territorio', 'atlas'], ['Conecta', 'Con la persona que ya lo resolvió', 'personas'], ['Visita', 'Solo si hace falta verlo en campo', 'misiones'], ['Aplica', 'Adapta la idea y pruébala', 'retos'], ['Comparte', 'Lo validado vuelve a la red', 'pasaporte']];

    return '<section class="heroe">' +
      '<div class="heroe-txt"><div class="directo"><i></i>En directo · ' + CT.ideas.length + ' ideas viajando por la red</div>' +
      '<h1>Las buenas ideas<br>también <em>viajan</em>.</h1>' +
      '<p>Comparte un problema, encuentra a quien ya lo resolvió y consigue que la solución llegue a otro territorio.</p>' +
      '<div class="fila"><a class="btn btn-p" href="#/retos">Ver retos abiertos</a><a class="btn btn-claro" href="#/misiones">Seguir mi misión</a></div>' +
      '<dl class="heroe-cifras"><div><dt>' + activos + '</dt><dd>retos en marcha</dd></div><div><dt>' + CT.ideas.length + '</dt><dd>ideas que ya viajaron</dd></div><div><dt>' + CT.territorios.length + '</dt><dd>territorios</dd></div><div><dt>' + (CT.personas.length - 1) + '</dt><dd>personas que saben</dd></div></dl></div>' +
      '<div class="heroe-mapa">' + CT.mapa({ tema: 'oscuro' }) + h.icono(2, 'heroe-mascota') + '</div></section>' +

      '<ol class="flujo">' + pasos.map(function (p, i) { return '<li><a href="#/' + p[2] + '"><span class="n">' + (i + 1) + '</span><b>' + p[0] + '</b><small>' + p[1] + '</small></a></li>'; }).join('') + '</ol>' +

      '<section class="rejilla c3 tu-dia">' +
      '<article class="tarjeta hoy' + (S.misionHoy ? ' cumplida' : '') + '"><div class="eyebrow">Misión de hoy</div><h3>Conecta dos territorios</h3>' +
      (S.misionHoy ? '<p>Hecho. Has guardado una experiencia de otro territorio.</p><span class="sello-mini">✓ Cumplida</span>'
        : '<p>Guarda en tu maleta una experiencia de otro territorio que puedas aplicar en el tuyo.</p><button class="btn btn-s" data-act="ir-ideas">Ver experiencias</button><small class="nota">Mantiene tu racha · +30 XP en tránsito</small>') +
      h.icono(7, 'hoy-cromo') + '</article>' +
      '<article class="tarjeta racha"><div class="eyebrow">Racha territorial</div><div class="racha-num"><b>' + S.racha + '</b> días</div><div class="semana">' + racha + '</div><p class="muted">' + (S.misionHoy ? 'Hoy ya cuenta. Vuelve mañana.' : 'Completa la misión de hoy para no perderla.') + '</p></article>' +
      '<article class="tarjeta nivel"><div class="eyebrow">Tu pasaporte</div><div class="nivel-fila">' + h.anillo(niv.pct, String(niv.n)) + '<div><h3>Nivel ' + niv.n + ' · ' + niv.nombre + '</h3><p class="muted">' + (niv.sig ? S.xp + ' / ' + niv.sig.min + ' XP · siguiente: ' + niv.sig.nombre : S.xp + ' XP · nivel máximo') + '</p></div></div>' + h.medidor(niv.pct / 100, 'xp') +
      '<p class="transito">' + (S.transito ? '<b>+' + S.transito + ' XP en tránsito.</b> Se validan cuando la mejora se comprueba, no al hacer clic.' : 'Todo tu XP está validado: son mejoras comprobadas.') + '</p></article></section>' +

      '<section class="bloque"><div class="bloque-cab"><h2>Retos que te necesitan</h2><a href="#/retos">Ver los ' + h.retos().length + ' retos</a></div><div class="rejilla c3">' + recomendados().map(function (x) { return tarjetaReto(x.r, x.por); }).join('') + '</div></section>' +

      panelSalidas() +

      '<section class="bloque" id="ideas"><div class="bloque-cab"><h2>Ideas que ya han viajado</h2><a href="#/atlas">Verlas en el atlas</a></div><ul class="ideas tarjeta">' + CT.ideas.map(filaIdea).join('') + '</ul></section>';
  };

  A['ir-ideas'] = function () { var el = document.getElementById('ideas'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  A['guardar-idea'] = function (el) {
    var S = CT.S, id = el.getAttribute('data-id'), i = S.maleta.indexOf(id), idea = h.de(CT.ideas, id);
    if (i >= 0) { S.maleta.splice(i, 1); repinta(); return; }
    S.maleta.push(id);
    if (!S.misionHoy && idea.de !== h.persona(CT.yo).terr) {
      S.misionHoy = true; S.racha += 1; S.transito += 30;
      CT.aviso('Misión de hoy cumplida: racha de ' + S.racha + ' días y +30 XP en tránsito.', 'ok');
    } else CT.aviso('Guardada en tu maleta territorial.');
    if (S.maleta.length + S.maletaBase >= h.de(CT.insignias, 'maleta').meta) desbloquear('maleta');
    repinta();
  };
  A.plaza = function (el) {
    var id = el.getAttribute('data-id');
    CT.S.plazas[id] = !CT.S.plazas[id];
    if (CT.S.plazas[id]) CT.aviso('Solicitud enviada. Tu responsable la autoriza y el tiempo cuenta como jornada.', 'ok');
    repinta();
  };
  A.terr = function (el) { CT.ir('#/atlas/' + el.getAttribute('data-id')); };

  /* =====================================================================
     Retos: bolsa y ficha
     ===================================================================== */
  var FR = { q: '', grupo: 'todos', area: '', terr: '' };
  var GRUPOS = [['todos', 'Todos', null], ['buscan', 'Buscan gente', ['abierto', 'equipo']], ['marcha', 'En marcha', ['activo', 'piloto']], ['resultado', 'Con resultado', ['cerrado', 'escalado']], ['revision', 'En revisión', ['borrador', 'validacion']]];
  var REGLA = {
    borrador: 'Falta sponsor, objetivo o entregable. Un reto no pasa a activo sin los tres.',
    validacion: 'RRHH / Formación revisa encaje, seguridad y sponsor antes de abrir la convocatoria.',
    abierto: 'Convocatoria abierta: cualquiera puede inscribirse o proponer a quien sabe.',
    equipo: 'La IA propone un grupo diverso. Una persona lo valida y cada participante acepta.',
    activo: 'El equipo prepara su hipótesis y, si hace falta verlo en campo, visita el territorio.',
    piloto: 'La solución se está probando en otro territorio. Seguimiento a 30, 90 y 180 días.',
    cerrado: 'La Dirección sponsor ha decidido: probar, archivar con causa o escalar.',
    escalado: 'La práctica ya se aplica en más territorios.'
  };
  function opciones(lista, sel, vacio) {
    return '<option value="">' + vacio + '</option>' + lista.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === sel ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
  }
  var OPC_TERR = function () { return CT.territorios.map(function (t) { return [t.id, t.nombre]; }); };
  var OPC_AREA = function () { return CT.areas.map(function (a) { return [a, a]; }); };

  function retosFiltrados() {
    var q = h.plano(FR.q), g = h.de(GRUPOS.map(function (x) { return { id: x[0], e: x[2] }; }), FR.grupo);
    return h.retos().filter(function (r) {
      var t = h.terr(r.terr);
      if (g.e && g.e.indexOf(r.estado) < 0) return false;
      if (FR.area && r.area !== FR.area) return false;
      if (FR.terr && r.terr !== FR.terr) return false;
      return !q || h.plano(r.titulo + ' ' + r.resumen + ' ' + r.necesita.join(' ') + ' ' + t.nombre + ' ' + t.region).indexOf(q) >= 0;
    });
  }
  function pintarRetos() {
    var caja = document.getElementById('lista-retos'), lista = retosFiltrados();
    if (!caja) return;
    caja.innerHTML = lista.length ? lista.map(function (r) { return tarjetaReto(r); }).join('')
      : '<div class="vacio">' + h.icono(3, 'vacio-cromo') + '<h3>Ningún reto con ese filtro</h3><p>Si el problema existe y nadie lo ha publicado, puede ser el tuyo.</p><button class="btn btn-p" data-act="publicar">Publicar un reto</button></div>';
    document.getElementById('cuenta-retos').textContent = lista.length + (lista.length === 1 ? ' reto' : ' retos');
  }

  V.retos = function (id) {
    if (id && h.reto(id)) return fichaReto(h.reto(id));
    return cab('Bolsa de retos', 'Empieza por el problema.', 'Aquí no se publican ideas sueltas: cada reto tiene dueño, evidencia, una Dirección sponsor y un resultado esperado.',
      '<button class="btn btn-p" data-act="publicar">Publicar un reto</button>') +
      '<div class="filtros"><div class="segmento" role="group" aria-label="Estado">' + GRUPOS.map(function (g) { return '<button data-act="filtro-reto" data-v="' + g[0] + '" aria-pressed="' + (FR.grupo === g[0]) + '">' + g[1] + '</button>'; }).join('') + '</div>' +
      '<input class="campo" type="search" data-f="retos.q" value="' + esc(FR.q) + '" placeholder="Filtrar por tema o conocimiento" aria-label="Filtrar retos">' +
      '<select class="campo" data-f="retos.area" aria-label="Área">' + opciones(OPC_AREA(), FR.area, 'Todas las áreas') + '</select>' +
      '<select class="campo" data-f="retos.terr" aria-label="Territorio">' + opciones(OPC_TERR(), FR.terr, 'Todos los territorios') + '</select>' +
      '<span class="cuenta" id="cuenta-retos"></span></div><div class="rejilla c3" id="lista-retos"></div>';
  };
  CT.despues.retos = function (id) { if (!id || !h.reto(id)) pintarRetos(); };
  A['filtro-reto'] = function (el) {
    FR.grupo = el.getAttribute('data-v');
    [].forEach.call(el.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === el)); });
    pintarRetos();
  };

  function fichaReto(r) {
    var S = CT.S, t = h.terr(r.terr), paso = h.paso(r.estado), eq = equipoDe(r), apuntada = !!S.apuntado[r.id];
    var inv = (S.invitaciones[r.id] || []).map(h.persona), sal = CT.salidas.filter(function (s) { return s.reto === r.id; })[0];
    var idea = CT.ideas.filter(function (i) { return i.a === r.terr || i.de === r.terr; })[0];

    var via = '<ol class="via-reto">' + CT.estados.map(function (e, i) { return '<li class="' + (i < paso ? 'hecho' : i === paso ? 'ahora' : '') + '"><span class="est"></span><b>' + e.nombre + '</b></li>'; }).join('') + '</ol><p class="regla"><b>' + h.estado(r.estado).nombre + '.</b> ' + REGLA[r.estado] + '</p>';

    var acciones;
    if (paso < 2) acciones = '<p class="muted">Todavía no admite inscripciones. ' + (r.estado === 'borrador' ? 'Complétalo para enviarlo a validación.' : 'Está en revisión.') + '</p>';
    else if (paso > 5) acciones = '<p class="muted">Este reto ya tiene resultado. Puedes guardar la práctica o contactar con el equipo.</p>';
    else acciones = '<button class="btn ' + (apuntada ? 'btn-s hecho' : 'btn-p') + ' ancho" data-act="apuntar" data-id="' + r.id + '">' + (apuntada ? '✓ Estás inscrita' : 'Me apunto') + '</button>' +
      (apuntada ? '<small class="nota">' + (r.mision ? 'Formas parte del equipo de este reto.' : 'Pendiente de que tu responsable lo autorice. Cuenta como jornada.') + '</small>' : '') +
      '<button class="btn btn-s ancho" data-act="proponer" data-id="' + r.id + '">Proponer a quien sabe</button>';
    if (inv.length) acciones += '<ul class="invitadas">' + inv.map(function (p) { return '<li>' + h.avatar(p, 'mini') + '<span><b>' + esc(p.nombre) + '</b><small>Invitación privada enviada · puede aceptar, declinar o derivar</small></span></li>'; }).join('') + '</ul>';
    if (r.mision) acciones += '<a class="btn btn-p ancho" href="#/misiones">Ir a mi misión</a>';

    return '<a class="volver" href="#/retos">← Bolsa de retos</a>' +
      '<header class="reto-cab"><div class="reto-top">' + h.lugar(t) + h.pillEstado(r.estado) + '</div><h1>' + esc(r.titulo) + '</h1>' +
      '<dl class="meta"><div><dt>Dirección sponsor</dt><dd>' + esc(r.sponsor) + '</dd></div><div><dt>Área</dt><dd>' + esc(r.area) + '</dd></div><div><dt>Publicado</dt><dd>hace ' + r.dias + ' días</dd></div><div><dt>Formato</dt><dd>' + esc(r.visita) + '</dd></div><div><dt>Reconocimiento</dt><dd>+' + r.xp + ' XP al validar</dd></div></dl></header>' +
      '<section class="tarjeta"><div class="eyebrow">Recorrido del reto</div>' + via + '</section>' +
      '<div class="dos-col"><div class="col">' +
      '<section class="tarjeta problema"><div><div class="eyebrow">Qué pasa</div><p>' + esc(r.resumen) + '</p></div><div><div class="eyebrow">Evidencia</div><p>' + esc(r.evidencia) + '</p></div><div><div class="eyebrow">Resultado esperado</div><p>' + esc(r.resultado) + '</p></div></section>' +
      (paso >= 2 ? moduloEquipo(r, eq, paso) : '<section class="tarjeta"><div class="eyebrow">Equipo</div><p class="muted">El equipo se forma cuando el reto tiene sponsor y se abre la convocatoria.</p></section>') +
      '</div><aside class="col">' +
      '<section class="tarjeta acciones"><div class="eyebrow">Tu papel</div>' + acciones + '</section>' +
      (sal ? '<section class="tarjeta salida-mini"><div class="eyebrow">Próxima salida</div><div class="sm-fecha">' + sal.fecha + '</div><p><b>' + esc(sal.destino) + '</b> · ' + sal.dur + ' · plazas ' + sal.plazas + '</p><small class="nota">La visita solo se convoca si hace falta ver el trabajo en campo.</small></section>' : '') +
      '<section class="tarjeta"><div class="eyebrow">Lo que entrega el equipo</div><div class="tres"><div><b>3</b>hallazgos</div><div><b>3</b>prácticas</div><div><b>3</b>propuestas</div></div><p class="muted">Más una ficha de una página. Con eso, la Dirección sponsor decide: probar, archivar con causa o escalar.</p></section>' +
      (idea ? '<section class="tarjeta"><div class="eyebrow">Ya viajó por aquí</div><h4>' + esc(idea.titulo) + '</h4><p class="muted">' + esc(h.terr(idea.de).nombre) + ' → ' + esc(h.terr(idea.a).nombre) + ' · ' + esc(idea.cuando) + '</p></section>' : '') +
      '</aside></div>';
  }

  function moduloEquipo(r, eq, paso) {
    var editable = paso < 4 && !eq.validado, nota = puntuar(eq.ids, r), cand = candidatos(r);
    var banquillo = cand.filter(function (id) { return eq.ids.indexOf(id) < 0; });
    var asientos = eq.ids.map(function (id) {
      var p = h.persona(id);
      return '<' + (editable ? 'button' : 'div') + ' class="asiento' + (asientoSel === id ? ' sel' : '') + '"' + (editable ? ' data-act="asiento" data-id="' + id + '" data-reto="' + r.id + '" aria-pressed="' + (asientoSel === id) + '"' : '') + '>' +
        h.avatar(p) + '<span><b>' + esc(p.nombre) + (id === CT.yo ? ' (tú)' : '') + '</b><small>' + esc(p.rol) + ' · ' + esc(h.terr(p.terr).nombre) + '</small><em>' + esc(porQue(p, eq.ids, r)) + '</em></span></' + (editable ? 'button' : 'div') + '>';
    }).join('');
    var criterios = nota.criterios.map(function (c) {
      return '<li data-tip="' + esc(c.k + ': ' + c.det + ' · pesa un ' + c.peso + ' %') + '" tabindex="0"><span class="cr-n">' + c.k + '<small>peso&nbsp;' + c.peso + '&nbsp;%</small></span>' + h.medidor(c.v) + '<span class="cr-d">' + c.det + '</span></li>';
    }).join('');
    return '<section class="tarjeta equipo-ia" id="equipo"><div class="eq-cab"><div><div class="eyebrow">IA asistiva · propuesta explicable</div><h2>' + (eq.validado ? 'Equipo validado' : 'Equipo recomendado') + '</h2>' +
      '<p class="muted">' + (editable ? 'Sale de las ' + cand.length + ' personas inscritas. Toca a alguien del equipo y después a alguien del banquillo para cambiarlo: el encaje se recalcula.' : 'Propuesto por la IA entre ' + cand.length + ' personas inscritas y validado por RRHH / Formación.') + '</p></div>' +
      '<div class="encaje">' + h.anillo(Math.round(nota.total * 100), Math.round(nota.total * 100) + '', 'grande') + '<small>encaje</small></div></div>' +
      '<div class="eq-cuerpo"><div class="asientos">' + asientos + '</div><ul class="criterios">' + criterios + '</ul></div>' +
      (editable && banquillo.length ? '<div class="banquillo"><b>También inscritas</b>' + banquillo.map(function (id) { var p = h.persona(id); return '<button data-act="banquillo" data-id="' + id + '" data-reto="' + r.id + '">' + h.avatar(p, 'mini') + esc(p.nombre) + (id === CT.yo ? ' (tú)' : '') + '<small>' + esc(h.terr(p.terr).nombre) + '</small></button>'; }).join('') + '</div>' : '') +
      '<div class="reglas">' + nota.reglas.map(function (x) { return '<span class="' + (x[0] ? 'ok' : 'no') + '">' + (x[0] ? '✓' : '!') + ' ' + x[1] + '</span>'; }).join('') + '</div>' +
      '<div class="eq-pie"><small>No se usan la edad ni el desempeño. La IA propone; decide una persona y cada participante puede declinar.</small>' +
      (editable ? '<div class="fila"><button class="btn btn-s" data-act="recalcular" data-reto="' + r.id + '">Recalcular</button><button class="btn btn-p" data-act="validar-equipo" data-reto="' + r.id + '">Validar equipo</button></div>' : '') + '</div></section>';
  }

  A.asiento = function (el) { var id = el.getAttribute('data-id'); asientoSel = asientoSel === id ? null : id; CT.pintar(true); };
  A.banquillo = function (el) {
    var r = h.reto(el.getAttribute('data-reto')), entra = el.getAttribute('data-id');
    if (!asientoSel) { CT.aviso('Primero toca a la persona del equipo que quieres cambiar.'); return; }
    var eq = equipoDe(r), ids = eq.ids.slice(), antes = puntuar(ids, r).total;
    ids[ids.indexOf(asientoSel)] = entra;
    var dif = Math.round((puntuar(ids, r).total - antes) * 100);
    CT.S.equipos[r.id] = { ids: ids, validado: false };
    asientoSel = null;
    CT.aviso('Cambio hecho: el encaje ' + (dif > 0 ? 'sube ' + dif + ' puntos.' : dif < 0 ? 'baja ' + (-dif) + ' puntos.' : 'no cambia.'), dif >= 0 ? 'ok' : '');
    repinta();
  };
  A.recalcular = function (el) { delete CT.S.equipos[el.getAttribute('data-reto')]; asientoSel = null; CT.aviso('Propuesta recalculada con todas las personas inscritas.'); repinta(); };
  A['validar-equipo'] = function (el) {
    var r = h.reto(el.getAttribute('data-reto'));
    CT.S.equipos[r.id] = { ids: equipoDe(r).ids, validado: true };
    asientoSel = null;
    CT.aviso('Equipo validado. Cada persona recibe su invitación y puede aceptar, declinar o derivar.', 'ok');
    repinta();
  };
  A.apuntar = function (el) {
    var id = el.getAttribute('data-id'), r = h.reto(id);
    if (r.mision) { CT.aviso('Ya formas parte del equipo de este reto.'); return; }
    CT.S.apuntado[id] = !CT.S.apuntado[id];
    if (!CT.S.apuntado[id] && CT.S.equipos[id]) delete CT.S.equipos[id];
    if (CT.S.apuntado[id]) CT.aviso('Inscripción enviada. Tu responsable recibe la solicitud de autorización.', 'ok');
    repinta();
  };
  A.proponer = function (el) {
    var r = h.reto(el.getAttribute('data-id')), ya = CT.S.invitaciones[r.id] || [];
    var lista = CT.personas.filter(function (p) { return p.id !== CT.yo; }).map(function (p) {
      return { p: p, n: r.necesita.filter(function (s) { return p.sabe.indexOf(s) >= 0; }) };
    }).sort(function (a, b) { return b.n.length - a.n.length; }).slice(0, 6);
    CT.modal('<div class="eyebrow">Mención privada</div><h2>¿Quién sabe de esto?</h2><p class="muted">La persona recibe una invitación que solo ve ella. Participa únicamente si acepta.</p><ul class="elige">' +
      lista.map(function (x) {
        var hecha = ya.indexOf(x.p.id) >= 0;
        return '<li>' + h.avatar(x.p) + '<span><b>' + esc(x.p.nombre) + '</b><small>' + esc(x.p.rol) + ' · ' + esc(h.terr(x.p.terr).nombre) + '</small>' + (x.n.length ? '<em>Sabe de ' + esc(x.n.join(', ').toLowerCase()) + '</em>' : '') + '</span>' +
          '<button class="btn btn-mini' + (hecha ? ' hecho' : '') + '" data-act="invitar" data-reto="' + r.id + '" data-id="' + x.p.id + '"' + (hecha ? ' disabled' : '') + '>' + (hecha ? '✓ Invitada' : 'Invitar') + '</button></li>';
      }).join('') + '</ul>');
  };
  A.invitar = function (el) {
    var reto = el.getAttribute('data-reto'), id = el.getAttribute('data-id'), S = CT.S;
    S.invitaciones[reto] = S.invitaciones[reto] || [];
    if (S.invitaciones[reto].indexOf(id) < 0) S.invitaciones[reto].push(id);
    CT.cerrar();
    CT.aviso('Invitación privada enviada a ' + h.persona(id).nombre + '.', 'ok');
    repinta();
  };

  /* ---- Publicar un reto ---- */
  A.publicar = function () {
    CT.modal('<div class="eyebrow">Alta guiada</div><h2>Publicar un reto</h2><p class="muted">Un reto no pasa a activo sin sponsor, objetivo y entregable. Lo que falte se queda en borrador.</p>' +
      '<form class="form" id="form-reto"><label>¿Qué pasa?<input id="nr-titulo" required maxlength="110" placeholder="Describe el problema en una frase"></label><div id="nr-dup" class="dup" hidden></div>' +
      '<div class="form-2"><label>Territorio<select id="nr-terr">' + opciones(OPC_TERR(), h.persona(CT.yo).terr, 'Elige') + '</select></label><label>Área<select id="nr-area">' + opciones(OPC_AREA(), h.persona(CT.yo).area, 'Elige') + '</select></label></div>' +
      '<label>Evidencia<input id="nr-evid" maxlength="140" placeholder="Un dato o un caso que lo demuestre"></label>' +
      '<label>Resultado esperado<input id="nr-res" maxlength="140" placeholder="Qué tendría que existir al terminar"></label>' +
      '<label>Conocimiento que necesitas<input id="nr-nec" maxlength="120" placeholder="Separado por comas: guardias, prevención…"></label>' +
      '<label>Dirección sponsor<select id="nr-sp"><option value="">Todavía no tengo sponsor</option>' + ['Dirección de Mantenimiento', 'Dirección de Circulación', 'Dirección de Estaciones', 'RRHH / Formación', 'Servicios centrales'].map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></label>' +
      '<label class="casilla"><input type="checkbox" id="nr-sens"> Incluye fotos, ubicaciones o datos de infraestructura (pasará por clasificación de seguridad)</label>' +
      '<div class="fila fin"><button type="button" class="btn btn-s" data-act="cerrar">Cancelar</button><button type="submit" class="btn btn-p">Publicar</button></div></form>');
  };
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (el.id === 'nr-titulo') {
      var pal = h.plano(el.value).split(/[^a-z0-9ñ]+/).filter(function (w) { return w.length > 4; }), caja = document.getElementById('nr-dup');
      var parecidos = pal.length ? h.retos().filter(function (r) { var txt = h.plano(r.titulo + ' ' + r.necesita.join(' ')); return pal.some(function (w) { return txt.indexOf(w) >= 0; }); }).slice(0, 2) : [];
      caja.hidden = !parecidos.length;
      caja.innerHTML = parecidos.length ? '<b>La IA ha visto retos parecidos.</b> Mira antes si puedes sumarte: ' + parecidos.map(function (r) { return '<a href="#/retos/' + r.id + '">' + esc(r.titulo) + '</a>'; }).join(' · ') : '';
      return;
    }
    var f = el.getAttribute && el.getAttribute('data-f');
    if (!f) return;
    var p = f.split('.');
    if (p[0] === 'retos') { FR[p[1]] = el.value; pintarRetos(); }
    if (p[0] === 'personas') { FP[p[1]] = el.value; pintarPersonas(); }
  });
  document.addEventListener('submit', function (ev) {
    if (ev.target.id !== 'form-reto') return;
    ev.preventDefault();
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var completo = v('nr-sp') && v('nr-res') && v('nr-evid');
    var nec = v('nr-nec').split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4);
    var r = { id: 'n' + Date.now(), titulo: v('nr-titulo'), terr: v('nr-terr') || 'bilbao', area: v('nr-area') || 'Mantenimiento', estado: completo ? 'validacion' : 'borrador', sponsor: v('nr-sp') || 'Pendiente de asignar', dias: 0, xp: 100, visita: 'Por decidir',
      resumen: v('nr-titulo'), evidencia: v('nr-evid') || 'Pendiente de aportar.', resultado: v('nr-res') || 'Pendiente de definir.', necesita: nec.length ? nec : ['Por definir'], inscritos: [] };
    CT.S.retosNuevos.unshift(r);
    CT.guardar(); CT.cerrar();
    CT.ir('#/retos/' + r.id);
    CT.aviso(completo ? 'Reto enviado a validación. RRHH / Formación responde con estado, responsable y fecha.' : 'Guardado como borrador: le falta sponsor, evidencia o resultado esperado.', completo ? 'ok' : '');
  });

  /* =====================================================================
     Personas
     ===================================================================== */
  var FP = { q: '', terr: '', area: '', etapa: '', disp: '' };
  function personasFiltradas() {
    var q = h.plano(FP.q);
    return CT.personas.filter(function (p) {
      if (p.id === CT.yo) return false;
      if (FP.terr && p.terr !== FP.terr) return false;
      if (FP.area && p.area !== FP.area) return false;
      if (FP.etapa && p.etapa !== FP.etapa) return false;
      if (FP.disp && p.disp !== FP.disp) return false;
      return !q || h.plano(p.nombre + ' ' + p.rol + ' ' + p.sabe.join(' ') + ' ' + h.terr(p.terr).nombre).indexOf(q) >= 0;
    });
  }
  function tarjetaPersona(p) {
    var con = CT.S.contactos.indexOf(p.id) >= 0;
    return '<a class="tarjeta persona" href="#/personas/' + p.id + '">' + h.avatar(p, 'grande') + (p.legado ? '<span class="cinta">Legado</span>' : '') +
      '<h3>' + esc(p.nombre) + '</h3><p class="rol">' + esc(p.rol) + '</p><p class="muted">' + esc(h.terr(p.terr).nombre) + ' · ' + esc(p.area) + '</p>' +
      '<div class="etqs">' + p.sabe.map(etq).join('') + '</div>' +
      '<div class="persona-pie"><span class="disp disp-' + h.plano(p.disp).replace(/\s/g, '') + '"><i></i>' + esc(p.disp) + '</span><span class="etapa">' + esc(p.etapa) + '</span>' + (con ? '<span class="contacto">✓ En tu red</span>' : '') + '</div></a>';
  }
  function pintarPersonas() {
    var caja = document.getElementById('lista-personas'), lista = personasFiltradas();
    if (!caja) return;
    caja.innerHTML = lista.length ? lista.map(tarjetaPersona).join('') : '<div class="vacio">' + h.icono(3, 'vacio-cromo') + '<h3>Nadie con ese filtro</h3><p>Quita algún filtro o busca por lo que la persona sabe hacer.</p></div>';
    document.getElementById('cuenta-personas').textContent = lista.length + (lista.length === 1 ? ' persona' : ' personas');
  }
  V.personas = function () {
    var chips = function (clave, lista) { return lista.map(function (x) { return '<button data-act="filtro-persona" data-k="' + clave + '" data-v="' + esc(x[0]) + '" aria-pressed="' + (FP[clave] === x[0]) + '">' + esc(x[1]) + '</button>'; }).join(''); };
    return cab('Directorio', 'Encuentra a quien sabe.', 'Personas, no solo documentos. Cada una decide qué experiencia hace visible y puede aceptar, declinar o derivar una mención.') +
      '<div class="filtros"><input class="campo" type="search" data-f="personas.q" value="' + esc(FP.q) + '" placeholder="Busca por lo que sabe hacer" aria-label="Filtrar personas">' +
      '<select class="campo" data-f="personas.terr" aria-label="Territorio">' + opciones(OPC_TERR(), FP.terr, 'Todos los territorios') + '</select>' +
      '<select class="campo" data-f="personas.area" aria-label="Área">' + opciones(OPC_AREA(), FP.area, 'Todas las áreas') + '</select><span class="cuenta" id="cuenta-personas"></span></div>' +
      '<div class="filtros iconos"><span class="filtro-n">Etapa profesional</span><div class="segmento">' + chips('etapa', CT.etapas.map(function (e) { return [e.id, e.corto]; })) + '</div>' +
      '<span class="filtro-n">Disponibilidad</span><div class="segmento">' + chips('disp', [['Disponible', 'Disponible'], ['Por turnos', 'Por turnos'], ['Limitada', 'Limitada']]) + '</div></div>' +
      '<p class="aviso-fijo">La etapa profesional es un tramo voluntario y sirve para mezclar generaciones. No se muestra la edad ni se usa para excluir a nadie.</p>' +
      '<div class="rejilla c4" id="lista-personas"></div>';
  };
  CT.despues.personas = function (id) {
    pintarPersonas();
    var p = id && h.persona(id);
    if (!p) return;
    var con = CT.S.contactos.indexOf(p.id) >= 0, t = h.terr(p.terr);
    var en = h.retos().filter(function (r) { return r.inscritos.indexOf(p.id) >= 0; }).slice(0, 4);
    CT.modal('<div class="perfil-cab">' + h.avatar(p, 'enorme') + '<div><h2>' + esc(p.nombre) + '</h2><p>' + esc(p.rol) + '</p>' + h.lugar(t) + '</div></div>' +
      '<p class="bio">' + esc(p.bio) + '</p>' +
      '<div class="perfil-datos"><div><small>Área</small><b>' + esc(p.area) + '</b></div><div><small>Etapa</small><b>' + esc(p.etapa) + '</b></div><div><small>Disponibilidad</small><b>' + esc(p.disp) + '</b></div></div>' +
      '<div class="eyebrow">Sabe de</div><div class="etqs">' + p.sabe.map(etq).join('') + '</div>' +
      (p.legado ? '<div class="capsula"><div class="capsula-cab"><span class="play" aria-hidden="true">▶</span><div><div class="eyebrow">Cápsula de legado · ' + p.legado.min + ' min</div><h4>' + esc(p.legado.titulo) + '</h4></div></div><ul>' + p.legado.puntos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><small class="nota">Grabada en una entrevista guiada por una persona recién llegada y validada por su responsable.</small></div>' : '') +
      (en.length ? '<div class="eyebrow">Participa en</div><ul class="lista-simple">' + en.map(function (r) { return '<li><a href="#/retos/' + r.id + '">' + esc(r.titulo) + '</a>' + h.pillEstado(r.estado) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="fila fin"><button class="btn ' + (con ? 'btn-s hecho' : 'btn-p') + '" data-act="conectar" data-id="' + p.id + '">' + (con ? '✓ En tu red' : 'Conectar') + '</button><button class="btn btn-s" data-act="mencionar" data-id="' + p.id + '">Proponer para un reto</button></div>', 'cajon');
  };
  A['filtro-persona'] = function (el) {
    var k = el.getAttribute('data-k'), v = el.getAttribute('data-v');
    FP[k] = FP[k] === v ? '' : v;
    [].forEach.call(el.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(FP[k] === b.getAttribute('data-v'))); });
    pintarPersonas();
  };
  A.conectar = function (el) {
    var id = el.getAttribute('data-id'), c = CT.S.contactos, i = c.indexOf(id);
    if (i >= 0) c.splice(i, 1); else { c.push(id); CT.aviso(h.persona(id).nombre + ' está ahora en tu red. El contacto puntúa si sigue activo a 90 días.', 'ok'); }
    repinta();
  };
  A.mencionar = function (el) {
    var p = h.persona(el.getAttribute('data-id'));
    var abiertos = h.retos().filter(function (r) { var x = h.paso(r.estado); return x >= 2 && x <= 4; });
    CT.modal('<div class="eyebrow">Mención privada</div><h2>¿En qué reto puede ayudar ' + esc(p.nombre) + '?</h2><ul class="elige">' + abiertos.map(function (r) {
      var hecha = (CT.S.invitaciones[r.id] || []).indexOf(p.id) >= 0;
      return '<li><span><b>' + esc(r.titulo) + '</b><small>' + esc(h.terr(r.terr).nombre) + ' · ' + esc(h.estado(r.estado).nombre) + '</small></span><button class="btn btn-mini' + (hecha ? ' hecho' : '') + '" data-act="invitar" data-reto="' + r.id + '" data-id="' + p.id + '"' + (hecha ? ' disabled' : '') + '>' + (hecha ? '✓ Invitada' : 'Invitar') + '</button></li>';
    }).join('') + '</ul>');
  };

  /* =====================================================================
     Misiones
     ===================================================================== */
  V.misiones = function () {
    var M = CT.mision, S = CT.S, total = 12, hechas = Math.min(total, S.hechas), pct = Math.round(100 * hechas / total), fin = hechas >= total;
    var r = h.reto(M.reto), de = h.terr(M.de), a = h.terr(M.a), n = 0;
    var fases = M.fases.map(function (f, fi) {
      var lista = f.tareas.map(function (t) {
        var i = n++, ok = i < hechas, sig = i === hechas, ultima = i === total - 1;
        return '<li class="' + (ok ? 'ok' : sig ? 'sig' : '') + '"><span class="chk">' + (ok ? '✓' : '') + '</span><span>' + esc(t) + '</span>' +
          (sig ? '<button class="btn btn-mini ' + (ultima ? 'btn-validar' : '') + '" data-act="tarea">' + (ultima ? 'Simular validación' : 'Hecho') + '</button>' : '') + '</li>';
      }).join('');
      var estado = hechas >= (fi + 1) * 3 ? 'hecha' : hechas >= fi * 3 ? 'actual' : '';
      return '<div class="fase ' + estado + '"><span class="estacion">' + (estado === 'hecha' ? '✓' : fi + 1) + '</span><h3>' + f.nombre + '</h3><p class="muted">' + f.lema + '</p><ul class="tareas">' + lista + '</ul></div>';
    }).join('');

    return cab('Misión ' + (fin ? 'completada' : 'activa'), esc(de.nombre) + ' <span class="flecha">→</span> ' + esc(a.nombre), esc(r.titulo) + '. ' + esc(r.resultado),
      '<div class="mision-xp"><b>+' + M.xp + ' XP</b><small>' + (fin ? 'validados por la Dirección sponsor' : 'cuando la mejora se compruebe') + '</small></div>') +
      '<section class="tarjeta mision"><div class="linea"><div class="via"><i style="width:' + pct + '%"></i></div><div class="tren" style="left:' + pct + '%">' + h.icono(2, 'tren-cromo') + '<span>' + pct + ' %</span></div></div>' +
      '<div class="fases">' + fases + '</div></section>' +
      '<div class="rejilla c2">' +
      '<section class="tarjeta"><div class="eyebrow">Cuaderno de misión</div><h3>Lo que el equipo trae de vuelta</h3><div class="tres"><div><b>3</b>hallazgos</div><div><b>3</b>prácticas</div><div><b>3</b>propuestas</div></div>' +
      '<div class="eyebrow">Seguimiento</div><ol class="seguimiento"><li class="' + (fin ? 'ok' : '') + '"><b>30 días</b>¿Se sigue usando?</li><li><b>90 días</b>¿Sigue vivo el contacto?</li><li><b>180 días</b>¿Ha llegado a otro territorio?</li></ol></section>' +
      '<section class="tarjeta"><div class="eyebrow">La visita</div><h3>Dos días en ' + esc(a.nombre) + '</h3><ol class="agenda">' + M.agenda.map(function (d) { return '<li><span>' + d.dia + '</span><div><b>' + d.titulo + '</b><p>' + d.texto + '</p></div></li>'; }).join('') + '</ol>' +
      '<small class="nota">Aprender sobre el terreno, no hacer turismo corporativo: sin reto, sponsor y entregable no hay viaje.</small></section></div>' +
      panelSalidas();
  };
  A.tarea = function () {
    var S = CT.S, M = CT.mision;
    S.hechas += 1;
    if (S.hechas < 12) {
      CT.aviso(S.hechas % 3 === 0 ? 'Fase completada. El XP llega cuando la mejora se compruebe.' : 'Anotado en el cuaderno de misión.', 'ok');
      repinta(); return;
    }
    var transito = S.transito, total = M.xp + transito;
    S.transito = 0; S.horas += 16;
    if (S.sellos.indexOf(M.a) < 0) S.sellos.push(M.a);
    if (S.insignias.indexOf('viajero') < 0) S.insignias.push('viajero');
    var sube = CT.validarXP(total);
    repinta();
    CT.confeti();
    CT.modal('<div class="celebra"><div class="sello s2 grande"><small>Transferencia</small><b>' + esc(h.terr(M.a).nombre) + '</b><small>validada</small></div>' +
      '<h2>La idea ha llegado a ' + esc(h.terr(M.de).nombre) + '</h2><p>La Dirección sponsor confirma que el método funciona. Ahora sí cuenta.</p>' +
      '<ul class="premios"><li><b>+' + total + ' XP</b>validados' + (transito ? ' (' + M.xp + ' de la misión y ' + transito + ' que estaban en tránsito)' : '') + '</li><li><b>Viajero</b>insignia desbloqueada</li><li><b>16 h</b>de formación reconocidas</li>' +
      (sube ? '<li class="sube"><b>Nivel ' + sube.n + '</b>' + sube.nombre + '</li>' : '') + '</ul>' +
      '<div class="fila fin"><a class="btn btn-p" href="#/pasaporte" data-act="cerrar" data-nav="si">Ver mi pasaporte</a></div></div>', 'festivo');
  };

  /* =====================================================================
     Atlas
     ===================================================================== */
  var atlasEstado = '';
  V.atlas = function (id) {
    var t = id && h.terr(id), panel;
    if (t) {
      var salen = CT.ideas.filter(function (i) { return i.de === t.id; }), llegan = CT.ideas.filter(function (i) { return i.a === t.id; });
      var retos = h.retos().filter(function (r) { return r.terr === t.id; }), gente = CT.personas.filter(function (p) { return p.terr === t.id && p.id !== CT.yo; });
      var idea = function (i, dir) { return '<li><span class="dir dir-' + dir + '">' + (dir === 'sale' ? 'Enseñó a ' + esc(h.terr(i.a).nombre) : 'Aprendió de ' + esc(h.terr(i.de).nombre)) + '</span><b>' + esc(i.titulo) + '</b><small>' + esc(i.cuando) + '</small></li>'; };
      panel = '<a class="volver" href="#/atlas">← Todos los territorios</a><h2>' + esc(t.nombre) + '</h2><p class="muted">' + esc(t.region) + ' · ' + esc(t.entorno) + '</p>' +
        '<div class="ensena"><div class="eyebrow">Lo que enseña</div><p>' + esc(t.ensena) + '</p></div>' +
        (salen.length + llegan.length ? '<div class="eyebrow">Ideas que han viajado</div><ul class="viajes">' + salen.map(function (i) { return idea(i, 'sale'); }).join('') + llegan.map(function (i) { return idea(i, 'llega'); }).join('') + '</ul>' : '') +
        (retos.length ? '<div class="eyebrow">Retos aquí</div><ul class="lista-simple">' + retos.map(function (r) { return '<li><a href="#/retos/' + r.id + '">' + esc(r.titulo) + '</a>' + h.pillEstado(r.estado) + '</li>'; }).join('') + '</ul>' : '') +
        (gente.length ? '<div class="eyebrow">Quién sabe aquí</div><ul class="gente-terr">' + gente.map(function (p) { return '<li><a href="#/personas/' + p.id + '">' + h.avatar(p, 'mini') + '<span><b>' + esc(p.nombre) + '</b><small>' + esc(p.rol) + '</small></span></a></li>'; }).join('') + '</ul>' : '');
    } else {
      panel = '<h2>Cada territorio tiene algo que enseñar</h2><p class="muted">Toca un punto del mapa o elige un territorio.</p><ul class="terrs">' + CT.territorios.map(function (x) {
        return '<li><a href="#/atlas/' + x.id + '"><b>' + esc(x.nombre) + '</b><small>' + esc(x.ensena) + '</small></a></li>';
      }).join('') + '</ul>';
    }
    var seg = [['', 'Todas las ideas'], ['validada', 'Validadas'], ['prueba', 'En prueba']];
    return cab('Atlas', 'Dónde está el conocimiento.', 'Cada línea es una práctica que salió de un territorio y se está usando en otro. Es un mapa esquemático: orienta sin exponer infraestructura.') +
      '<div class="filtros"><div class="segmento">' + seg.map(function (s) { return '<button data-act="filtro-atlas" data-v="' + s[0] + '" aria-pressed="' + (atlasEstado === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<span class="leyenda"><i class="l-val"></i>Validada<i class="l-pru"></i>En prueba</span></div>' +
      '<div class="atlas"><div class="tarjeta atlas-mapa">' + CT.mapa({ tema: 'claro', sel: t ? t.id : '', estado: atlasEstado }) + '</div><aside class="tarjeta atlas-panel">' + panel + '</aside></div>';
  };
  A['filtro-atlas'] = function (el) { atlasEstado = el.getAttribute('data-v'); CT.pintar(true); };

  /* =====================================================================
     Pasaporte
     ===================================================================== */
  V.pasaporte = function () {
    var S = CT.S, yo = h.persona(CT.yo), niv = h.nivel(S.xp), base = h.terr(yo.terr);
    var fechas = ['MAR 2026', 'JUN 2026', 'SEP 2026', 'NOV 2026', 'ENE 2027'];
    var sellos = CT.territorios.map(function (t) {
      var i = S.sellos.indexOf(t.id);
      if (i < 0) return '<div class="hueco"><span>' + esc(t.nombre) + '</span></div>';
      return '<div class="sello s' + (i % 4) + '"><small>' + (t.id === yo.terr ? 'Base' : 'Visitado') + '</small><b>' + esc(t.nombre) + '</b><small>' + fechas[Math.min(i, fechas.length - 1)] + '</small></div>';
    }).join('');
    var maleta = S.maleta.length + S.maletaBase;
    var insignias = CT.insignias.map(function (b) {
      var ok = S.insignias.indexOf(b.id) >= 0, prog = '';
      if (!ok && b.id === 'maleta') prog = h.medidor(maleta / b.meta) + '<small>' + maleta + ' de ' + b.meta + '</small>';
      if (!ok && b.id === 'viajero') prog = h.medidor(S.hechas / 12) + '<small>Misión al ' + Math.round(100 * S.hechas / 12) + ' %</small>';
      return '<article class="insignia' + (ok ? ' ok' : '') + '">' + h.icono(b.icono, 'ins-cromo') + '<h4>' + b.nombre + '</h4><p>' + b.como + '</p>' + (ok ? '<span class="sello-mini">✓ Desbloqueada</span>' : prog || '<small class="pend">Pendiente</small>') + '</article>';
    }).join('');
    var mrz = 'CT<ESP<' + h.plano(yo.nombre).toUpperCase().replace(/[^A-Z]+/g, '<') + '<<' + h.plano(base.nombre).toUpperCase().replace(/[^A-Z]+/g, '<') + '<<NIVEL' + niv.n + '<<' + S.xp + 'XP<<<<<<<<<<';
    var historial = [
      ['validada', 'Método de noches en cuatro pasos', S.hechas >= 12 ? 'Validado por la Dirección sponsor' : 'En prueba en Bilbao · +' + S.transito + ' XP en tránsito', S.hechas >= 12],
      ['validada', 'Orden de entrada compartido con contratas', 'Sigue aplicado a los 6 meses · +100 XP', true],
      ['validada', 'Ficha de relevo de turno', 'Adoptada en Zaragoza · +80 XP', true],
      ['validada', 'Dos contactos activos a 90 días', 'Almería y León · +40 XP', true]
    ];
    return cab('Pasaporte de conocimiento', 'Sube de nivel generando impacto.', 'Aquí solo cuenta lo que viaja y funciona. Los sellos se ganan cuando una práctica se comprueba, no al hacer clic.') +
      '<section class="libreta"><div class="hoja hoja-id"><div class="hoja-cab"><span>Conecta Territorio</span><span>Pasaporte de conocimiento</span></div>' +
      '<div class="id-cuerpo">' + h.avatar(yo, 'foto') + '<dl><div><dt>Nombre</dt><dd>' + esc(yo.nombre) + '</dd></div><div><dt>Base</dt><dd>' + esc(base.nombre) + '</dd></div><div><dt>Área</dt><dd>' + esc(yo.area) + '</dd></div><div><dt>Etapa</dt><dd>' + esc(yo.etapa) + '</dd></div></dl></div>' +
      '<div class="id-nivel">' + h.anillo(niv.pct, String(niv.n), 'grande') + '<div><b>Nivel ' + niv.n + ' · ' + niv.nombre + '</b><span>' + (niv.sig ? S.xp + ' / ' + niv.sig.min + ' XP validados' : S.xp + ' XP validados') + '</span>' + h.medidor(niv.pct / 100, 'xp') + (S.transito ? '<small>+' + S.transito + ' XP en tránsito, a la espera de comprobación</small>' : '<small>Sin XP pendiente de comprobar</small>') + '</div></div>' +
      '<div class="id-cifras"><div><b>' + S.sellos.length + '</b>territorios</div><div><b>' + (S.contactos.length + S.contactosBase) + '</b>contactos</div><div><b>' + S.horas + ' h</b>formación reconocida</div></div>' +
      '<div class="mrz" aria-hidden="true">' + esc(mrz.slice(0, 44)) + '</div></div>' +
      '<div class="hoja hoja-sellos"><div class="hoja-cab"><span>Sellos</span><span>' + S.sellos.length + ' de ' + CT.territorios.length + '</span></div><div class="sellos">' + sellos + '</div></div></section>' +
      '<section class="bloque"><div class="bloque-cab"><h2>Insignias</h2><span class="muted">' + S.insignias.length + ' de ' + CT.insignias.length + ' · por contribución verificada</span></div><div class="rejilla c4">' + insignias + '</div></section>' +
      '<div class="rejilla c2"><section class="tarjeta"><div class="eyebrow">Historial verificado</div><ul class="historial">' + historial.map(function (x) { return '<li class="' + (x[3] ? 'ok' : 'pend') + '"><span class="chk">' + (x[3] ? '✓' : '…') + '</span><div><b>' + x[1] + '</b><small>' + x[2] + '</small></div></li>'; }).join('') + '</ul></section>' +
      '<section class="tarjeta maleta">' + h.icono(7, 'maleta-cromo') + '<div class="eyebrow">Maleta territorial</div><h3>' + maleta + ' experiencias guardadas</h3><ul class="lista-simple">' + S.maleta.map(function (id) { var i = h.de(CT.ideas, id); return '<li><span><b>' + esc(i.titulo) + '</b><small>' + esc(h.terr(i.de).nombre) + '</small></span></li>'; }).join('') + '</ul><a class="enlace" href="#/atlas">Buscar más en el atlas →</a></section></div>';
  };

  /* =====================================================================
     Liga
     ===================================================================== */
  V.liga = function () {
    var L = CT.liga, extra = CT.S.xp - 350;
    var eq = L.equipos.map(function (e) { return { nombre: e.nombre, xp: e.xp + (e.nombre === L.miEquipo ? extra : 0), validadas: e.validadas + (e.nombre === L.miEquipo && CT.S.hechas >= 12 ? 1 : 0), miembros: e.miembros }; })
      .sort(function (a, b) { return b.xp - a.xp; });
    var max = eq[0].xp, orden = [eq[1], eq[0], eq[2]], puestos = [2, 1, 3];
    return cab('Liga Conecta · ' + L.temporada, 'Colaborar también engancha.', 'Compiten equipos mixtos, no personas. Solo suma el conocimiento que se ha comprobado en otro territorio.',
      '<div class="mision-xp"><b>' + L.quedan + ' días</b><small>para cerrar la temporada</small></div>') +
      '<section class="podio">' + orden.map(function (e, i) {
        return '<div class="peldano p' + puestos[i] + (e.nombre === L.miEquipo ? ' mio' : '') + '">' + (puestos[i] === 1 ? h.icono(5, 'podio-cromo') : '') + '<span class="puesto">' + puestos[i] + 'º</span><b>Equipo ' + e.nombre + '</b><span class="pxp">' + e.xp + ' XP</span><small>' + e.validadas + ' mejoras validadas</small></div>';
      }).join('') + '</section>' +
      '<div class="rejilla c2 asim"><section class="tarjeta"><div class="eyebrow">Clasificación</div><ol class="tabla-liga">' + eq.map(function (e, i) {
        return '<li class="' + (e.nombre === L.miEquipo ? 'mio' : '') + '" data-tip="Equipo ' + e.nombre + ': ' + e.xp + ' XP · ' + e.validadas + ' mejoras validadas · ' + e.miembros + ' personas" tabindex="0"><span class="pos">' + (i + 1) + '</span><span class="nom">Equipo ' + e.nombre + (e.nombre === L.miEquipo ? '<em>tu equipo</em>' : '') + '</span>' + h.medidor(e.xp / max) + '<span class="val">' + e.xp + ' XP</span></li>';
      }).join('') + '</ol></section>' +
      '<section class="tarjeta puntua"><div class="eyebrow">Cómo se puntúa</div><ul class="si">' + L.puntua.map(function (x) { return '<li><span>' + x[0] + '</span><b>+' + x[1] + '</b></li>'; }).join('') + '</ul>' +
      '<div class="eyebrow">Lo que no puntúa</div><ul class="no">' + L.noPuntua.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></section></div>';
  };


})();
