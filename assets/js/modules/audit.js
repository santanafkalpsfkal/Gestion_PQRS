/**
 * Módulo Auditoría del sistema — componente compacto contraído/expandido.
 */
const AuditModule = (function ($) {
  'use strict';

  const EXPORT_DELAY_MS = 1500;

  const TAB_FILTERS = [
    { key: 'todos', label: 'Todos', showBadge: true },
    { key: 'acciones-usuario', label: 'Acciones de Usuario', showBadge: true },
    { key: 'modificaciones', label: 'Modificaciones', showBadge: true },
    { key: 'accesos', label: 'Accesos', showBadge: true },
    { key: 'cumplimiento', label: 'Cumplimiento', showBadge: true }
  ];

  const STAT_CARDS = [
    {
      key: 'todos',
      label: 'Total Eventos',
      icon: 'bi-activity',
      iconColor: '#1E3A5F',
      iconBg: null
    },
    {
      key: 'criticos',
      label: 'Eventos Críticos',
      icon: 'bi-exclamation-triangle',
      iconColor: '#EF4444',
      iconBg: '#FEF2F2'
    },
    {
      key: 'modificaciones',
      label: 'Modificaciones',
      icon: 'bi-shield',
      iconColor: '#F59E0B',
      iconBg: '#FFFBEB'
    },
    {
      key: 'acciones-usuario',
      label: 'Acciones de Usuario',
      icon: 'bi-check-circle',
      iconColor: '#14B8A6',
      iconBg: '#ECFDF5'
    }
  ];

  const CATEGORY_META = {
    cumplimiento: { label: 'Cumplimiento', badge: 'cumplimiento' },
    modificaciones: { label: 'Modificación de Caso', badge: 'modificacion' },
    accesos: { label: 'Historial de Acceso', badge: 'historial' },
    'acciones-usuario': { label: 'Acción de Usuario', badge: 'accion-usuario' }
  };

  const SEVERITY_META = {
    'audit-info': { label: 'Info', dot: 'info', text: 'info' },
    'audit-alerta': { label: 'Alerta', dot: 'alerta', text: 'alerta' },
    'audit-critico': { label: 'Crítico', dot: 'critico', text: 'critico' }
  };

  const ICON_PRESETS = {
    exportacion: { icon: 'bi-download', color: '#D97706', bg: '#FFF7ED' },
    descarga: { icon: 'bi-download', color: '#D97706', bg: '#FFF7ED' },
    modificacion: { icon: 'bi-arrow-right', color: '#7C3AED', bg: '#F5F3FF' },
    login: { icon: 'bi-box-arrow-in-right', color: '#0F766E', bg: '#ECFEFF' },
    logout: { icon: 'bi-box-arrow-right', color: '#0F766E', bg: '#ECFEFF' },
    reasignacion: { icon: 'bi-arrow-repeat', color: '#7C3AED', bg: '#F5F3FF' },
    consulta: { icon: 'bi-activity', color: '#2563EB', bg: '#EFF6FF' },
    creacion: { icon: 'bi-check-circle', color: '#7C3AED', bg: '#F5F3FF' },
    acceso_denegado: { icon: 'bi-exclamation-triangle', color: '#0F766E', bg: '#ECFEFF' },
    error: { icon: 'bi-exclamation-triangle', color: '#D97706', bg: '#FFF7ED' },
    notificacion: { icon: 'bi-download', color: '#D97706', bg: '#FFF7ED' },
    comentario: { icon: 'bi-activity', color: '#2563EB', bg: '#EFF6FF' },
    validacion: { icon: 'bi-activity', color: '#2563EB', bg: '#EFF6FF' },
    tarea: { icon: 'bi-arrow-repeat', color: '#7C3AED', bg: '#F5F3FF' },
    perfil: { icon: 'bi-box-arrow-in-right', color: '#0F766E', bg: '#ECFEFF' }
  };

  const CATEGORY_ICON_FALLBACK = {
    cumplimiento: { icon: 'bi-download', color: '#D97706', bg: '#FFF7ED' },
    modificaciones: { icon: 'bi-arrow-right', color: '#7C3AED', bg: '#F5F3FF' },
    accesos: { icon: 'bi-box-arrow-in-right', color: '#0F766E', bg: '#ECFEFF' },
    'acciones-usuario': { icon: 'bi-activity', color: '#2563EB', bg: '#EFF6FF' }
  };

  const SEVERITY_FILTER_MAP = {
    info: 'audit-info',
    alerta: 'audit-alerta',
    critico: 'audit-critico'
  };

  const REFERENCE_DATE = new Date('2026-06-15T12:00:00');

  const AUDIT_RECORDS = [
    {
      id: 'aud-001',
      tipo: 'audit-alerta',
      categoria: 'modificaciones',
      accion: 'Modificación de cierre de caso',
      resumen: 'Modificación de cierre de caso FPQRS-2026-04779',
      usuario: 'Rodrigo Esteban Muñoz',
      fecha: '07/05/2026 14:32',
      fechaIso: '2026-05-07',
      ip: '190.24.135.78',
      modulo: 'Gestión de casos',
      accionSlug: 'modificacion',
      moduloSlug: 'casos',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Caso', valor: 'FPQRS-2026-04779' },
          { tipo: 'transicion', etiqueta: 'Estado', anterior: 'En Gestión', nuevo: 'Cerrado' },
          { tipo: 'transicion', etiqueta: 'Tipo de causa', anterior: 'Sin registrar', nuevo: 'Falla en pasarela de pago PSE' },
          { tipo: 'campo', etiqueta: 'Operador responsable', valor: 'Rodrigo Esteban Muñoz' }
        ]
      }
    },
    {
      id: 'aud-002',
      tipo: 'audit-info',
      categoria: 'accesos',
      accion: 'Inicio de sesión exitoso',
      resumen: 'Inicio de sesión exitoso en el portal administrativo',
      usuario: 'Sofía Martínez',
      fecha: '07/05/2026 08:15',
      fechaIso: '2026-05-07',
      ip: '192.168.10.45',
      modulo: 'Autenticación',
      accionSlug: 'login',
      moduloSlug: 'auth',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Evento', valor: 'LOGIN_SUCCESS' },
          { tipo: 'campo', etiqueta: 'Rol', valor: 'Administrador' },
          { tipo: 'campo', etiqueta: 'Navegador / SO', valor: 'Chrome 124 / Windows 11' }
        ]
      }
    },
    {
      id: 'aud-003',
      tipo: 'audit-critico',
      categoria: 'accesos',
      accion: 'Intento de acceso no autorizado',
      resumen: 'Intento de acceso a parametrización sin permisos',
      usuario: 'operador@SCKsystems.com.co',
      fecha: '06/05/2026 22:48',
      fechaIso: '2026-05-06',
      ip: '179.51.118.141',
      modulo: 'Seguridad',
      accionSlug: 'acceso_denegado',
      moduloSlug: 'seguridad',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Recurso solicitado', valor: '/pages/services.html' },
          { tipo: 'campo', etiqueta: 'Rol del intento', valor: 'Operador' },
          { tipo: 'campo', etiqueta: 'Resultado', valor: 'FORBIDDEN' },
          { tipo: 'campo', etiqueta: 'Mensaje', valor: 'No tiene permisos para ingresar a esta sección.' }
        ]
      }
    },
    {
      id: 'aud-004',
      tipo: 'audit-alerta',
      categoria: 'modificaciones',
      accion: 'Reasignación de caso',
      resumen: 'Reasignación de caso FPQRS-2026-04290 a nuevo operador',
      usuario: 'Valentina Ospina Ríos',
      fecha: '06/05/2026 16:20',
      fechaIso: '2026-05-06',
      ip: '190.24.135.92',
      modulo: 'Gestión de casos',
      accionSlug: 'reasignacion',
      moduloSlug: 'casos',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Caso', valor: 'FPQRS-2026-04290' },
          { tipo: 'transicion', etiqueta: 'Responsable', anterior: 'Jorge Iván Castillo', nuevo: 'Rodrigo Esteban Muñoz' },
          { tipo: 'campo', etiqueta: 'Motivo', valor: 'Redistribución de carga operativa' }
        ]
      }
    },
    {
      id: 'aud-005',
      tipo: 'audit-info',
      categoria: 'cumplimiento',
      accion: 'Exportación de auditoría',
      resumen: 'Exportación de registros de auditoría del período mayo 2026',
      usuario: 'Sofía Martínez',
      fecha: '05/05/2026 11:05',
      fechaIso: '2026-05-05',
      ip: '192.168.10.45',
      modulo: 'Auditoría',
      accionSlug: 'exportacion',
      moduloSlug: 'auditoria',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Formato', valor: 'XLSX' },
          { tipo: 'campo', etiqueta: 'Registros exportados', valor: '128' },
          { tipo: 'campo', etiqueta: 'Período', valor: '01/05/2026 — 05/05/2026' }
        ]
      }
    },
    {
      id: 'aud-006',
      tipo: 'audit-alerta',
      categoria: 'modificaciones',
      accion: 'Actualización de parámetro',
      resumen: 'Actualización de prioridad en categoría Pagos PSE',
      usuario: 'Sofía Martínez',
      fecha: '04/05/2026 09:40',
      fechaIso: '2026-05-04',
      ip: '192.168.10.45',
      modulo: 'Parametrización',
      accionSlug: 'modificacion',
      moduloSlug: 'parametrizacion',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Entidad', valor: 'Prioridad por categoría' },
          { tipo: 'campo', etiqueta: 'Categoría', valor: 'Pagos PSE' },
          { tipo: 'transicion', etiqueta: 'Prioridad', anterior: 'Media', nuevo: 'Alta' },
          { tipo: 'transicion', etiqueta: 'SLA', anterior: '24h', nuevo: '4h' }
        ]
      }
    },
    {
      id: 'aud-007',
      tipo: 'audit-critico',
      categoria: 'cumplimiento',
      accion: 'Error en procesamiento',
      resumen: 'Error al sincronizar caso con sistema externo PSE',
      usuario: 'Sistema',
      fecha: '03/05/2026 18:55',
      fechaIso: '2026-05-03',
      ip: '10.0.0.12',
      modulo: 'Integraciones',
      accionSlug: 'error',
      moduloSlug: 'integraciones',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Caso', valor: 'FPQRS-2026-03812' },
          { tipo: 'campo', etiqueta: 'Código de error', valor: 'PSE_TIMEOUT_504' },
          { tipo: 'campo', etiqueta: 'Reintentos', valor: '3' },
          { tipo: 'campo', etiqueta: 'Estado', valor: 'FALLIDO' }
        ]
      }
    },
    {
      id: 'aud-008',
      tipo: 'audit-info',
      categoria: 'acciones-usuario',
      accion: 'Creación de caso por operador',
      resumen: 'Radicación interna de caso FPQRS-2026-04801',
      usuario: 'Valentina Ospina Ríos',
      fecha: '03/05/2026 10:12',
      fechaIso: '2026-05-03',
      ip: '190.24.136.10',
      modulo: 'Gestión de casos',
      accionSlug: 'creacion',
      moduloSlug: 'casos',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Radicado', valor: 'FPQRS-2026-04801' },
          { tipo: 'campo', etiqueta: 'Asociado', valor: 'Jorge Luis Patiño Restrepo' },
          { tipo: 'campo', etiqueta: 'Canal', valor: 'Atención presencial' },
          { tipo: 'campo', etiqueta: 'Tipo', valor: 'Reclamo' }
        ]
      }
    },
    {
      id: 'aud-009',
      tipo: 'audit-info',
      categoria: 'acciones-usuario',
      accion: 'Consulta de caso',
      resumen: 'Consulta de detalle del caso FPQRS-2026-04120',
      usuario: 'Jorge Iván Castillo',
      fecha: '02/05/2026 15:44',
      fechaIso: '2026-05-02',
      ip: '190.24.137.22',
      modulo: 'Gestión de casos',
      accionSlug: 'consulta',
      moduloSlug: 'casos',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Caso', valor: 'FPQRS-2026-04120' },
          { tipo: 'campo', etiqueta: 'Sección', valor: 'Historial y trazabilidad' }
        ]
      }
    },
    {
      id: 'aud-010',
      tipo: 'audit-info',
      categoria: 'cumplimiento',
      accion: 'Descarga de reporte',
      resumen: 'Descarga de reporte operativo de casos abiertos',
      usuario: 'Rodrigo Esteban Muñoz',
      fecha: '02/05/2026 11:30',
      fechaIso: '2026-05-02',
      ip: '190.24.135.78',
      modulo: 'Reportes',
      accionSlug: 'descarga',
      moduloSlug: 'reportes',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Formato', valor: 'PDF' },
          { tipo: 'campo', etiqueta: 'Período', valor: 'Abril 2026' }
        ]
      }
    },
    {
      id: 'aud-011',
      tipo: 'audit-info',
      categoria: 'accesos',
      accion: 'Cierre de sesión',
      resumen: 'Cierre de sesión del portal administrativo',
      usuario: 'Valentina Ospina Ríos',
      fecha: '01/05/2026 18:02',
      fechaIso: '2026-05-01',
      ip: '190.24.136.10',
      modulo: 'Autenticación',
      accionSlug: 'logout',
      moduloSlug: 'auth',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Evento', valor: 'LOGOUT' },
          { tipo: 'campo', etiqueta: 'Duración de sesión', valor: '6h 14m' }
        ]
      }
    },
    {
      id: 'aud-012',
      tipo: 'audit-info',
      categoria: 'acciones-usuario',
      accion: 'Comentario en caso',
      resumen: 'Registro de comentario interno en caso FPQRS-2026-03988',
      usuario: 'Jorge Iván Castillo',
      fecha: '01/05/2026 14:18',
      fechaIso: '2026-05-01',
      ip: '190.24.137.22',
      modulo: 'Gestión de casos',
      accionSlug: 'comentario',
      moduloSlug: 'casos',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Caso', valor: 'FPQRS-2026-03988' },
          { tipo: 'campo', etiqueta: 'Visibilidad', valor: 'Interno' }
        ]
      }
    },
    {
      id: 'aud-013',
      tipo: 'audit-info',
      categoria: 'cumplimiento',
      accion: 'Notificación enviada',
      resumen: 'Envío de notificación al asociado sobre caso FPQRS-2026-03745',
      usuario: 'Sofía Martínez',
      fecha: '30/04/2026 10:55',
      fechaIso: '2026-04-30',
      ip: '192.168.10.45',
      modulo: 'Notificaciones',
      accionSlug: 'notificacion',
      moduloSlug: 'notificaciones',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Canal', valor: 'Correo electrónico' },
          { tipo: 'campo', etiqueta: 'Plantilla', valor: 'ACTUALIZACION_CASO' }
        ]
      }
    },
    {
      id: 'aud-014',
      tipo: 'audit-info',
      categoria: 'acciones-usuario',
      accion: 'Validación de documento',
      resumen: 'Validación de documento de identidad en radicación FPQRS-2026-04801',
      usuario: 'Valentina Ospina Ríos',
      fecha: '30/04/2026 09:12',
      fechaIso: '2026-04-30',
      ip: '190.24.136.10',
      modulo: 'Gestión de casos',
      accionSlug: 'validacion',
      moduloSlug: 'casos',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Documento', valor: 'CC 1.023.456.789' },
          { tipo: 'campo', etiqueta: 'Resultado', valor: 'Válido' }
        ]
      }
    },
    {
      id: 'aud-015',
      tipo: 'audit-info',
      categoria: 'modificaciones',
      accion: 'Asignación de tarea',
      resumen: 'Asignación de tarea de seguimiento en caso FPQRS-2026-03610',
      usuario: 'Rodrigo Esteban Muñoz',
      fecha: '29/04/2026 16:40',
      fechaIso: '2026-04-29',
      ip: '190.24.135.78',
      modulo: 'Gestión de casos',
      accionSlug: 'tarea',
      moduloSlug: 'casos',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Caso', valor: 'FPQRS-2026-03610' },
          { tipo: 'campo', etiqueta: 'Tarea', valor: 'Contactar asociado' }
        ]
      }
    },
    {
      id: 'aud-016',
      tipo: 'audit-info',
      categoria: 'accesos',
      accion: 'Visualización de historial',
      resumen: 'Consulta de historial de auditoría del caso FPQRS-2026-04779',
      usuario: 'Sofía Martínez',
      fecha: '29/04/2026 08:25',
      fechaIso: '2026-04-29',
      ip: '192.168.10.45',
      modulo: 'Auditoría',
      accionSlug: 'consulta',
      moduloSlug: 'auditoria',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Caso', valor: 'FPQRS-2026-04779' },
          { tipo: 'campo', etiqueta: 'Eventos consultados', valor: '6' }
        ]
      }
    },
    {
      id: 'aud-017',
      tipo: 'audit-info',
      categoria: 'accesos',
      accion: 'Actualización de perfil',
      resumen: 'Actualización de datos de contacto del operador',
      usuario: 'Jorge Iván Castillo',
      fecha: '28/04/2026 13:08',
      fechaIso: '2026-04-28',
      ip: '190.24.137.22',
      modulo: 'Usuarios',
      accionSlug: 'perfil',
      moduloSlug: 'usuarios',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Campo modificado', valor: 'Teléfono corporativo' },
          { tipo: 'transicion', etiqueta: 'Valor', anterior: '300 111 2233', nuevo: '300 555 8899' }
        ]
      }
    },
    {
      id: 'aud-018',
      tipo: 'audit-alerta',
      categoria: 'modificaciones',
      accion: 'Cambio de SLA',
      resumen: 'Cambio de SLA en categoría Transferencias ACH',
      usuario: 'Sofía Martínez',
      fecha: '28/04/2026 10:00',
      fechaIso: '2026-04-28',
      ip: '192.168.10.45',
      modulo: 'Parametrización',
      accionSlug: 'modificacion',
      moduloSlug: 'parametrizacion',
      vista: {
        bloques: [
          { tipo: 'campo', etiqueta: 'Categoría', valor: 'Transferencias ACH' },
          { tipo: 'transicion', etiqueta: 'SLA', anterior: '48h', nuevo: '24h' }
        ]
      }
    }
  ];

  let activeTabFilter = 'todos';
  let filteredRecords = AUDIT_RECORDS.slice();

  function getSearchBlob(record) {
    const bloques = (record.vista && record.vista.bloques) || [];
    const bloqueText = bloques.map(function (bloque) {
      if (bloque.tipo === 'transicion') {
        return bloque.etiqueta + ' ' + bloque.anterior + ' ' + bloque.nuevo;
      }
      return bloque.etiqueta + ' ' + bloque.valor;
    }).join(' ');

    const categoryMeta = CATEGORY_META[record.categoria] || { label: record.categoria };

    return [
      record.resumen,
      record.usuario,
      record.accion,
      record.modulo,
      categoryMeta.label,
      getAffectedObject(record),
      bloqueText
    ].join(' ').toLowerCase();
  }

  function getCategoryMeta(record) {
    return CATEGORY_META[record.categoria] || {
      label: record.categoria,
      badge: 'accion-usuario'
    };
  }

  function getSeverityMeta(record) {
    return SEVERITY_META[record.tipo] || SEVERITY_META['audit-info'];
  }

  function hexToRgba(hex, alpha) {
    const normalized = String(hex).replace('#', '');
    const r = parseInt(normalized.substring(0, 2), 16);
    const g = parseInt(normalized.substring(2, 4), 16);
    const b = parseInt(normalized.substring(4, 6), 16);
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  function getIconMeta(record) {
    const resumenLower = String(record.resumen || '').toLowerCase();

    if (resumenLower.indexOf('sla') !== -1) {
      return { icon: 'bi-exclamation-triangle', color: '#D97706', bg: '#FFF7ED' };
    }
    if (resumenLower.indexOf('cierre') !== -1) {
      return { icon: 'bi-check-circle', color: '#7C3AED', bg: '#F5F3FF' };
    }

    return ICON_PRESETS[record.accionSlug] || CATEGORY_ICON_FALLBACK[record.categoria] || {
      icon: 'bi-activity',
      color: '#2563EB',
      bg: '#EFF6FF'
    };
  }

  function getAffectedObject(record) {
    const bloques = (record.vista && record.vista.bloques) || [];
    const caso = bloques.find(function (bloque) {
      return bloque.etiqueta === 'Caso' || bloque.etiqueta === 'Radicado';
    });
    if (caso) {
      return caso.valor;
    }

    const periodo = bloques.find(function (bloque) {
      return bloque.etiqueta === 'Período';
    });
    if (periodo) {
      return 'Reporte ' + periodo.valor;
    }

    const recurso = bloques.find(function (bloque) {
      return bloque.etiqueta === 'Recurso solicitado';
    });
    if (recurso) {
      return recurso.valor;
    }

    return record.modulo;
  }

  function getObjectIcon(record) {
    if (record.categoria === 'accesos' || record.moduloSlug === 'auth' || record.moduloSlug === 'seguridad') {
      return 'bi-lock';
    }
    if (record.moduloSlug === 'casos') {
      return 'bi-folder';
    }
    if (record.accionSlug === 'exportacion' || record.accionSlug === 'descarga' || record.accionSlug === 'notificacion') {
      return 'bi-file-text';
    }
    return 'bi-file-text';
  }

  function formatExactDateTime(record) {
    const parts = String(record.fecha).split(' ');
    if (parts.length < 2) {
      return record.fecha;
    }
    const time = parts[1].length === 5 ? parts[1] + ':00' : parts[1];
    return parts[0] + ', ' + time;
  }

  function getRelativeTime(record) {
    const eventDate = new Date(record.fechaIso + 'T12:00:00');
    const diffMs = REFERENCE_DATE.getTime() - eventDate.getTime();
    const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

    if (diffDays === 0) {
      return 'hoy';
    }
    if (diffDays === 1) {
      return 'hace 1d';
    }
    return 'hace ' + diffDays + 'd';
  }

  function getEventDetail(record) {
    const bloques = (record.vista && record.vista.bloques) || [];
    if (!bloques.length) {
      return record.accion;
    }

    return bloques.map(function (bloque) {
      if (bloque.tipo === 'transicion') {
        return bloque.etiqueta + ': ' + bloque.anterior + ' → ' + bloque.nuevo;
      }
      return bloque.etiqueta + ': ' + bloque.valor;
    }).join('. ') + '.';
  }

  function formatEventId(id) {
    return String(id).replace(/^aud-/i, 'AUD-').toUpperCase();
  }

  function renderGridField(label, value) {
    return (
      '<div class="audit-card__field">' +
        '<span class="audit-card__field-label">' + escapeHtml(label) + '</span>' +
        '<span class="audit-card__field-value">' + escapeHtml(value) + '</span>' +
      '</div>'
    );
  }

  function renderizarDetalleExpandido(data) {
    const exactDate = formatExactDateTime(data);
    const affectedObject = getAffectedObject(data);
    const detail = getEventDetail(data);

    return (
      '<div class="audit-card__grid">' +
        renderGridField('Actor', data.usuario) +
        renderGridField('Objeto afectado', affectedObject) +
        renderGridField('Dirección IP', data.ip) +
        renderGridField('Fecha y hora exacta', exactDate) +
      '</div>' +
      '<p class="audit-card__detail">' +
        '<span class="audit-card__detail-label">Detalle:</span> ' +
        '<span class="audit-card__detail-text">' + escapeHtml(detail) + '</span>' +
      '</p>' +
      '<p class="audit-card__event-id">' +
        '<span class="audit-card__event-id-label">ID Evento:</span> ' +
        '<span class="audit-card__event-id-value">' + escapeHtml(formatEventId(data.id)) + '</span>' +
      '</p>'
    );
  }

  function renderizarCard(data) {
    const collapseId = 'audit-collapse-' + data.id;
    const categoryMeta = getCategoryMeta(data);
    const severityMeta = getSeverityMeta(data);
    const iconMeta = getIconMeta(data);
    const objectIcon = getObjectIcon(data);
    const affectedObject = getAffectedObject(data);
    const relativeTime = getRelativeTime(data);
    const exactDate = formatExactDateTime(data);
    const iconBorder = hexToRgba(iconMeta.color, 0.35);
    const iconStyle = ' style="color:' + iconMeta.color + ';background-color:' + iconMeta.bg +
      ';border-color:' + iconBorder + ';"';

    return (
      '<article class="audit-card audit-card--' + severityMeta.dot + '" data-audit-id="' + data.id + '" role="listitem">' +
        '<button' +
          ' type="button"' +
          ' class="audit-card__toggle collapsed"' +
          ' data-bs-toggle="collapse"' +
          ' data-bs-target="#' + collapseId + '"' +
          ' aria-expanded="false"' +
          ' aria-controls="' + collapseId + '"' +
        '>' +
          '<span class="audit-card__header">' +
            '<span class="audit-card__lead">' +
              '<span class="audit-card__severity-dot audit-card__severity-dot--' + severityMeta.dot + '" aria-hidden="true"></span>' +
              '<span class="audit-card__icon"' + iconStyle + '>' +
                '<i class="bi ' + iconMeta.icon + '" aria-hidden="true"></i>' +
              '</span>' +
              '<span class="audit-card__main">' +
                '<span class="audit-card__title">' + escapeHtml(data.resumen) + '</span>' +
                '<span class="audit-card__meta-row">' +
                  '<span class="audit-card__category audit-card__category--' + categoryMeta.badge + '">' +
                    escapeHtml(categoryMeta.label) +
                  '</span>' +
                  '<span class="audit-card__severity-label audit-card__severity-label--' + severityMeta.text + '">' +
                    escapeHtml(severityMeta.label) +
                  '</span>' +
                '</span>' +
                '<span class="audit-card__actors">' +
                  '<span class="audit-card__actor">' +
                    '<i class="bi bi-person" aria-hidden="true"></i>' +
                    escapeHtml(data.usuario) +
                  '</span>' +
                  '<span class="audit-card__object">' +
                    '<i class="bi ' + objectIcon + '" aria-hidden="true"></i>' +
                    escapeHtml(affectedObject) +
                  '</span>' +
                '</span>' +
              '</span>' +
            '</span>' +
            '<span class="audit-card__datetime">' +
              '<span class="audit-card__relative">' + escapeHtml(relativeTime) + '</span>' +
              '<time class="audit-card__exact" datetime="' + escapeHtml(data.fechaIso) + '">' +
                escapeHtml(exactDate) +
              '</time>' +
            '</span>' +
          '</span>' +
        '</button>' +
        '<div id="' + collapseId + '" class="collapse audit-card__collapse">' +
          '<div class="audit-card__body">' +
            renderizarDetalleExpandido(data) +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) {
      return '—';
    }
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function countByCategory(records) {
    const counts = { todos: records.length };
    records.forEach(function (record) {
      counts[record.categoria] = (counts[record.categoria] || 0) + 1;
    });
    return counts;
  }

  function countByTipo(records) {
    const counts = { info: 0, alerta: 0, critico: 0 };
    records.forEach(function (record) {
      if (record.tipo === 'audit-info') {
        counts.info += 1;
      } else if (record.tipo === 'audit-alerta') {
        counts.alerta += 1;
      } else if (record.tipo === 'audit-critico') {
        counts.critico += 1;
      }
    });
    return counts;
  }

  function buildStatCardCounts(records) {
    const categoryCounts = countByCategory(records);
    const tipoCounts = countByTipo(records);

    return {
      todos: records.length,
      criticos: tipoCounts.critico,
      modificaciones: categoryCounts.modificaciones || 0,
      'acciones-usuario': categoryCounts['acciones-usuario'] || 0
    };
  }

  function renderSummaryCards(counts) {
    const cardsHtml = STAT_CARDS.map(function (card) {
      const value = counts[card.key] || 0;
      const iconWrapClass = card.iconBg ? ' audit-stat-card__icon-wrap--filled' : '';
      const iconWrapStyle = card.iconBg
        ? ' style="background-color:' + card.iconBg + ';"'
        : '';

      return (
        '<article class="audit-stat-card">' +
          '<div class="audit-stat-card__icon-wrap' + iconWrapClass + '"' + iconWrapStyle + '>' +
            '<i class="bi ' + card.icon + '" style="color:' + card.iconColor + ';" aria-hidden="true"></i>' +
          '</div>' +
          '<div class="audit-stat-card__content">' +
            '<p class="audit-stat-card__value">' + value + '</p>' +
            '<p class="audit-stat-card__label">' + escapeHtml(card.label) + '</p>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    $('#audit-summary-cards').html(cardsHtml);
  }

  function renderTabs(counts) {
    const $container = $('#audit-tabs');
    $container.empty();

    TAB_FILTERS.forEach(function (tab) {
      const isActive = activeTabFilter === tab.key;
      const count = counts[tab.key] || 0;
      const badgeHtml = tab.showBadge
        ? '<span class="audit-tab__badge">' + count + '</span>'
        : '';

      $container.append(
        '<button type="button" class="audit-tab' + (isActive ? ' is-active' : '') + '" ' +
          'data-audit-tab="' + tab.key + '" role="tab" aria-selected="' + String(isActive) + '">' +
          '<span class="audit-tab__label">' + escapeHtml(tab.label) + '</span>' +
          badgeHtml +
        '</button>'
      );
    });
  }

  function renderStatusBar(filteredCount, totalCount, tipoCounts) {
    const showingText = 'Mostrando ' + filteredCount + ' de ' + totalCount + ' eventos';

    $('#audit-status-bar').html(
      '<p class="audit-status-bar__text">' + showingText + '</p>' +
      '<div class="audit-legend">' +
        '<span class="audit-legend__item">' +
          '<span class="audit-dot audit-dot--info" aria-hidden="true"></span>' +
          'Info: ' + tipoCounts.info +
        '</span>' +
        '<span class="audit-legend__item">' +
          '<span class="audit-dot audit-dot--alerta" aria-hidden="true"></span>' +
          'Alerta: ' + tipoCounts.alerta +
        '</span>' +
        '<span class="audit-legend__item">' +
          '<span class="audit-dot audit-dot--critico" aria-hidden="true"></span>' +
          'Crítico: ' + tipoCounts.critico +
        '</span>' +
      '</div>'
    );
  }

  function populateFilterOptions() {
    const actores = [];

    AUDIT_RECORDS.forEach(function (record) {
      if (actores.indexOf(record.usuario) === -1) {
        actores.push(record.usuario);
      }
    });

    actores.sort().forEach(function (actor) {
      $('#filter-actor').append('<option value="' + escapeHtml(actor) + '">' + escapeHtml(actor) + '</option>');
    });
  }

  function applyFilters() {
    const actor = $('#filter-actor').val();
    const severidad = $('#filter-severidad').val();
    const fechaDesde = $('#filter-fecha-desde').val();
    const fechaHasta = $('#filter-fecha-hasta').val();

    const search = $('#audit-search').val().toLowerCase().trim();

    filteredRecords = AUDIT_RECORDS.filter(function (record) {
      const matchesTab = activeTabFilter === 'todos' || record.categoria === activeTabFilter;
      const matchesActor = actor === 'todos' || record.usuario === actor;
      const matchesSeveridad = severidad === 'todos' || record.tipo === SEVERITY_FILTER_MAP[severidad];
      const matchesSearch = !search || getSearchBlob(record).indexOf(search) !== -1;

      let matchesFecha = true;
      if (fechaDesde && record.fechaIso < fechaDesde) {
        matchesFecha = false;
      }
      if (fechaHasta && record.fechaIso > fechaHasta) {
        matchesFecha = false;
      }

      return matchesTab && matchesActor && matchesSeveridad && matchesSearch && matchesFecha;
    });

    renderAuditList();
  }

  function renderAuditList() {
    const $list = $('#audit-list');
    const count = filteredRecords.length;
    const tabCounts = countByCategory(AUDIT_RECORDS);
    const statCounts = buildStatCardCounts(filteredRecords);
    const tipoCounts = countByTipo(filteredRecords);
    const tabTotal = activeTabFilter === 'todos'
      ? AUDIT_RECORDS.length
      : (tabCounts[activeTabFilter] || 0);

    renderSummaryCards(statCounts);
    renderTabs(tabCounts);
    renderStatusBar(count, tabTotal, tipoCounts);

    if (!count) {
      $list.empty();
      $('#audit-list-empty').removeClass('d-none');
      return;
    }

    $('#audit-list-empty').addClass('d-none');
    $list.html(filteredRecords.map(renderizarCard).join(''));
  }

  function handleExport() {
    App.showToast('Generando archivo CSV de auditoría...', 'info');

    window.setTimeout(function () {
      App.showToast('Archivo CSV descargado exitosamente.', 'success');
    }, EXPORT_DELAY_MS);
  }

  function bindEvents() {
    $('#btn-audit-export').on('click', handleExport);

    $('#panel-filtros')
      .on('show.bs.collapse', function () {
        $('#btn-audit-filtros').addClass('is-active').attr('aria-expanded', 'true');
      })
      .on('hide.bs.collapse', function () {
        $('#btn-audit-filtros').removeClass('is-active').attr('aria-expanded', 'false');
      });

    $('#filter-actor, #filter-severidad, #filter-fecha-desde, #filter-fecha-hasta')
      .on('change', applyFilters);

    $('#audit-search').on('input', applyFilters);

    $(document).on('click', '.audit-tab', function () {
      activeTabFilter = $(this).data('audit-tab');
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Sidebar.mount('#sidebar-container', 'audit');
    Navbar.mount('#navbar-container');

    populateFilterOptions();
    renderAuditList();
    bindEvents();
  }

  $(document).ready(init);

  return { init: init, renderizarCard: renderizarCard };
})(jQuery);
