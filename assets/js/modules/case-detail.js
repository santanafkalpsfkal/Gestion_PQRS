/**
 * Detalle de Caso — carga del expediente, pestañas, modales y acciones de gestión.
 */
const CaseDetailModule = (function ($) {
  'use strict';

  // --- Estado del módulo ---
  let currentCase = null;
  let selectedOperator = null;
  let commentsFilter = 'todos';
  let historyFilter = 'todos';
  let observationSubmitting = false;
  let responseSubmitting = false;
  let closeCaseAttachments = [];
  let pendingAttachmentFiles = [];

  // --- Constantes: adjuntos permitidos y bloqueados ---
  const ATTACHMENT_TYPE_LABELS = {
    soporte: 'Soporte',
    cierre: 'Cierre',
    prueba: 'Prueba',
    respuesta: 'Respuesta',
    otros: 'Otros'
  };

  const ALLOWED_ATTACHMENT_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'png', 'jpg', 'jpeg', 'webp'];

  const BLOCKED_ATTACHMENT_EXTENSIONS = [
    'exe', 'bat', 'cmd', 'com', 'msi', 'dll', 'scr', 'app', 'dmg', 'deb', 'rpm',
    'js', 'mjs', 'cjs', 'vbs', 'vbe', 'ps1', 'psm1', 'sh', 'bash', 'py', 'pyc', 'php', 'rb', 'pl', 'html', 'htm', 'svg',
    'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'iso', 'cab', 'arj'
  ];

  // --- Constantes: tipos de evento del historial y filtros ---
  const HISTORY_TYPE_META = {
    creacion: { label: 'Creación', icon: 'bi-file-earmark-plus' },
    asignacion: { label: 'Asignación', icon: 'bi-person-check' },
    estado: { label: 'Estado', icon: 'bi-arrow-repeat' },
    reasignacion: { label: 'Reasignación', icon: 'bi-arrow-left-right' },
    comentario: { label: 'Comentario', icon: 'bi-chat-left-text' },
    prioridad: { label: 'Prioridad', icon: 'bi-flag' },
    modif_cierre: { label: 'Modif. Cierre', icon: 'bi-pencil-square' },
    respuesta: { label: 'Respuesta', icon: 'bi-reply' },
    observacion: { label: 'Observación', icon: 'bi-journal-text' },
    adjunto: { label: 'Adjunto', icon: 'bi-paperclip' },
    adjunto_cargado: { label: 'Adjunto cargado', icon: 'bi-cloud-upload' }
  };

  const HISTORY_FILTER_OPTIONS = [
    { key: 'todos', label: 'Todos' },
    { key: 'creacion', label: 'Creación' },
    { key: 'asignacion', label: 'Asignación' },
    { key: 'estado', label: 'Estado' },
    { key: 'reasignacion', label: 'Reasignación' },
    { key: 'comentario', label: 'Comentario' },
    { key: 'prioridad', label: 'Prioridad' },
    { key: 'modif_cierre', label: 'Modif. Cierre' },
    { key: 'respuesta', label: 'Respuesta' },
    { key: 'observacion', label: 'Observación' },
    { key: 'adjunto', label: 'Adjunto' }
  ];

  const HISTORY_SUMMARY_ORDER = [
    'creacion', 'asignacion', 'estado', 'reasignacion', 'comentario',
    'prioridad', 'modif_cierre', 'respuesta', 'observacion', 'adjunto', 'adjunto_cargado'
  ];

  // --- Constantes: cierre de caso (catálogos de respaldo y auditoría) ---
  const CLOSE_CASE_AUDIT_IP = '179.51.118.141';

  const CLOSE_CASE_FALLBACK_CAUSES = [
    { nombre: 'Falla en pasarela de pago PSE', categoria: 'Pago PSE' },
    { nombre: 'Error en referencia de pago PSE', categoria: 'Pago PSE' },
    { nombre: 'Timeout en transacción PSE', categoria: 'Pago PSE' }
  ];

  const CLOSE_CASE_FALLBACK_SOLUTIONS = [
    { nombre: 'Acreditación manual del pago PSE', categoria: 'Pago PSE' },
    { nombre: 'Devolución del pago PSE duplicado', categoria: 'Pago PSE' },
    { nombre: 'Emisión de comprobante de pago PSE', categoria: 'Pago PSE' }
  ];

  const OBSERVATION_SUBMIT_DELAY_MS = 1000;
  const RESPONSE_SEND_DELAY_MS = 1500;

  // --- Constantes: badges y selectores de estado y prioridad ---
  const ESTADO_BADGE_MAP = {
    cerrado: { className: 'case-badge--pendiente', label: 'Cerrado' },
    radicado: { className: 'case-badge--pendiente', label: 'Radicado' },
    asignado: { className: 'case-badge--pendiente', label: 'Asignado' },
    en_gestion: { className: 'case-badge--pendiente', label: 'En Gestión' },
    pendiente_info: { className: 'case-badge--pendiente', label: 'Pendiente de Información' },
    respondido: { className: 'case-badge--pendiente', label: 'Respondido' },
    reabierto: { className: 'case-badge--queja', label: 'Reabierto' },
    anulado: { className: 'case-badge--anulado', label: 'Anulado' }
  };

  const ESTADO_SELECT_MAP = {
    pendiente_info: 'pendiente_info',
    radicado: 'radicado',
    asignado: 'asignado',
    en_gestion: 'en_gestion',
    en_progreso: 'en_gestion',
    respondido: 'respondido',
    reabierto: 'reabierto',
    cerrado: 'en_gestion'
  };

  const ESTADO_SELECT_LABELS = {
    pendiente_info: 'Pendiente de Información',
    radicado: 'Radicado',
    asignado: 'Asignado',
    en_gestion: 'En Gestión',
    respondido: 'Respondido',
    reabierto: 'Reabierto'
  };

  const ESTADO_CUSTOM_BADGE_CLASS = {
    pendiente_info: 'estado-badge--pendiente-info',
    radicado: 'estado-badge--radicado',
    asignado: 'estado-badge--asignado',
    en_gestion: 'estado-badge--en-gestion',
    respondido: 'estado-badge--respondido',
    reabierto: 'estado-badge--reabierto'
  };

  const PRIORIDAD_LABELS = {
    critica: 'Crítica',
    alta: 'Alta',
    normal: 'Normal',
    media: 'Normal',
    baja: 'Normal'
  };

  const PRIORIDAD_SLA_MAP = {
    normal: '24h',
    alta: '8h',
    critica: '4h'
  };

  const TIPO_BADGE_CLASS = {
    felicitacion: 'case-badge--pendiente',
    sugerencia: 'case-badge--pendiente',
    reclamo: 'case-badge--queja',
    queja: 'case-badge--queja',
    peticion: 'case-badge--pendiente'
  };

  // --- Utilidades de texto y normalización ---
  function normalizeSlug(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/_/g, '-')
      .replace(/\s+/g, '-');
  }

  // --- Carga de datos: JSON remoto o seed embebido ---
  function getEmbeddedInboxCases() {
    if (typeof window !== 'undefined' && window.FPQRS_INBOX_CASES && window.FPQRS_INBOX_CASES.length) {
      return window.FPQRS_INBOX_CASES.slice();
    }
    return [];
  }

  function getEmbeddedDetailRecords() {
    if (typeof window !== 'undefined' && window.FPQRS_CASE_DETAIL_RECORDS && window.FPQRS_CASE_DETAIL_RECORDS.length) {
      return window.FPQRS_CASE_DETAIL_RECORDS.slice();
    }
    return [];
  }

  function fetchInboxCases() {
    return StorageService.fetchJson('inbox-cases.json')
      .then(function (cases) {
        if (cases && cases.length) {
          return cases;
        }
        throw new Error('inbox-cases.json vacío');
      })
      .catch(function () {
        const fallback = getEmbeddedInboxCases();
        if (fallback.length) {
          return fallback;
        }
        throw new Error('No hay casos de bandeja disponibles');
      });
  }

  function fetchDetailRecords() {
    return StorageService.fetchJson('case-detail-records.json')
      .then(function (records) {
        if (records && records.length) {
          return records;
        }
        throw new Error('case-detail-records.json vacío');
      })
      .catch(function () {
        const fallback = getEmbeddedDetailRecords();
        if (fallback.length) {
          return fallback;
        }
        return [];
      });
  }

  // --- Construcción del expediente a partir de la fila de bandeja ---
  function buildDefaultDetail(inboxRow) {
    return buildEnrichedDetail(inboxRow);
  }

  // --- Datos de apoyo: áreas por servicio y operadores disponibles ---
  const SERVICIO_AREA_MAP = {
    'Crédito': 'Cartera y Crédito',
    'Pagos y Transferencias': 'Operaciones Financieras',
    'Atención al Asociado': 'Atención al Asociado',
    'Canales Digitales': 'Canales Digitales',
    'Ahorro y Captación': 'Ahorro y Captación'
  };

  const DEFAULT_OPERATORS_LIST = [
    { id: 'op-cm', nombre: 'Carlos Andrés Moreno', iniciales: 'CM', cargo: 'Analista de Crédito', area: 'Cartera y Crédito' },
    { id: 'op-dr', nombre: 'Diana Carolina Ríos', iniciales: 'DR', cargo: 'Especialista FPQRS', area: 'Cartera y Crédito' },
    { id: 'op-vo', nombre: 'Valentina Ospina Ríos', iniciales: 'VO', cargo: 'Coordinadora de Operaciones', area: 'Atención al Asociado' },
    { id: 'op-jc', nombre: 'Jorge Iván Castillo', iniciales: 'JC', cargo: 'Analista de Atención', area: 'Atención al Asociado' },
    { id: 'op-rm', nombre: 'Rodrigo Esteban Muñoz', iniciales: 'RM', cargo: 'Analista de Pagos Electrónicos', area: 'Operaciones Financieras' },
    { id: 'op-iz', nombre: 'Iván Darío Zapata', iniciales: 'IZ', cargo: 'Especialista Canales Digitales', area: 'Canales Digitales' },
    { id: 'op-hp', nombre: 'Hernando José Pedraza', iniciales: 'HP', cargo: 'Asesor de Oficina', area: 'Atención al Asociado' }
  ];

  // --- Presets demo: enriquecen casos sin expediente completo en JSON ---
  const CASE_DETAIL_PRESETS = {
    'case-op-001': {
      canal: 'Presencial',
      descripcion: 'El asociado felicita al equipo de la oficina Chapinero por la excelente atención recibida durante el trámite de certificación bancaria.',
      tipoCausa: 'Reconocimiento al servicio presencial',
      slaAplicado: 'Cerrado',
      numeroIdentificacion: '52987410',
      correo: 'sandra.aguirre@correo.com.co',
      celular: '3104567890'
    },
    'case-op-003': {
      canal: 'App Móvil',
      descripcion: 'Sugerencia para incorporar recordatorios de pago y visualización de metas de ahorro en la aplicación móvil SCKsystems.',
      tipoCausa: 'Mejora de experiencia digital',
      slaAplicado: '48h',
      numeroIdentificacion: '80123456',
      correo: 'andres.rojas@empresa.com.co',
      celular: '3187654321'
    },
    'case-op-012': {
      canal: 'Portal Web',
      descripcion: 'El asociado reporta que el descuento de nómina por crédito de consumo no fue reconocido en la cuota de mayo 2026.',
      tipoCausa: 'Error en aplicación de descuento de nómina',
      slaAplicado: '24h',
      numeroIdentificacion: '79345612',
      correo: 'h.quintero@correo.com.co',
      celular: '3201112233',
      cargo: 'Analista de Crédito',
      adjuntos: [
        { id: 'adj-012-1', nombre: 'desprendible_nomina_mayo.pdf', fecha: '05/05/2026 10:20', tamano: '540 KB', subidoPor: 'Asociado', tipo: 'soporte' }
      ]
    },
    'case-op-014': {
      canal: 'Portal Web',
      descripcion: 'Solicitud de certificado de crédito vigente con saldo y condiciones actualizadas para trámite de visa de trabajo.',
      tipoCausa: 'Emisión de certificación crediticia',
      slaAplicado: '48h',
      numeroIdentificacion: '42178965',
      correo: 'ma.cardenas@correo.com.co',
      celular: '3159988776',
      cargo: 'Analista de Crédito'
    },
    'case-op-020': {
      canal: 'Portal Web',
      descripcion: 'Transferencia nacional por $18.500.000 rechazada sin notificación previa al asociado jurídico. Referencia TRF-20260502-3310.',
      tipoCausa: 'Rechazo de transferencia interbancaria',
      slaAplicado: '4h',
      numeroIdentificacion: '900456789',
      correo: 'tesoreria@construccionesandinas.com.co',
      celular: '6017654321',
      cargo: 'Analista de Transferencias',
      respuestas: [
        {
          id: 'resp-020-1',
          asunto: 'Respuesta enviada',
          texto: 'Se confirmó la acreditación de la transferencia TRF-20260502-3310 en la cuenta destino.',
          fecha: '03/05/2026 11:40',
          autor: 'Jorge Iván Castillo',
          para: 'tesoreria@construccionesandinas.com.co'
        }
      ]
    },
    'case-op-023': {
      canal: 'Presencial',
      descripcion: 'Queja por tiempo de espera superior a 45 minutos en la oficina Suba para radicación de reclamación presencial.',
      tipoCausa: 'Demora en atención presencial',
      slaAplicado: 'Cerrado',
      numeroIdentificacion: '52341890',
      correo: 'claudia.herrera@correo.com.co',
      celular: '3125544332',
      cargo: 'Asesor de Oficina'
    }
  };

  // --- Helpers: inferir canal, responsable y colecciones del expediente ---
  function getServicioArea(servicio) {
    return SERVICIO_AREA_MAP[servicio] || servicio || 'Sin área';
  }

  function inferCanalRegistro(inboxRow, overrideCanal) {
    if (overrideCanal) {
      return overrideCanal;
    }
    if (inboxRow.servicio === 'Canales Digitales') {
      return 'App Móvil';
    }
    if ((inboxRow.categoria || '').indexOf('Presencial') !== -1) {
      return 'Presencial';
    }
    return 'Portal Web';
  }

  function buildResponsableActual(inboxRow, override) {
    const area = getServicioArea(inboxRow.servicio);
    const cargo = (override && override.cargo) || 'Operador FPQRS';
    return {
      nombre: inboxRow.responsable || 'Sin asignar',
      iniciales: buildInitials(inboxRow.responsable),
      cargo: cargo,
      area: area
    };
  }

  function buildDefaultComentarios(inboxRow) {
    return [
      {
        id: 'com-auto-1',
        autor: inboxRow.responsable || 'Operador FPQRS',
        iniciales: buildInitials(inboxRow.responsable),
        fecha: inboxRow.fecha + ' 10:30',
        ip: '190.24.135.78',
        visibilidad: 'interno',
        texto: 'Caso en seguimiento operativo. ' + inboxRow.subcategoria + '.'
      }
    ];
  }

  function buildStandardHistorial(inboxRow) {
    const responsable = inboxRow.responsable || 'Operador FPQRS';
    const events = [
      {
        id: 'hist-auto-001',
        tipo: 'creacion',
        accion: 'Caso radicado',
        fecha: inboxRow.fecha + ' 09:00',
        usuario: inboxRow.asociado,
        rol: 'Asociado',
        iniciales: buildInitials(inboxRow.asociado),
        detalle: 'Registro inicial del caso ' + inboxRow.tipo.toLowerCase() + ' — ' + inboxRow.subcategoria + '.'
      },
      {
        id: 'hist-auto-002',
        tipo: 'asignacion',
        accion: 'Asignación automática',
        fecha: inboxRow.fecha + ' 09:10',
        usuario: 'Sistema',
        rol: 'Sistema',
        iniciales: 'SI',
        detalle: 'El caso fue asignado al operador responsable del área.',
        flujoReasignacion: {
          desde: 'Sin asignar',
          hacia: responsable,
          motivo: 'Regla automática — ' + getServicioArea(inboxRow.servicio)
        }
      }
    ];

    if (inboxRow.estado && inboxRow.estado !== 'Radicado') {
      events.unshift({
        id: 'hist-auto-003',
        tipo: 'estado',
        accion: 'Estado actual',
        fecha: inboxRow.fecha + ' 14:00',
        usuario: responsable,
        rol: 'Operador',
        iniciales: buildInitials(responsable),
        detalle: 'Estado vigente del caso en bandeja operativa.',
        transicionEstado: { anterior: 'Radicado', nuevo: inboxRow.estado }
      });
    }

    if (inboxRow.sla === 'Vencido') {
      events.unshift({
        id: 'hist-auto-004',
        tipo: 'estado',
        accion: 'SLA vencido',
        fecha: inboxRow.vencimiento + ' 23:59',
        usuario: 'Sistema',
        rol: 'Sistema',
        iniciales: 'SI',
        detalle: 'El plazo de atención del caso expiró sin cierre.',
        transicionEstado: { anterior: inboxRow.estado, nuevo: 'SLA Vencido' }
      });
    }

    return events;
  }

  function buildAreasReasignacion(area) {
    return [
      {
        id: 'area-principal',
        nombre: area,
        operadores: DEFAULT_OPERATORS_LIST
          .filter(function (operator) { return operator.area === area; })
          .map(function (operator) { return operator.nombre; })
      }
    ];
  }

  // --- Armar expediente completo con datos demo y colecciones por defecto ---
  function buildEnrichedDetail(inboxRow) {
    const override = CASE_DETAIL_PRESETS[inboxRow.id] || {};
    const area = getServicioArea(inboxRow.servicio);
    const comentarios = override.comentarios || buildDefaultComentarios(inboxRow);
    const adjuntos = override.adjuntos || [];
    const historial = override.historial || buildStandardHistorial(inboxRow);
    const respuestas = override.respuestas || [];

    return {
      fechaRadicacion: inboxRow.fecha + ' 09:15',
      canal: inferCanalRegistro(inboxRow, override.canal),
      tipoIdentificacion: 'CC',
      numeroIdentificacion: override.numeroIdentificacion || '—',
      correo: override.correo || '—',
      celular: override.celular || '—',
      direccion: override.direccion || '—',
      responsableArea: area,
      responsableCompleto: (inboxRow.responsable || 'Sin asignar') + ' / ' + area,
      responsableActual: buildResponsableActual(inboxRow, override),
      operadoresLista: DEFAULT_OPERATORS_LIST.slice(),
      descripcion: override.descripcion || (inboxRow.subcategoria + '. ' + inboxRow.categoria + ' — ' + inboxRow.servicio + '.'),
      slaAplicado: override.slaAplicado || (inboxRow.sla === 'Cerrado' ? 'Cerrado' : '24h'),
      fechaLimiteSla: inboxRow.vencimiento ? inboxRow.vencimiento + ' 18:00' : '—',
      tipoCausa: override.tipoCausa || inboxRow.subcategoria || '—',
      slaExpiradoEl: inboxRow.sla === 'Vencido' ? (inboxRow.vencimiento + ' 18:00') : '—',
      comentarios: comentarios,
      adjuntos: adjuntos,
      historial: historial,
      respuestas: respuestas,
      comentariosCount: comentarios.length,
      adjuntosCount: adjuntos.length,
      historialCount: historial.length,
      respuestasCount: respuestas.length,
      areasReasignacion: buildAreasReasignacion(area)
    };
  }

  // --- Resolución del caso: parámetros ?id=, ?radicado= o primer registro ---
  function resolveInboxCase(inboxCases) {
    const caseId = App.getUrlParam('id');
    const radicadoParam = App.getUrlParam('radicado');

    if (caseId) {
      return inboxCases.find(function (item) {
        return item.id === caseId;
      }) || null;
    }

    if (radicadoParam) {
      const normalized = String(radicadoParam).trim().toUpperCase();
      return inboxCases.find(function (item) {
        return String(item.radicado || '').toUpperCase() === normalized;
      }) || null;
    }

    return inboxCases[0] || null;
  }

  // --- Combinar registro guardado o generar expediente enriquecido ---
  function resolveDetailRecord(inboxRow, detailRecords) {
    const storedRecord = detailRecords.find(function (item) {
      return item.id === inboxRow.id;
    });

    if (storedRecord) {
      return storedRecord;
    }

    return buildEnrichedDetail(inboxRow);
  }

  function buildInitials(nombre) {
    const parts = String(nombre || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (!parts.length) {
      return '—';
    }

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  // --- Modal de reasignación: lista de operadores y confirmación ---
  function getOperatorsList(caseItem) {
    const list = (caseItem.operadoresLista || []).slice();
    const currentName = (caseItem.responsableActual && caseItem.responsableActual.nombre) || caseItem.responsable || '';

    return list.filter(function (operator) {
      return operator.nombre !== currentName;
    });
  }

  function formatOperatorRole(operator) {
    return operator.cargo + ' · ' + operator.area;
  }

  function formatCurrentRole(responsable) {
    if (!responsable) {
      return '—';
    }
    return responsable.cargo + ' · ' + responsable.area;
  }

  function renderOperatorsList(filterText) {
    const query = String(filterText || '').trim().toLowerCase();
    const $list = $('#reassign-operators-list');
    const filtered = modalOperators.filter(function (operator) {
      if (!query) {
        return true;
      }
      const haystack = [
        operator.nombre,
        operator.cargo,
        operator.area,
        formatOperatorRole(operator)
      ].join(' ').toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    $list.empty();

    filtered.forEach(function (operator) {
      const isSelected = selectedOperator && selectedOperator.id === operator.id;
      const $item = $('<button/>', {
        type: 'button',
        class: 'reassign-operator-item' + (isSelected ? ' selected' : ''),
        'data-id': operator.id,
        role: 'option',
        'aria-selected': isSelected ? 'true' : 'false'
      });

      $item.append(
        $('<span/>', { class: 'reassign-operator-item__avatar', text: operator.iniciales || buildInitials(operator.nombre) }),
        $('<span/>', { class: 'reassign-operator-item__info' }).append(
          $('<span/>', { class: 'reassign-operator-item__name', text: operator.nombre }),
          $('<span/>', { class: 'reassign-operator-item__role', text: formatOperatorRole(operator) })
        )
      );

      $list.append($item);
    });
  }

  function updateConfirmButtonState() {
    $('#reassign-modal-confirm').prop('disabled', !selectedOperator);
  }

  function resetReassignModal() {
    selectedOperator = null;
    $('#reassign-search').val('');
    $('#reassign-comment').val('');
    updateConfirmButtonState();
    renderOperatorsList('');
  }

  function populateReassignModal(caseItem) {
    const responsable = caseItem.responsableActual || {
      nombre: caseItem.responsable || 'Sin asignar',
      iniciales: buildInitials(caseItem.responsable),
      cargo: 'Operador FPQRS',
      area: caseItem.responsableArea || 'Sin área'
    };

    $('#reassign-modal-radicado').text(caseItem.radicado);
    $('#reassign-current-avatar').text(responsable.iniciales || buildInitials(responsable.nombre));
    $('#reassign-current-name').text(responsable.nombre);
    $('#reassign-current-role').text(formatCurrentRole(responsable));

    modalOperators = getOperatorsList(caseItem);
    renderOperatorsList('');
    updateConfirmButtonState();
  }

  function openReassignModal() {
    if (!currentCase) {
      return;
    }
    resetReassignModal();
    populateReassignModal(currentCase);
    $('#reassign-modal-overlay').removeClass('hidden');
    document.body.style.overflow = 'hidden';
    $('#reassign-search').trigger('focus');
  }

  function closeReassignModal() {
    $('#reassign-modal-overlay').addClass('hidden');
    document.body.style.overflow = '';
    resetReassignModal();
  }

  function confirmReassignment() {
    if (!currentCase || !selectedOperator) {
      return;
    }

    currentCase.responsable = selectedOperator.nombre;
    currentCase.responsableActual = {
      nombre: selectedOperator.nombre,
      iniciales: selectedOperator.iniciales || buildInitials(selectedOperator.nombre),
      cargo: selectedOperator.cargo,
      area: selectedOperator.area
    };

    $('#info-caso-responsable').text(selectedOperator.nombre);
    $('#estado-actual-responsable').text(selectedOperator.nombre);
    $('#sidebar-reassign-responsable').text(selectedOperator.nombre);

    closeReassignModal();
    App.showToast('Caso reasignado a ' + selectedOperator.nombre + '.', 'success');
  }

  // --- Eventos del modal de reasignación ---
  function bindReassignModal() {
    $(document).on('click', '[data-open-reassign]', function (event) {
      event.preventDefault();
      openReassignModal();
    });

    $('#reassign-modal-close, #reassign-modal-cancel').on('click', function () {
      closeReassignModal();
    });

    $('#reassign-search').on('input', function () {
      renderOperatorsList($(this).val());
    });

    $('#reassign-operators-list').on('click', '.reassign-operator-item', function () {
      const operatorId = $(this).data('id');
      selectedOperator = modalOperators.find(function (item) {
        return item.id === operatorId;
      }) || null;

      $('#reassign-operators-list .reassign-operator-item')
        .removeClass('selected')
        .attr('aria-selected', 'false');

      if (selectedOperator) {
        $(this).addClass('selected').attr('aria-selected', 'true');
      }

      updateConfirmButtonState();
    });

    $('#reassign-modal-confirm').on('click', function () {
      confirmReassignment();
    });

    $(document).on('keydown', function (event) {
      if (event.key === 'Escape' && !$('#reassign-modal-overlay').hasClass('hidden')) {
        closeReassignModal();
      }
    });
  }

  // --- Pestaña Comentarios: filtros, feed y formulario nuevo ---
  function getTabCount(caseItem, key, items) {
    const countKey = key + 'Count';
    if (typeof caseItem[countKey] === 'number') {
      return caseItem[countKey];
    }
    return items ? items.length : 0;
  }

  function getCommentVisibility(item) {
    const value = String(item.visibilidad || 'interno').toLowerCase();
    return value === 'visible' ? 'visible' : 'interno';
  }

  function filterComments(comentarios, filter) {
    if (!comentarios || !comentarios.length) {
      return [];
    }

    if (filter === 'interno') {
      return comentarios.filter(function (item) {
        return getCommentVisibility(item) === 'interno';
      });
    }

    if (filter === 'visible') {
      return comentarios.filter(function (item) {
        return getCommentVisibility(item) === 'visible';
      });
    }

    return comentarios;
  }

  function buildCommentCard(item) {
    const visibility = getCommentVisibility(item);
    const isVisible = visibility === 'visible';
    const iniciales = item.iniciales || buildInitials(item.autor);
    const ip = item.ip ? ' · IP: ' + item.ip : '';
    const badgeClass = isVisible ? 'comment-visibility-badge--visible' : 'comment-visibility-badge--interno';
    const badgeIcon = isVisible ? 'bi-eye' : 'bi-lock-fill';
    const badgeText = isVisible ? 'Visible al asociado' : 'Interno';
    const cardClass = isVisible ? 'comment-card--visible' : 'comment-card--interno';

    const $card = $('<article/>', {
      class: 'comment-card ' + cardClass,
      role: 'listitem',
      'data-comment-id': item.id || ''
    });

    const $header = $('<header/>', { class: 'comment-card__header' }).append(
      $('<div/>', { class: 'comment-card__author-block' }).append(
        $('<div/>', { class: 'comment-card__avatar', text: iniciales, 'aria-hidden': 'true' }),
        $('<div/>', { class: 'comment-card__meta' }).append(
          $('<div/>', { class: 'comment-card__title-row' }).append(
            $('<span/>', { class: 'comment-card__author', text: item.autor || '—' }),
            $('<span/>', { class: 'comment-visibility-badge ' + badgeClass }).append(
              $('<i/>', { class: 'bi ' + badgeIcon + ' comment-visibility-badge__icon', 'aria-hidden': 'true' }),
              $('<span/>', { text: badgeText })
            )
          ),
          $('<div/>', { class: 'comment-card__submeta' }).append(
            $('<i/>', { class: 'bi bi-clock comment-card__submeta-icon', 'aria-hidden': 'true' }),
            $('<span/>', { text: (item.fecha || '—') + ip })
          )
        )
      ),
      $('<button/>', {
        type: 'button',
        class: 'comment-card__toggle',
        'aria-expanded': 'true',
        'aria-label': 'Colapsar comentario'
      }).append(
        $('<i/>', { class: 'bi bi-chevron-up comment-card__toggle-icon', 'aria-hidden': 'true' })
      )
    );

    const $body = $('<div/>', { class: 'comment-card__body' }).append(
      $('<div/>', { class: 'comment-card__message' }).append(
        $('<p/>', { text: item.texto || '—' })
      )
    );

    return $card.append($header, $body);
  }

  function renderCommentsFeed(comentarios) {
    const filtered = filterComments(comentarios, commentsFilter);
    const $feed = $('#case-comentarios-feed');
    const totalCount = comentarios ? comentarios.length : 0;

    $('#comments-header-count').text(totalCount);
    $feed.empty();

    if (!filtered.length) {
      $('#case-comentarios-empty')
        .removeClass('hidden')
        .text(
          totalCount
            ? 'No hay comentarios para este filtro.'
            : 'No hay comentarios registrados.'
        );
      return;
    }

    $('#case-comentarios-empty').addClass('hidden');

    filtered.forEach(function (item) {
      $feed.append(buildCommentCard(item));
    });
  }

  const COMMENT_TYPE_HINTS = {
    interno: 'Solo visible para operadores internos del sistema.',
    visible: 'El asociado podrá consultar este comentario en el seguimiento de su caso.'
  };

  function formatCommentDate(date) {
    const d = date || new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return day + '/' + month + '/' + year + ' ' + hours + ':' + minutes;
  }

  function getCurrentOperatorName() {
    const user = typeof AuthService !== 'undefined' ? AuthService.getCurrentUser() : null;
    return user && user.name ? user.name : 'Operador FPQRS';
  }

  function updateNewCommentTypeHint() {
    const selected = $('input[name="new-comment-type"]:checked').val() || 'interno';
    $('#new-comment-type-hint').text(COMMENT_TYPE_HINTS[selected] || COMMENT_TYPE_HINTS.interno);
  }

  function updateNewCommentCharCount() {
    const length = $('#new-comment-text').val().length;
    const label = length === 1 ? 'carácter' : 'caracteres';
    $('#new-comment-char-count').text(length + ' ' + label);
  }

  function updateSaveCommentButtonState() {
    const hasText = $('#new-comment-text').val().trim().length > 0;
    const $btn = $('#btn-save-comment');

    $btn.prop('disabled', !hasText);
    $btn.toggleClass('is-ready', hasText);
  }

  function resetNewCommentForm() {
    $('#new-comment-form')[0].reset();
    $('input[name="new-comment-type"][value="interno"]').prop('checked', true);
    updateNewCommentTypeHint();
    updateNewCommentCharCount();
    updateSaveCommentButtonState();
  }

  function openNewCommentCard() {
    const $card = $('#new-comment-card');
    $card.addClass('is-open').attr('aria-hidden', 'false');
    window.setTimeout(function () {
      $('#new-comment-text').trigger('focus');
    }, 320);
  }

  function closeNewCommentCard() {
    const $card = $('#new-comment-card');
    $card.removeClass('is-open').attr('aria-hidden', 'true');
    resetNewCommentForm();
  }

  function saveNewComment() {
    const text = $('#new-comment-text').val().trim();
    if (!text || !currentCase) {
      return;
    }

    const visibility = $('input[name="new-comment-type"]:checked').val() || 'interno';
    const author = getCurrentOperatorName();
    const nextIndex = (currentCase.comentarios || []).length + 1;

    const newComment = {
      id: 'com-new-' + Date.now(),
      autor: author,
      iniciales: buildInitials(author),
      fecha: formatCommentDate(new Date()),
      ip: '190.24.135.78',
      visibilidad: visibility,
      texto: text
    };

    if (!currentCase.comentarios) {
      currentCase.comentarios = [];
    }

    currentCase.comentarios.unshift(newComment);
    currentCase.comentariosCount = currentCase.comentarios.length;

    $('#tab-count-comentarios').text(currentCase.comentariosCount);
    closeNewCommentCard();
    renderCommentsFeed(currentCase.comentarios);
    App.showToast('Comentario guardado correctamente.', 'success');
  }

  // --- Pestaña Adjuntos: validación, listado y carga de archivos ---
  function getFileExtension(filename) {
    if (!filename || filename.indexOf('.') === -1) {
      return '';
    }
    return filename.split('.').pop().toLowerCase();
  }

  function getAttachmentIconMeta(filename) {
    const ext = getFileExtension(filename);

    if (ext === 'pdf') {
      return { className: 'attachment-file-icon--pdf', label: 'PDF' };
    }

    if (ext === 'xls' || ext === 'xlsx') {
      return { className: 'attachment-file-icon--excel', label: 'XLS' };
    }

    if (ext === 'doc' || ext === 'docx') {
      return { className: 'attachment-file-icon--word', label: 'DOC' };
    }

    if (ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'webp' || ext === 'gif') {
      return { className: 'attachment-file-icon--image', label: 'IMG' };
    }

    return {
      className: 'attachment-file-icon--file',
      label: ext ? ext.slice(0, 4).toUpperCase() : 'FILE'
    };
  }

  function getAttachmentBadgeClass(tipo) {
    const normalized = (tipo || 'otros').toLowerCase();

    if (normalized === 'soporte') {
      return 'attachment-badge--soporte';
    }

    if (normalized === 'prueba') {
      return 'attachment-badge--prueba';
    }

    if (normalized === 'cierre') {
      return 'attachment-badge--cierre';
    }

    if (normalized === 'respuesta') {
      return 'attachment-badge--respuesta';
    }

    return 'attachment-badge--otros';
  }

  function formatFileSize(bytes) {
    if (!bytes || Number.isNaN(bytes)) {
      return '—';
    }

    if (bytes < 1024) {
      return bytes + ' B';
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function isAttachmentFileAllowed(file) {
    const ext = getFileExtension(file.name);

    if (!ext || BLOCKED_ATTACHMENT_EXTENSIONS.indexOf(ext) !== -1) {
      return false;
    }

    return ALLOWED_ATTACHMENT_EXTENSIONS.indexOf(ext) !== -1;
  }

  function buildAttachmentRow(item) {
    const iconMeta = getAttachmentIconMeta(item.nombre || '');
    const tipo = (item.tipo || 'otros').toLowerCase();
    const badgeLabel = ATTACHMENT_TYPE_LABELS[tipo] || ATTACHMENT_TYPE_LABELS.otros;
    const metaParts = [
      item.tamano || '—',
      item.fecha || '—',
      item.subidoPor ? 'Subido por ' + item.subidoPor : null
    ].filter(Boolean);

    const $row = $('<article/>', {
      class: 'attachment-item-row',
      role: 'listitem',
      'data-attachment-id': item.id || ''
    });

    const $main = $('<div/>', { class: 'attachment-item-row__main' }).append(
      $('<span/>', {
        class: 'attachment-file-icon ' + iconMeta.className,
        'aria-hidden': 'true',
        text: iconMeta.label
      }),
      $('<div/>', { class: 'attachment-item-row__info' }).append(
        $('<span/>', { class: 'attachment-item-row__name', text: item.nombre || 'Archivo sin nombre' }),
        $('<span/>', { class: 'attachment-item-row__meta', text: metaParts.join(' · ') })
      )
    );

    const $actions = $('<div/>', { class: 'attachment-item-row__actions' }).append(
      $('<span/>', {
        class: 'attachment-badge ' + getAttachmentBadgeClass(tipo),
        text: badgeLabel
      }),
      $('<button/>', {
        type: 'button',
        class: 'attachment-download-btn',
        'aria-label': 'Descargar ' + (item.nombre || 'archivo'),
        'data-attachment-id': item.id || '',
        title: 'Descargar'
      }).append($('<i/>', { class: 'bi bi-download', 'aria-hidden': 'true' }))
    );

    return $row.append($main, $actions);
  }

  function renderAttachmentsFeed(adjuntos, caseItem) {
    const items = adjuntos || [];
    const sourceCase = caseItem || currentCase;
    const $feed = $('#case-adjuntos-feed');
    const count = items.length;

    $('#attachments-header-count').text(count);
    $('#tab-count-adjuntos').text(getTabCount(sourceCase, 'adjuntos', items));
    $feed.empty();

    if (!count) {
      $('#case-adjuntos-empty').removeClass('hidden');
      return;
    }

    $('#case-adjuntos-empty').addClass('hidden');

    items.forEach(function (item) {
      $feed.append(buildAttachmentRow(item));
    });
  }

  function renderPendingAttachmentList() {
    const $list = $('#new-attachment-pending-list');
    $list.empty();

    if (!pendingAttachmentFiles.length) {
      $list.addClass('hidden');
      return;
    }

    $list.removeClass('hidden');

    pendingAttachmentFiles.forEach(function (file, index) {
      $list.append(
        $('<li/>', { class: 'new-attachment-pending-list__item' }).append(
          $('<span/>', { text: file.name + ' (' + formatFileSize(file.size) + ')' }),
          $('<button/>', {
            type: 'button',
            class: 'btn-new-attachment-cancel',
            'aria-label': 'Quitar ' + file.name,
            'data-pending-index': index
          }).append($('<i/>', { class: 'bi bi-x-lg', 'aria-hidden': 'true' }))
        )
      );
    });
  }

  function updateUploadAttachmentButtonState() {
    const hasFiles = pendingAttachmentFiles.length > 0;
    const $btn = $('#btn-upload-attachment');

    $btn.prop('disabled', !hasFiles);
    $btn.toggleClass('is-ready', hasFiles);
  }

  function resetNewAttachmentForm() {
    pendingAttachmentFiles = [];
    $('#new-attachment-form')[0].reset();
    $('#new-attachment-tipo').val('soporte');
    $('input[name="new-attachment-visibility"][value="interno"]').prop('checked', true);
    $('#new-attachment-file-input').val('');
    $('#new-attachment-dropzone').removeClass('is-dragover');
    renderPendingAttachmentList();
    updateUploadAttachmentButtonState();
  }

  function openNewAttachmentCard() {
    const $card = $('#new-attachment-card');
    $card.addClass('is-open').attr('aria-hidden', 'false');
    window.setTimeout(function () {
      $('#new-attachment-tipo').trigger('focus');
    }, 320);
  }

  function closeNewAttachmentCard() {
    const $card = $('#new-attachment-card');
    $card.removeClass('is-open').attr('aria-hidden', 'true');
    resetNewAttachmentForm();
  }

  function addPendingAttachmentFiles(fileList) {
    if (!fileList || !fileList.length) {
      return;
    }

    const rejected = [];

    Array.prototype.forEach.call(fileList, function (file) {
      if (isAttachmentFileAllowed(file)) {
        pendingAttachmentFiles.push(file);
      } else {
        rejected.push(file.name);
      }
    });

    if (rejected.length) {
      App.showToast(
        'Archivo no permitido: ' + rejected.join(', ') + '. Solo se aceptan PDF, Word, Excel e imágenes seguras.',
        'warning'
      );
    }

    renderPendingAttachmentList();
    updateUploadAttachmentButtonState();
  }

  function saveNewAttachments() {
    if (!pendingAttachmentFiles.length || !currentCase) {
      return;
    }

    const tipo = $('#new-attachment-tipo').val() || 'soporte';
    const visibilidad = $('input[name="new-attachment-visibility"]:checked').val() || 'interno';
    const uploader = getCurrentOperatorName();
    const uploadedAt = formatCommentDate(new Date());

    if (!currentCase.adjuntos) {
      currentCase.adjuntos = [];
    }

    pendingAttachmentFiles.forEach(function (file) {
      currentCase.adjuntos.unshift({
        id: 'adj-new-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        nombre: file.name,
        fecha: uploadedAt,
        tamano: formatFileSize(file.size),
        subidoPor: uploader,
        tipo: tipo,
        visibilidad: visibilidad,
        file: file
      });
    });

    currentCase.adjuntosCount = currentCase.adjuntos.length;
    closeNewAttachmentCard();
    renderAttachmentsFeed(currentCase.adjuntos);
    App.showToast('Archivo(s) cargado(s) correctamente.', 'success');
  }

  function downloadAttachment(item) {
    if (!item) {
      return;
    }

    if (item.file instanceof File) {
      const url = URL.createObjectURL(item.file);
      const link = document.createElement('a');
      link.href = url;
      link.download = item.nombre || 'archivo';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 0);
      return;
    }

    App.showToast('La descarga no está disponible en el entorno de demostración.', 'info');
  }

  // --- Eventos de la pestaña Adjuntos ---
  function bindAttachmentsTab() {
    $('#btn-add-attachment').on('click', function () {
      if ($('#new-attachment-card').hasClass('is-open')) {
        $('#new-attachment-tipo').trigger('focus');
        return;
      }
      openNewAttachmentCard();
    });

    $('#btn-new-attachment-cancel').on('click', function () {
      closeNewAttachmentCard();
    });

    $('#btn-upload-attachment').on('click', function () {
      saveNewAttachments();
    });

    $(document).on('click', '.attachment-download-btn', function () {
      if (!currentCase || !currentCase.adjuntos) {
        return;
      }

      const attachmentId = $(this).data('attachment-id');
      const item = currentCase.adjuntos.find(function (adj) {
        return adj.id === attachmentId;
      });

      downloadAttachment(item);
    });

    $(document).on('click', '#new-attachment-pending-list [data-pending-index]', function () {
      const index = Number($(this).data('pending-index'));
      if (!Number.isNaN(index)) {
        pendingAttachmentFiles.splice(index, 1);
        renderPendingAttachmentList();
        updateUploadAttachmentButtonState();
      }
    });

    const dropzone = document.getElementById('new-attachment-dropzone');
    const fileInput = document.getElementById('new-attachment-file-input');

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', function () {
        fileInput.click();
      });

      dropzone.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          fileInput.click();
        }
      });

      dropzone.addEventListener('dragover', function (event) {
        event.preventDefault();
        dropzone.classList.add('is-dragover');
      });

      dropzone.addEventListener('dragleave', function (event) {
        event.preventDefault();
        if (!dropzone.contains(event.relatedTarget)) {
          dropzone.classList.remove('is-dragover');
        }
      });

      dropzone.addEventListener('drop', function (event) {
        event.preventDefault();
        dropzone.classList.remove('is-dragover');
        addPendingAttachmentFiles(event.dataTransfer.files);
      });

      fileInput.addEventListener('change', function () {
        addPendingAttachmentFiles(fileInput.files);
        fileInput.value = '';
      });
    }

    resetNewAttachmentForm();
  }

  // --- Pestaña Historial: timeline, filtros por tipo y resumen ---
  function normalizeHistoryEvent(item) {
    if (!item) {
      return null;
    }

    if (item.tipo) {
      return item;
    }

    const accion = String(item.accion || '').toLowerCase();
    let tipo = 'estado';

    if (accion.indexOf('radicado') !== -1 || accion.indexOf('creación') !== -1 || accion.indexOf('creacion') !== -1) {
      tipo = 'creacion';
    } else if (accion.indexOf('asign') !== -1) {
      tipo = 'asignacion';
    } else if (accion.indexOf('reasign') !== -1 || accion.indexOf('escalamiento') !== -1) {
      tipo = 'reasignacion';
    } else if (accion.indexOf('comentario') !== -1) {
      tipo = 'comentario';
    } else if (accion.indexOf('prioridad') !== -1) {
      tipo = 'prioridad';
    } else if (accion.indexOf('cierre') !== -1) {
      tipo = 'modif_cierre';
    } else if (accion.indexOf('respuesta') !== -1) {
      tipo = 'respuesta';
    } else if (accion.indexOf('observ') !== -1) {
      tipo = 'observacion';
    } else if (accion.indexOf('adjunto cargado') !== -1) {
      tipo = 'adjunto_cargado';
    } else if (accion.indexOf('adjunto') !== -1) {
      tipo = 'adjunto';
    } else if (accion.indexOf('anulado') !== -1) {
      tipo = 'estado';
    }

    return Object.assign({}, item, {
      tipo: tipo,
      rol: item.rol || (item.usuario === 'Sistema' ? 'Sistema' : 'Operador'),
      iniciales: item.iniciales || buildInitials(item.usuario || 'Sistema')
    });
  }

  function matchesHistoryFilter(item, filter) {
    if (!filter || filter === 'todos') {
      return true;
    }

    if (filter === 'adjunto') {
      return item.tipo === 'adjunto' || item.tipo === 'adjunto_cargado';
    }

    return item.tipo === filter;
  }

  function countHistoryByType(historial) {
    const counts = { todos: historial.length };

    historial.forEach(function (item) {
      counts[item.tipo] = (counts[item.tipo] || 0) + 1;
    });

    counts.adjunto = (counts.adjunto || 0) + (counts.adjunto_cargado || 0);

    return counts;
  }

  function getHistoryTypeMeta(tipo) {
    return HISTORY_TYPE_META[tipo] || { label: 'Evento', icon: 'bi-circle' };
  }

  function buildHistoryEventBody(item) {
    const $body = $('<div/>', { class: 'history-event-card__body card-body' });
    const detalle = item.detalle || '';

    if (item.flujoReasignacion) {
      const flow = item.flujoReasignacion;
      $body.append(
        $('<div/>', { class: 'history-flow-row' }).append(
          $('<span/>', { class: 'history-flow-chip history-flow-chip--muted', text: flow.desde || '—' }),
          $('<i/>', { class: 'bi bi-arrow-right history-flow-arrow', 'aria-hidden': 'true' }),
          $('<span/>', { class: 'history-flow-chip history-flow-chip--highlight', text: flow.hacia || '—' })
        )
      );

      if (flow.motivo) {
        $body.append($('<p/>', { class: 'history-event-card__detail', text: flow.motivo }));
      }
    } else if (item.transicionEstado) {
      const transition = item.transicionEstado;
      $body.append(
        $('<div/>', { class: 'history-transition-grid' }).append(
          $('<span/>', { class: 'history-flow-chip history-flow-chip--muted', text: transition.anterior || '—' }),
          $('<i/>', { class: 'bi bi-arrow-right history-flow-arrow', 'aria-hidden': 'true' }),
          $('<span/>', { class: 'history-flow-chip history-flow-chip--highlight', text: transition.nuevo || '—' })
        )
      );
    } else if (item.transicionPrioridad) {
      const transition = item.transicionPrioridad;
      $body.append(
        $('<div/>', { class: 'history-flow-row' }).append(
          $('<span/>', { class: 'history-flow-chip history-flow-chip--muted', text: transition.anterior || '—' }),
          $('<i/>', { class: 'bi bi-arrow-right history-flow-arrow', 'aria-hidden': 'true' }),
          $('<span/>', { class: 'history-flow-chip history-flow-chip--highlight', text: transition.nuevo || '—' })
        )
      );

      if (transition.slaAnterior || transition.slaNuevo) {
        $body.append(
          $('<div/>', { class: 'history-sla-line' }).append(
            $('<span/>', { text: 'SLA:' }),
            $('<span/>', { class: 'history-sla-line__old', text: transition.slaAnterior || '—' }),
            $('<i/>', { class: 'bi bi-arrow-right history-flow-arrow', 'aria-hidden': 'true' }),
            $('<span/>', { class: 'history-sla-line__new', text: transition.slaNuevo || '—' })
          )
        );
      }
    } else if (item.modifCierre) {
      const modif = item.modifCierre;
      $body.append(
        $('<div/>', { class: 'history-modif-grid' }).append(
          $('<div/>', { class: 'history-modif-box' }).append(
            $('<span/>', { class: 'history-modif-box__label', text: 'Causa anterior' }),
            $('<span/>', { class: 'history-modif-box__value', text: modif.causaAnterior || '—' })
          ),
          $('<div/>', { class: 'history-modif-box' }).append(
            $('<span/>', { class: 'history-modif-box__label', text: 'Causa nueva' }),
            $('<span/>', { class: 'history-modif-box__value history-modif-box__value--new', text: modif.causaNueva || '—' })
          ),
          $('<div/>', { class: 'history-modif-box' }).append(
            $('<span/>', { class: 'history-modif-box__label', text: 'Solución anterior' }),
            $('<span/>', { class: 'history-modif-box__value', text: modif.solucionAnterior || '—' })
          ),
          $('<div/>', { class: 'history-modif-box' }).append(
            $('<span/>', { class: 'history-modif-box__label', text: 'Solución nueva' }),
            $('<span/>', { class: 'history-modif-box__value history-modif-box__value--new', text: modif.solucionNueva || '—' })
          )
        )
      );
    } else if (item.adjuntoNombre) {
      $body.append(
        $('<div/>', { class: 'history-file-chip' }).append(
          $('<i/>', { class: 'bi bi-file-earmark-pdf', 'aria-hidden': 'true' }),
          $('<span/>', { class: 'history-file-chip__name', text: item.adjuntoNombre }),
          $('<span/>', { class: 'history-file-chip__meta', text: item.adjuntoTamano || '' })
        )
      );
    }

    if (item.respuestaTexto) {
      $body.append($('<blockquote/>', { class: 'history-quote-box history-quote-box--respuesta', text: item.respuestaTexto }));
    } else if (item.comentarioTexto) {
      $body.append($('<blockquote/>', { class: 'history-quote-box history-quote-box--comentario', text: item.comentarioTexto }));
    } else if (item.observacionTexto) {
      $body.append($('<blockquote/>', { class: 'history-quote-box history-quote-box--observacion', text: item.observacionTexto }));
    }

    if (detalle) {
      $body.append($('<p/>', { class: 'history-event-card__detail', text: detalle }));
    }

    return $body;
  }

  function buildHistoryTimelineItem(item) {
    const meta = getHistoryTypeMeta(item.tipo);
    const iniciales = item.iniciales || buildInitials(item.usuario || 'Sistema');
    const rol = item.rol || 'Operador';

    const $item = $('<article/>', {
      class: 'history-timeline-item',
      role: 'listitem',
      'data-history-type': item.tipo,
      'data-history-id': item.id || ''
    });

    const $card = $('<div/>', {
      class: 'card history-event-card history-event-card--' + item.tipo
    });

    const $header = $('<div/>', { class: 'history-event-card__header card-header' }).append(
      $('<div/>', { class: 'history-event-card__header-main' }).append(
        $('<span/>', {
          class: 'badge history-type-badge history-type-badge--' + item.tipo,
          text: meta.label
        }),
        $('<h4/>', { class: 'history-event-card__title', text: item.accion || meta.label })
      ),
      $('<button/>', {
        type: 'button',
        class: 'history-event-card__toggle',
        'aria-expanded': 'true',
        'aria-label': 'Colapsar evento del ' + (item.fecha || '')
      }).append(
        $('<span/>', { text: item.fecha || '—' }),
        $('<i/>', { class: 'bi bi-chevron-down', 'aria-hidden': 'true' })
      )
    );

    const $footer = $('<div/>', { class: 'history-event-card__footer card-footer' }).append(
      $('<span/>', { class: 'history-author-avatar', text: iniciales }),
      $('<span/>', { class: 'history-author-name', text: item.usuario || 'Sistema' }),
      $('<span/>', { class: 'history-author-role', text: '· ' + rol })
    );

    $card.append(
      $header,
      buildHistoryEventBody(item),
      $footer
    );

    return $item.append(
      $('<span/>', {
        class: 'history-timeline-node history-timeline-node--' + item.tipo,
        'aria-hidden': 'true'
      }).append($('<i/>', { class: 'bi ' + meta.icon })),
      $card
    );
  }

  function renderHistorySummaryBadges(counts) {
    const $container = $('#history-summary-badges');
    $container.empty();

    HISTORY_SUMMARY_ORDER.forEach(function (tipo) {
      const displayCount = counts[tipo] || 0;

      if (!displayCount) {
        return;
      }

      const meta = getHistoryTypeMeta(tipo);

      $container.append(
        $('<span/>', { class: 'history-summary-badge history-summary-badge--' + tipo }).append(
          $('<span/>', { text: meta.label }),
          $('<span/>', { class: 'history-summary-badge__count', text: String(displayCount) })
        )
      );
    });
  }

  function renderHistoryFilterPills(counts, activeFilter) {
    const $container = $('#history-filter-pills');
    $container.empty();

    HISTORY_FILTER_OPTIONS.forEach(function (option) {
      const count = counts[option.key] || 0;
      const isActive = activeFilter === option.key;

      if (option.key !== 'todos' && !count) {
        return;
      }

      const label = option.key === 'todos'
        ? option.label + ' ' + count
        : option.label + ' ' + count;

      $container.append(
        $('<button/>', {
          type: 'button',
          class: 'history-filter-pill' + (isActive ? ' is-active' : ''),
          'data-history-filter': option.key,
          'aria-pressed': String(isActive)
        }).append(
          $('<span/>', { text: option.label }),
          $('<span/>', { class: 'history-filter-pill__count', text: String(count) })
        )
      );
    });
  }

  function renderHistoryFeed(historial, caseItem) {
    const sourceCase = caseItem || currentCase;
    const rawItems = historial || [];
    const normalized = rawItems
      .map(normalizeHistoryEvent)
      .filter(Boolean);
    const counts = countHistoryByType(normalized);
    const filtered = normalized.filter(function (item) {
      return matchesHistoryFilter(item, historyFilter);
    });

    $('#tab-count-historial').text(getTabCount(sourceCase, 'historial', normalized));

    if (sourceCase && sourceCase.radicado) {
      $('#history-tab-subtitle').text(
        'Seguimiento cronológico de todas las acciones registradas en el caso ' + sourceCase.radicado + '.'
      );
    }

    renderHistorySummaryBadges(counts);
    renderHistoryFilterPills(counts, historyFilter);

    const $timeline = $('#case-historial-timeline');
    $timeline.empty();

    if (!filtered.length) {
      $('#case-historial-empty')
        .removeClass('hidden')
        .text(
          normalized.length
            ? 'No hay eventos para este filtro.'
            : 'No hay eventos en el historial.'
        );
      return;
    }

    $('#case-historial-empty').addClass('hidden');

    filtered.forEach(function (item) {
      $timeline.append(buildHistoryTimelineItem(item));
    });
  }

  // --- Eventos de la pestaña Historial ---
  function bindHistoryTab() {
    $(document).on('click', '[data-history-filter]', function () {
      historyFilter = $(this).data('history-filter') || 'todos';

      $('[data-history-filter]').removeClass('is-active').attr('aria-pressed', 'false');
      $(this).addClass('is-active').attr('aria-pressed', 'true');

      if (currentCase) {
        renderHistoryFeed(currentCase.historial || [], currentCase);
      }
    });

    $(document).on('click', '.history-event-card__toggle', function () {
      const $card = $(this).closest('.history-event-card');
      const isCollapsed = $card.toggleClass('is-collapsed').hasClass('is-collapsed');
      const expanded = !isCollapsed;

      $(this).attr('aria-expanded', String(expanded));
      $(this).attr('aria-label', expanded ? 'Colapsar evento' : 'Expandir evento');
    });
  }

  // --- Pestaña Respuestas: envío simulado al correo del asociado ---
  function syncResponseForm(caseItem) {
    const email = caseItem.correo || '—';
    const radicado = caseItem.radicado || 'FPQRS-2026-04779';
    const defaultSubject = 'Re: Caso ' + radicado;

    $('#response-para-display').text(email);
    $('#response-para-email').val(email);
    $('#response-asunto').attr('placeholder', defaultSubject).val(defaultSubject);
    $('#response-cuerpo').val('').removeClass('is-invalid');
    setResponseSendButtonLoading(false);
    responseSubmitting = false;
  }

  function buildResponseCard(item) {
    const asunto = item.asunto || 'Re: Caso';
    const mensaje = item.texto || item.detalle || item.mensaje || '—';
    const fecha = item.fecha || '—';
    const autor = item.autor || 'Operador';

    return $('<article/>', {
      class: 'response-sent-card',
      role: 'listitem',
      'data-response-id': item.id || ''
    }).append(
      $('<div/>', { class: 'response-sent-card__content' }).append(
        $('<p/>', { class: 'response-sent-card__subject', text: asunto }),
        $('<p/>', { class: 'response-sent-card__message', text: mensaje })
      ),
      $('<div/>', { class: 'response-sent-card__meta' }).append(
        $('<span/>', { class: 'response-sent-card__date', text: fecha }),
        $('<span/>', { class: 'response-sent-card__author', text: autor })
      )
    );
  }

  function renderResponsesFeed(respuestas, caseItem) {
    const items = respuestas || [];
    const $feed = $('#case-respuestas-feed');

    if (caseItem) {
      syncResponseForm(caseItem);
    }

    $feed.empty();

    if (!items.length) {
      $('#case-respuestas-empty').removeClass('hidden');
      return;
    }

    $('#case-respuestas-empty').addClass('hidden');

    items.forEach(function (item) {
      $feed.append(buildResponseCard(item));
    });
  }

  function prependResponseCard(item, animate) {
    const $feed = $('#case-respuestas-feed');
    const $card = buildResponseCard(item);

    $('#case-respuestas-empty').addClass('hidden');

    if (animate) {
      $card.hide();
      $feed.prepend($card);
      $card.fadeIn(400);
    } else {
      $feed.prepend($card);
    }
  }

  function setResponseSendButtonLoading(isLoading) {
    const $btn = $('#btn-enviar');
    const $text = $btn.find('.responses-send-btn__text');

    if (isLoading) {
      $text.text('Enviando...');
      $btn.prop('disabled', true);
      return;
    }

    $text.text('Enviar respuesta');
    $btn.prop('disabled', false);
  }

  function sendResponse() {
    if (responseSubmitting || !currentCase) {
      return;
    }

    const cuerpo = $('#response-cuerpo').val().trim();
    const asunto = $('#response-asunto').val().trim() || ('Re: Caso ' + (currentCase.radicado || ''));
    const para = $('#response-para-email').val() || currentCase.correo || '';

    if (!cuerpo) {
      $('#response-cuerpo').addClass('is-invalid').trigger('focus');
      App.showToast('Escriba el mensaje de la respuesta antes de enviar.', 'warning');
      return;
    }

    $('#response-cuerpo').removeClass('is-invalid');
    responseSubmitting = true;
    setResponseSendButtonLoading(true);

    window.setTimeout(function () {
      const author = getCurrentOperatorName();
      const newResponse = {
        id: 'resp-' + Date.now(),
        asunto: asunto,
        para: para,
        texto: cuerpo,
        autor: author,
        fecha: formatCommentDate(new Date())
      };

      if (!currentCase.respuestas) {
        currentCase.respuestas = [];
      }

      currentCase.respuestas.unshift(newResponse);
      currentCase.respuestasCount = currentCase.respuestas.length;

      prependResponseCard(newResponse, true);

      $('#response-cuerpo').val('');
      responseSubmitting = false;
      setResponseSendButtonLoading(false);
      App.showToast('Respuesta enviada al asociado correctamente.', 'success');
    }, RESPONSE_SEND_DELAY_MS);
  }

  // --- Eventos de la pestaña Respuestas ---
  function bindResponsesTab() {
    $('#btn-enviar').on('click', function () {
      sendResponse();
    });

    $('#response-cuerpo').on('input', function () {
      $(this).removeClass('is-invalid');
    });
  }

  // --- Eventos de la pestaña Comentarios ---
  function bindCommentsTab() {
    $(document).on('click', '[data-comments-filter]', function () {
      const filter = $(this).data('comments-filter');
      commentsFilter = filter || 'todos';

      $('[data-comments-filter]').removeClass('is-active');
      $(this).addClass('is-active');

      if (currentCase) {
        renderCommentsFeed(currentCase.comentarios || []);
      }
    });

    $(document).on('click', '.comment-card__toggle', function () {
      const $card = $(this).closest('.comment-card');
      const isCollapsed = $card.toggleClass('is-collapsed').hasClass('is-collapsed');
      const expanded = !isCollapsed;

      $(this).attr('aria-expanded', String(expanded));
      $(this).attr('aria-label', expanded ? 'Colapsar comentario' : 'Expandir comentario');
    });

    $('#btn-add-comment').on('click', function () {
      if ($('#new-comment-card').hasClass('is-open')) {
        $('#new-comment-text').trigger('focus');
        return;
      }
      openNewCommentCard();
    });

    $('#btn-new-comment-cancel').on('click', function () {
      closeNewCommentCard();
    });

    $('input[name="new-comment-type"]').on('change', function () {
      updateNewCommentTypeHint();
    });

    $('#new-comment-text').on('input', function () {
      updateNewCommentCharCount();
      updateSaveCommentButtonState();
    });

    $('#btn-save-comment').on('click', function () {
      saveNewComment();
    });

    resetNewCommentForm();
  }

  // --- Pestañas del expediente y panel de gestión (comentarios, adjuntos, etc.) ---
  function renderTabList($container, items, renderItem, emptyMessage) {
    $container.empty();

    if (!items || !items.length) {
      $container.append(
        $('<li/>', { class: 'case-tab-list__item' }).append(
          $('<p/>', { class: 'case-tab-list__text', text: emptyMessage })
        )
      );
      return;
    }

    items.forEach(function (item) {
      $container.append(renderItem(item));
    });
  }

  function renderManagementSection(caseItem) {
    const comentarios = caseItem.comentarios || [];
    const adjuntos = caseItem.adjuntos || [];
    const historial = caseItem.historial || [];
    const respuestas = caseItem.respuestas || [];

    $('#case-descripcion-text').text(caseItem.descripcion || 'Sin descripción registrada.');
    $('#tab-count-comentarios').text(getTabCount(caseItem, 'comentarios', comentarios));
    $('#tab-count-adjuntos').text(getTabCount(caseItem, 'adjuntos', adjuntos));
    $('#tab-count-historial').text(getTabCount(caseItem, 'historial', historial));

    commentsFilter = 'todos';
    $('[data-comments-filter]').removeClass('is-active');
    $('[data-comments-filter="todos"]').addClass('is-active');
    historyFilter = 'todos';
    closeNewCommentCard();
    closeNewAttachmentCard();

    renderCommentsFeed(comentarios);
    renderAttachmentsFeed(adjuntos, caseItem);
    renderHistoryFeed(historial, caseItem);
    renderResponsesFeed(respuestas, caseItem);
  }

  function activateTab(tabName) {
    const $tabs = $('.case-tab');
    const $panels = $('.case-tab-panel');

    if (tabName !== 'comentarios') {
      closeNewCommentCard();
    }

    if (tabName !== 'adjuntos') {
      closeNewAttachmentCard();
    }

    $tabs.removeClass('is-active').attr('aria-selected', 'false');
    $tabs.filter('[data-tab="' + tabName + '"]').addClass('is-active').attr('aria-selected', 'true');

    $panels.addClass('hidden').attr('hidden', 'hidden');
    const $panel = $('#panel-' + tabName);
    $panel.removeClass('hidden').removeAttr('hidden');
  }

  // --- Navegación entre pestañas del expediente ---
  function bindTabs() {
    $('.case-tab').on('click', function () {
      const tabName = $(this).data('tab');
      activateTab(tabName);
    });
  }

  // --- Modal Cerrar Caso: catálogos, validación y adjuntos de cierre ---
  function fetchCloseCaseCatalog(filename) {
    return StorageService.fetchJson(filename).catch(function () {
      return [];
    });
  }

  function filterCatalogByCategory(items, categoria) {
    if (!items || !items.length) {
      return [];
    }

    return items.filter(function (item) {
      const isActive = !item.estado || item.estado === 'activo';
      const matchesCategory = !categoria || item.categoria === categoria;
      return isActive && matchesCategory;
    });
  }

  function populateCloseCaseSelect($select, items, placeholder) {
    $select.empty();
    $select.append($('<option/>', { value: '', text: placeholder }));

    items.forEach(function (item) {
      $select.append(
        $('<option/>', {
          value: item.id || item.nombre,
          text: item.nombre
        })
      );
    });
  }

  function loadCloseCaseCatalogs(categoria) {
    return Promise.all([
      fetchCloseCaseCatalog('admin-cause-types.json'),
      fetchCloseCaseCatalog('admin-solution-types.json')
    ]).then(function (results) {
      let causes = filterCatalogByCategory(results[0], categoria);
      let solutions = filterCatalogByCategory(results[1], categoria);

      if (!causes.length) {
        causes = filterCatalogByCategory(CLOSE_CASE_FALLBACK_CAUSES, categoria);
      }

      if (!solutions.length) {
        solutions = filterCatalogByCategory(CLOSE_CASE_FALLBACK_SOLUTIONS, categoria);
      }

      populateCloseCaseSelect($('#cerrar-caso-tipo-causa'), causes, 'Seleccionar causa...');
      populateCloseCaseSelect($('#cerrar-caso-tipo-solucion'), solutions, 'Seleccionar solución...');
    });
  }

  function renderCloseCaseFileList() {
    const $list = $('#cerrar-caso-file-list');
    $list.empty();

    if (!closeCaseAttachments.length) {
      $list.addClass('hidden');
      return;
    }

    $list.removeClass('hidden');

    closeCaseAttachments.forEach(function (file, index) {
      const $item = $('<li/>', { class: 'cerrar-caso-file-list__item' }).append(
        $('<span/>', { class: 'cerrar-caso-file-list__name' }).append(
          $('<i/>', { class: 'bi bi-file-earmark', 'aria-hidden': 'true' }),
          $('<span/>', { text: file.name })
        ),
        $('<button/>', {
          type: 'button',
          class: 'cerrar-caso-file-list__remove',
          'aria-label': 'Quitar archivo ' + file.name,
          'data-file-index': index
        }).append($('<i/>', { class: 'bi bi-x-lg', 'aria-hidden': 'true' }))
      );

      $list.append($item);
    });
  }

  function addCloseCaseFiles(fileList) {
    if (!fileList || !fileList.length) {
      return;
    }

    Array.prototype.forEach.call(fileList, function (file) {
      closeCaseAttachments.push(file);
    });

    renderCloseCaseFileList();
  }

  function resetCloseCaseForm() {
    closeCaseAttachments = [];
    $('#cerrar-caso-tipo-causa').val('').removeClass('is-invalid');
    $('#cerrar-caso-tipo-solucion').val('').removeClass('is-invalid');
    $('#cerrar-caso-respuesta-final').val('').removeClass('is-invalid');
    $('#cerrar-caso-explicacion-causa').val('');
    $('#cerrar-caso-explicacion-solucion').val('');
    $('#cerrar-caso-file-input').val('');
    $('#cerrar-caso-dropzone').removeClass('is-dragover');
    $('#cerrar-caso-audit-datetime').text('Se registrará al confirmar');
    renderCloseCaseFileList();
  }

  function openCloseCaseModal() {
    if (!currentCase) {
      return;
    }

    const overlay = document.getElementById('cerrar-caso-modal-overlay');
    if (!overlay) {
      return;
    }

    resetCloseCaseForm();

    const auditUser = getCurrentOperatorName();
    $('#cerrar-caso-audit-user').text(auditUser);
    $('#cerrar-caso-audit-ip').text(CLOSE_CASE_AUDIT_IP);

    loadCloseCaseCatalogs(currentCase.categoria);

    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    window.setTimeout(function () {
      $('#cerrar-caso-tipo-causa').trigger('focus');
    }, 120);
  }

  function closeCloseCaseModal() {
    const overlay = document.getElementById('cerrar-caso-modal-overlay');
    if (!overlay) {
      return;
    }

    overlay.classList.add('hidden');
    document.body.style.overflow = '';
    resetCloseCaseForm();
  }

  function validateCloseCaseForm() {
    let isValid = true;
    const $causa = $('#cerrar-caso-tipo-causa');
    const $solucion = $('#cerrar-caso-tipo-solucion');
    const $respuesta = $('#cerrar-caso-respuesta-final');

    [$causa, $solucion, $respuesta].forEach(function ($field) {
      $field.removeClass('is-invalid');
    });

    if (!$causa.val()) {
      $causa.addClass('is-invalid');
      isValid = false;
    }

    if (!$solucion.val()) {
      $solucion.addClass('is-invalid');
      isValid = false;
    }

    if (!$respuesta.val().trim()) {
      $respuesta.addClass('is-invalid');
      isValid = false;
    }

    if (!isValid) {
      App.showToast('Complete los campos obligatorios para cerrar el caso.', 'warning');
      const $firstInvalid = $('.cerrar-caso-select.is-invalid, .cerrar-caso-textarea.is-invalid').first();
      if ($firstInvalid.length) {
        $firstInvalid.trigger('focus');
      }
    }

    return isValid;
  }

  function confirmCloseCase() {
    if (!validateCloseCaseForm()) {
      return;
    }

    $('#cerrar-caso-audit-datetime').text(formatCommentDate(new Date()));
    closeCloseCaseModal();
    App.showToast('El caso ha sido cerrado correctamente.', 'success');
  }

  // --- Eventos del modal Cerrar Caso ---
  function bindCloseCaseModal() {
    const overlay = document.getElementById('cerrar-caso-modal-overlay');
    const dropzone = document.getElementById('cerrar-caso-dropzone');
    const fileInput = document.getElementById('cerrar-caso-file-input');

    $('#btn-cerrar-caso').on('click', function () {
      openCloseCaseModal();
    });

    $('#cerrar-caso-modal-close, #cerrar-caso-modal-cancel').on('click', function () {
      closeCloseCaseModal();
    });

    $('#cerrar-caso-modal-confirm').on('click', function () {
      confirmCloseCase();
    });

    if (overlay) {
      overlay.addEventListener('click', function (event) {
        if (event.target === overlay) {
          closeCloseCaseModal();
        }
      });
    }

    $(document).on('keydown', function (event) {
      if (event.key === 'Escape' && overlay && !overlay.classList.contains('hidden')) {
        closeCloseCaseModal();
      }
    });

    $('#cerrar-caso-tipo-causa, #cerrar-caso-tipo-solucion, #cerrar-caso-respuesta-final').on('input change', function () {
      $(this).removeClass('is-invalid');
    });

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', function () {
        fileInput.click();
      });

      dropzone.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          fileInput.click();
        }
      });

      dropzone.addEventListener('dragover', function (event) {
        event.preventDefault();
        dropzone.classList.add('is-dragover');
      });

      dropzone.addEventListener('dragleave', function (event) {
        event.preventDefault();
        if (!dropzone.contains(event.relatedTarget)) {
          dropzone.classList.remove('is-dragover');
        }
      });

      dropzone.addEventListener('drop', function (event) {
        event.preventDefault();
        dropzone.classList.remove('is-dragover');
        addCloseCaseFiles(event.dataTransfer.files);
      });

      fileInput.addEventListener('change', function () {
        addCloseCaseFiles(fileInput.files);
        fileInput.value = '';
      });
    }

    $(document).on('click', '.cerrar-caso-file-list__remove', function () {
      const index = Number($(this).data('file-index'));
      if (!Number.isNaN(index)) {
        closeCaseAttachments.splice(index, 1);
        renderCloseCaseFileList();
      }
    });
  }

  // --- Anulación de caso: persistencia y actualización de UI ---
  function applyCaseAnnulment() {
    if (!currentCase || typeof StorageService === 'undefined') {
      return;
    }

    StorageService.markCaseAnnulled(currentCase.id);

    const historialEntry = {
      id: 'hist-anul-' + Date.now(),
      tipo: 'estado',
      fecha: formatCommentDate(new Date()),
      accion: 'Caso anulado',
      usuario: getCurrentOperatorName(),
      rol: 'Operador',
      iniciales: buildInitials(getCurrentOperatorName()),
      detalle: 'El caso fue marcado como anulado. Esta acción no se puede deshacer.',
      transicionEstado: { anterior: currentCase.estado || 'En Gestión', nuevo: 'Anulado' }
    };

    if (!currentCase.historial) {
      currentCase.historial = [];
    }

    currentCase.historial.unshift(historialEntry);
    currentCase.historialCount = currentCase.historial.length;
    currentCase.estado = 'Anulado';
    currentCase.estadoSlug = 'anulado';

    $('#tab-count-historial').text(currentCase.historialCount);
    syncAnnulledCaseUI(currentCase);
    renderManagementSection(currentCase);
  }

  function syncAnnulledCaseUI(caseItem) {
    const isAnnulled = typeof StorageService !== 'undefined' &&
      StorageService.isCaseAnnulled(caseItem.id);
    const $view = $('#case-detail-content');

    if (!isAnnulled) {
      $view.removeClass('is-annulled');
      return;
    }

    $view.addClass('is-annulled');

    $('#badge-estado')
      .attr('class', 'case-badge case-badge--anulado')
      .text('Anulado');

    $('#estado-actual-estado')
      .attr('class', 'case-badge case-badge--anulado')
      .text('Anulado');

    $('#badge-sla')
      .attr('class', 'case-badge case-badge--anulado')
      .text('Anulado');
  }

  // --- Eventos del modal Anular Caso ---
  function bindAnularCasoModal() {
    const overlay = document.getElementById('modal-anular-caso');

    function openAnularCasoModal() {
      if (!currentCase || !overlay) {
        return;
      }

      if (typeof StorageService !== 'undefined' && StorageService.isCaseAnnulled(currentCase.id)) {
        return;
      }

      $('#anular-caso-modal-radicado').text(currentCase.radicado || '—');
      overlay.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }

    function closeAnularCasoModal() {
      if (!overlay) {
        return;
      }

      overlay.classList.add('hidden');
      document.body.style.overflow = '';
    }

    function confirmAnularCaso() {
      applyCaseAnnulment();
      closeAnularCasoModal();
      App.showToast('El caso ha sido anulado correctamente.', 'success');
    }

    $('#btn-anular-caso').on('click', function () {
      openAnularCasoModal();
    });

    $('#anular-caso-modal-close, #anular-caso-modal-cancel').on('click', function () {
      closeAnularCasoModal();
    });

    $('#anular-caso-modal-confirm').on('click', function () {
      confirmAnularCaso();
    });

    if (overlay) {
      overlay.addEventListener('click', function (event) {
        if (event.target === overlay) {
          closeAnularCasoModal();
        }
      });
    }

    $(document).on('keydown.anularCasoModal', function (event) {
      if (event.key === 'Escape' && overlay && !overlay.classList.contains('hidden')) {
        closeAnularCasoModal();
      }
    });
  }

  // --- Acciones del panel lateral: observaciones y botones de gestión ---
  function bindManagementActions() {
    $('#case-observacion-input').on('input', function () {
      $(this).removeClass('is-invalid');
    });

    $('#btn-registrar-observacion').on('click', function () {
      if (observationSubmitting) {
        return;
      }

      const $input = $('#case-observacion-input');
      const $btn = $(this);
      const text = $input.val().trim();

      if (!text) {
        $input.addClass('is-invalid').trigger('focus');
        return;
      }

      const notify = $('#case-notificar-asociado').is(':checked');

      observationSubmitting = true;
      $btn.addClass('is-loading').prop('disabled', true);
      $input.prop('disabled', true);

      window.setTimeout(function () {
        $input.val('').removeClass('is-invalid').prop('disabled', false);
        $('#case-notificar-asociado').prop('checked', false);
        $btn.removeClass('is-loading').prop('disabled', false);
        observationSubmitting = false;

        App.showToast(
          'Observación registrada' + (notify ? ' y notificación enviada al asociado.' : '.'),
          'success'
        );
      }, OBSERVATION_SUBMIT_DELAY_MS);
    });
  }

  // --- Fusión de datos de bandeja con el expediente detallado ---
  function mergeCaseRecord(inboxRow, detailRecord) {
    const detail = detailRecord || buildDefaultDetail(inboxRow);
    return Object.assign({}, inboxRow, detail, {
      id: inboxRow.id,
      radicado: inboxRow.radicado,
      tipo: inboxRow.tipo,
      servicio: inboxRow.servicio,
      categoria: inboxRow.categoria,
      subcategoria: inboxRow.subcategoria,
      asociado: inboxRow.asociado,
      responsable: inboxRow.responsable,
      prioridad: inboxRow.prioridad,
      estado: inboxRow.estado,
      estadoSlug: inboxRow.estadoSlug,
      tipoSlug: inboxRow.tipoSlug,
      sla: inboxRow.sla,
      vencimiento: inboxRow.vencimiento
    });
  }

  // --- Badges y widgets de estado actual y prioridad ---
  function getEstadoBadge(estadoSlug, estadoLabel) {
    const slug = (estadoSlug || '').replace(/-/g, '_');
    const config = ESTADO_BADGE_MAP[slug] || { className: 'case-badge--pendiente', label: estadoLabel || 'Radicado' };
    return {
      className: config.className,
      label: config.label || estadoLabel
    };
  }

  function getPrioridadSlug(prioridad) {
    return normalizeSlug(prioridad);
  }

  function getPrioridadBadgeClass(prioridad) {
    const slug = resolvePrioridadModalValue(prioridad);
    if (slug === 'critica') {
      return 'prioridad-badge prioridad-badge--critica';
    }
    if (slug === 'alta') {
      return 'prioridad-badge prioridad-badge--alta';
    }
    return 'prioridad-badge prioridad-badge--normal';
  }

  function renderPrioridadBadge(prioridad) {
    const label = prioridad || '—';
    const $badge = $('#info-caso-prioridad');

    if (!prioridad || prioridad === '—') {
      $badge.attr('class', 'info-field__value').text('—');
      return;
    }

    $badge.attr('class', getPrioridadBadgeClass(prioridad)).text(label);
  }

  function renderEstadoActualBadge(estadoKey, estadoLabel) {
    const key = String(estadoKey || '').replace(/-/g, '_');
    const label = estadoLabel || ESTADO_SELECT_LABELS[key] || estadoKey || '—';
    const customClass = ESTADO_CUSTOM_BADGE_CLASS[key];

    if (customClass) {
      $('#estado-actual-estado')
        .attr('class', 'estado-badge ' + customClass)
        .text(label);
      return;
    }

    const estadoBadge = getEstadoBadge(estadoKey, label);
    $('#estado-actual-estado')
      .attr('class', 'case-badge ' + estadoBadge.className)
      .text(estadoBadge.label);
  }

  function renderEstadoActualPrioridad(prioridad) {
    const label = prioridad || '—';
    const $badge = $('#estado-actual-prioridad');

    if (!prioridad || prioridad === '—') {
      $badge.attr('class', 'status-widget__value--text').text('—');
      return;
    }

    $badge.attr('class', getPrioridadBadgeClass(prioridad)).text(label);
  }

  // --- Modal Cambiar Prioridad: selección, motivo y aplicación ---
  function resolvePrioridadModalValue(prioridad) {
    const slug = getPrioridadSlug(prioridad);
    if (slug === 'critica' || slug === 'alta') {
      return slug;
    }
    return 'normal';
  }

  function updatePrioridadActualLabel(prioridad) {
    const label = prioridad && prioridad !== '—' ? prioridad : 'Sin asignar';
    const labelEl = document.getElementById('prioridad-actual-label');
    if (labelEl) {
      labelEl.textContent = 'Prioridad actual: ' + label;
    }
  }

  function setPrioridadRadioSelection(value) {
    const rows = document.querySelectorAll('.prioridad-radio-row');
    rows.forEach(function (row) {
      const input = row.querySelector('.prioridad-radio-row__input');
      const isSelected = input && input.value === value;
      row.classList.toggle('is-selected', isSelected);
      if (input) {
        input.checked = isSelected;
      }
    });
  }

  function getSelectedPrioridadRadioValue() {
    const checked = document.querySelector('input[name="nueva-prioridad"]:checked');
    return checked ? checked.value : 'critica';
  }

  function applyPrioridadChange(value) {
    if (!currentCase) {
      return;
    }

    const label = PRIORIDAD_LABELS[value] || value;
    const sla = PRIORIDAD_SLA_MAP[value] || currentCase.slaAplicado || '—';

    currentCase.prioridad = label;
    currentCase.slaAplicado = sla;

    renderPrioridadBadge(label);
    renderEstadoActualPrioridad(label);
    updatePrioridadActualLabel(label);
    $('#info-caso-sla-aplicado').text(sla);
    $('#estado-actual-sla').text(sla);

    App.showToast('Prioridad actualizada a ' + label + '.', 'success');
  }

  function openPrioridadModal() {
    const overlay = document.getElementById('prioridad-modal-overlay');
    const motivoInput = document.getElementById('prioridad-motivo-input');
    if (!overlay) {
      return;
    }

    const currentValue = currentCase
      ? resolvePrioridadModalValue(currentCase.prioridad)
      : 'critica';

    setPrioridadRadioSelection(currentValue);

    if (motivoInput) {
      motivoInput.value = '';
      motivoInput.classList.remove('is-invalid');
    }

    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closePrioridadModal() {
    const overlay = document.getElementById('prioridad-modal-overlay');
    const motivoInput = document.getElementById('prioridad-motivo-input');
    if (!overlay) {
      return;
    }

    overlay.classList.add('hidden');
    document.body.style.overflow = '';

    if (motivoInput) {
      motivoInput.value = '';
      motivoInput.classList.remove('is-invalid');
    }

    if (currentCase) {
      setPrioridadRadioSelection(resolvePrioridadModalValue(currentCase.prioridad));
    }
  }

  // --- Eventos del modal Cambiar Prioridad ---
  function bindPrioridadModal() {
    const trigger = document.getElementById('prioridad-modal-trigger');
    const overlay = document.getElementById('prioridad-modal-overlay');
    const closeBtn = document.getElementById('prioridad-modal-close');
    const cancelBtn = document.getElementById('prioridad-modal-cancel');
    const confirmBtn = document.getElementById('prioridad-modal-confirm');
    const motivoInput = document.getElementById('prioridad-motivo-input');
    const rows = document.querySelectorAll('.prioridad-radio-row');

    if (!trigger || !overlay) {
      return;
    }

    trigger.addEventListener('click', function () {
      openPrioridadModal();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closePrioridadModal);
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', closePrioridadModal);
    }

    rows.forEach(function (row) {
      row.addEventListener('click', function (event) {
        const input = row.querySelector('.prioridad-radio-row__input');
        if (!input) {
          return;
        }
        if (event.target !== input) {
          input.checked = true;
        }
        setPrioridadRadioSelection(input.value);
      });
    });

    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        const motivo = motivoInput ? motivoInput.value.trim() : '';
        if (!motivo) {
          if (motivoInput) {
            motivoInput.classList.add('is-invalid');
            motivoInput.focus();
          }
          App.showToast('Indique el motivo del cambio de prioridad.', 'warning');
          return;
        }

        const value = getSelectedPrioridadRadioValue();
        applyPrioridadChange(value);
        closePrioridadModal();
      });
    }

    if (motivoInput) {
      motivoInput.addEventListener('input', function () {
        if (motivoInput.value.trim()) {
          motivoInput.classList.remove('is-invalid');
        }
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && overlay && !overlay.classList.contains('hidden')) {
        closePrioridadModal();
      }
    });
  }

  // --- Banner de alerta cuando el SLA está vencido o por vencer ---
  function updateSlaBanner(caseItem) {
    const $banner = $('#sla-alert-banner');
    const isVencido = caseItem.sla === 'Vencido';
    const isProximo = caseItem.sla === 'Próximo a vencer';
    const fechaLimite = caseItem.fechaLimiteSla || caseItem.slaExpiradoEl || caseItem.vencimiento || '—';

    if (!isVencido && !isProximo) {
      $banner.addClass('is-hidden');
      return;
    }

    $banner.removeClass('is-hidden');

    if (isVencido) {
      $('#sla-alert-title').text('SLA vencido — Atención urgente requerida');
      $('#sla-alert-message').html(
        'La fecha límite de respuesta fue <strong>' + fechaLimite + '</strong>. Este caso requiere acción inmediata.'
      );
    } else {
      $('#sla-alert-title').text('SLA próximo a vencer — Atención requerida');
      $('#sla-alert-message').html(
        'La fecha límite de respuesta es <strong>' + fechaLimite + '</strong>. Gestione el caso antes del vencimiento.'
      );
    }
  }

  function syncEstadoSelect(caseItem) {
    const slug = (caseItem.estadoSlug || '').replace(/-/g, '_');
    const value = ESTADO_SELECT_MAP[slug] || 'pendiente_info';
    setCustomEstadoValue(value);
  }

  function setCustomEstadoValue(value) {
    const label = ESTADO_SELECT_LABELS[value] || value;
    const badgeClass = ESTADO_CUSTOM_BADGE_CLASS[value] || 'estado-badge--pendiente-info';
    const triggerBadge = document.getElementById('case-estado-trigger-badge');
    const hiddenInput = document.getElementById('case-estado-value');

    if (triggerBadge) {
      triggerBadge.className = 'custom-select-trigger__badge estado-badge ' + badgeClass;
      triggerBadge.textContent = label;
    }

    if (hiddenInput) {
      hiddenInput.value = value;
    }
  }

  function applyEstadoChange(value, label) {
    if (!currentCase) {
      return;
    }

    const resolvedLabel = label || ESTADO_SELECT_LABELS[value] || value;
    setCustomEstadoValue(value);

    const estadoBadge = getEstadoBadge(value, resolvedLabel);
    $('#badge-estado')
      .attr('class', 'case-badge ' + estadoBadge.className)
      .text(resolvedLabel);
    renderEstadoActualBadge(value, resolvedLabel);
    App.showToast('Estado actualizado a ' + resolvedLabel + '.', 'success');
  }

  // --- Selector personalizado de estado del caso ---
  function bindCustomEstadoSelect() {
    const root = document.getElementById('case-estado-custom-select');
    const trigger = document.getElementById('case-estado-trigger');
    const optionsPanel = document.getElementById('case-estado-options');

    if (!root || !trigger || !optionsPanel) {
      return;
    }

    function closeDropdown() {
      root.classList.remove('open');
      optionsPanel.classList.add('hidden');
      trigger.setAttribute('aria-expanded', 'false');
    }

    function openDropdown() {
      root.classList.add('open');
      optionsPanel.classList.remove('hidden');
      trigger.setAttribute('aria-expanded', 'true');
    }

    trigger.addEventListener('click', function (event) {
      event.stopPropagation();
      if (root.classList.contains('open')) {
        closeDropdown();
      } else {
        openDropdown();
      }
    });

    optionsPanel.querySelectorAll('.custom-option-item').forEach(function (optionBtn) {
      optionBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        const value = optionBtn.getAttribute('data-value');
        const badgeEl = optionBtn.querySelector('.estado-badge');
        const label = badgeEl ? badgeEl.textContent.trim() : '';
        applyEstadoChange(value, label);
        closeDropdown();
      });
    });

    document.addEventListener('click', function () {
      if (root.classList.contains('open')) {
        closeDropdown();
      }
    });
  }

  // --- Render principal: cabecera, ficha del asociado y metadatos del caso ---
  function renderCase(caseItem) {
    currentCase = caseItem;

    document.title = caseItem.radicado + ' | Gestión PQRS';
    $('#case-breadcrumb-radicado').text(caseItem.radicado);
    $('#case-radicado').text(caseItem.radicado);

    const estadoBadge = getEstadoBadge(caseItem.estadoSlug, caseItem.estado);
    const tipoClass = TIPO_BADGE_CLASS[caseItem.tipoSlug] || 'case-badge--queja';

    $('#badge-estado')
      .attr('class', 'case-badge ' + estadoBadge.className)
      .text(estadoBadge.label);

    $('#badge-tipo')
      .attr('class', 'case-badge ' + tipoClass)
      .text(caseItem.tipo);

    if (caseItem.sla === 'Vencido') {
      $('#badge-sla').attr('class', 'case-badge case-badge--vencido').text('Vencido');
    } else if (caseItem.sla === 'Próximo a vencer') {
      $('#badge-sla').attr('class', 'case-badge case-badge--vencido').text('Próximo a vencer');
    } else if (caseItem.sla === 'Cerrado') {
      $('#badge-sla').attr('class', 'case-badge case-badge--pendiente').text('Cerrado');
    } else {
      $('#badge-sla').attr('class', 'case-badge case-badge--pendiente').text('En tiempo');
    }

    $('#case-meta').text(
      'Radicado el ' + caseItem.fechaRadicacion + ' · Canal: ' + caseItem.canal
    );

    updateSlaBanner(caseItem);

    $('#info-asociado-nombre').text(caseItem.asociado);
    $('#info-asociado-identificacion').text(
      (caseItem.tipoIdentificacion || 'CC') + ' ' + (caseItem.numeroIdentificacion || '—')
    );
    $('#info-asociado-correo').text(caseItem.correo || '—');
    $('#info-asociado-celular').text(caseItem.celular || '—');
    $('#info-asociado-direccion').text(caseItem.direccion || '—');

    $('#info-caso-servicio').text(caseItem.servicio);
    $('#info-caso-categoria').text(caseItem.categoria);
    $('#info-caso-subcategoria').text(caseItem.subcategoria);
    $('#info-caso-responsable').text(caseItem.responsable || '—');
    $('#sidebar-reassign-responsable').text(caseItem.responsable || 'Sin asignar');
    renderPrioridadBadge(caseItem.prioridad);
    $('#info-caso-sla-aplicado').text(caseItem.slaAplicado || '—');

    renderEstadoActualBadge(caseItem.estadoSlug, caseItem.estado);
    renderEstadoActualPrioridad(caseItem.prioridad);
    $('#estado-actual-responsable').text(caseItem.responsable || '—');
    $('#estado-actual-sla').text(caseItem.slaAplicado || '—');

    $('#info-fecha-limite-sla').text(caseItem.fechaLimiteSla || caseItem.vencimiento || '—');
    $('#info-tipo-causa').text(caseItem.tipoCausa || caseItem.tipo || '—');

    syncEstadoSelect(caseItem);
    updatePrioridadActualLabel(caseItem.prioridad);
    renderManagementSection(caseItem);
    syncAnnulledCaseUI(caseItem);
  }

  // --- Vista de caso no encontrado ---
  function showNotFound() {
    $('#case-detail-content').addClass('is-hidden');
    $('#case-not-found').removeClass('is-hidden');
  }

  // --- Carga inicial: resuelve caso y pinta la vista o estado vacío ---
  function loadCase() {
    Promise.all([fetchInboxCases(), fetchDetailRecords()])
      .then(function (results) {
        const inboxCases = results[0];
        const detailRecords = results[1];
        const inboxRow = resolveInboxCase(inboxCases);

        if (!inboxRow) {
          showNotFound();
          return;
        }

        renderCase(mergeCaseRecord(inboxRow, resolveDetailRecord(inboxRow, detailRecords)));
      })
      .catch(function () {
        showNotFound();
      });
  }

  // --- Inicialización del módulo ---
  function init() {
    App.requireAuth();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'case-detail');

    bindCustomEstadoSelect();
    bindPrioridadModal();
    bindReassignModal();
    bindCloseCaseModal();
    bindAnularCasoModal();
    bindTabs();
    bindCommentsTab();
    bindAttachmentsTab();
    bindHistoryTab();
    bindResponsesTab();
    bindManagementActions();
    loadCase();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
