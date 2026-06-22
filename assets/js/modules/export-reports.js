/**
 * Módulo Exportación de Reportes — Bandeja, Detalle de Caso y Auditoría.
 */
const ExportReportsModule = (function ($) {
  'use strict';

  const EXPORT_DELAY_MS = 1200;
  const MARCA = 'Gestión PQRS';

  // --- Pestañas disponibles y formatos de exportación ---
  const TABS = [
    {
      key: 'inbox',
      icon: 'bi-inbox',
      title: 'Bandeja de Casos',
      description: 'Exporta resultados filtrados de la bandeja de casos FPQRS'
    },
    {
      key: 'detail',
      icon: 'bi-eye',
      title: 'Detalle de Caso',
      description: 'Exporta el expediente completo de un caso con su línea de tiempo'
    },
    {
      key: 'audit',
      icon: 'bi-shield-check',
      title: 'Auditoría y Trazabilidad',
      description: 'Exporta el registro de auditoría con filtros aplicados'
    }
  ];

  const FORMATOS = [
    { key: 'csv', label: 'CSV', description: 'Texto separado por comas, compatible con Excel', icon: 'bi-filetype-csv', color: '#3B82F6' },
    { key: 'excel', label: 'Excel (.xlsx)', description: 'Hoja de cálculo con formato y colores', icon: 'bi-file-earmark-spreadsheet', color: '#22C55E' },
    { key: 'pdf', label: 'PDF', description: 'Reporte formateado con marca institucional', icon: 'bi-file-earmark-pdf', color: '#EF4444' }
  ];

  // --- Contenido estático de demo: filtros, vistas previas y catálogos ---
  const EXPORT_CONTENT = {
    pagina: 'Exportación de Reportes',
    fecha_datos: '07/05/2026',
    modulos: {
      bandeja_casos: {
        titulo: 'Filtros de Bandeja',
        total: 205,
        resumen_tipo: 'Bandeja de Casos',
        filtros: {
          fecha_desde: '',
          fecha_hasta: '',
          servicio: 'todos',
          grupo_area: 'todos',
          estado: 'todos',
          prioridad: 'todos',
          operador: 'todos',
          tipo: 'todos',
          sla: 'todos',
          canal: 'todos'
        },
        opciones: {
          servicio: ['Todos', 'Crédito', 'Atención al Asociado', 'Canales Digitales', 'Pagos y Transferencias'],
          grupo_area: ['Todos', 'Cartera y Crédito', 'Servicio al Asociado', 'Operaciones Financieras', 'Red de Oficinas', 'Tecnología e Innovación'],
          estado: ['Todos', 'Radicado', 'Asignado', 'En Gestión', 'Pendiente de Información', 'Cerrado', 'Respondido'],
          prioridad: ['Todos', 'Baja', 'Normal', 'Alta', 'Crítica'],
          operador: ['Todos', 'Carlos Andrés', 'Marcela Suárez', 'Valentina Ospina', 'Rodrigo Esteban'],
          tipo: ['Todos', 'Felicitación', 'Petición', 'Queja', 'Reclamo', 'Sugerencia'],
          sla: ['Todos los casos', 'Cumplido', 'En Riesgo', 'Vencido'],
          canal: ['Todos', 'Portal Web', 'Presencial', 'App Móvil', 'Correo Electrónico']
        },
        vista_previa: {
          titulo: 'Vista previa — 205 casos',
          badge: 'Primeros 10',
          columnas: ['Radicado', 'Servicio', 'Tipo', 'Estado', 'Grupo/Área', 'SLA'],
          filas: [
            {
              radicado: 'FPQRS-2026-04782',
              servicio: 'Crédito',
              tipo: 'Reclamo',
              estado: 'En Gestión',
              grupo: 'Cartera y Crédito',
              sla: 'Vencido'
            },
            {
              radicado: 'FPQRS-2026-04783',
              servicio: 'Crédito',
              tipo: 'Petición',
              estado: 'Asignado',
              grupo: 'Cartera y Crédito',
              sla: 'Cumplido'
            },
            {
              radicado: 'FPQRS-2026-04779',
              servicio: 'Pagos y Transferencias',
              tipo: 'Queja',
              estado: 'Pendiente de Información',
              grupo: 'Operaciones Financieras',
              sla: 'Vencido'
            },
            {
              radicado: 'FPQRS-2026-04771',
              servicio: 'Pagos y Transferencias',
              tipo: 'Reclamo',
              estado: 'Respondido',
              grupo: 'Operaciones Financieras',
              sla: 'Vencido'
            },
            {
              radicado: 'FPQRS-2026-04765',
              servicio: 'Atención al Asociado',
              tipo: 'Queja',
              estado: 'Cerrado',
              grupo: 'Red de Oficinas',
              sla: 'Vencido'
            },
            {
              radicado: 'FPQRS-2026-04760',
              servicio: 'Canales Digitales',
              tipo: 'Sugerencia',
              estado: 'Radicado',
              grupo: 'Tecnología e Innovación',
              sla: 'Cumplido'
            }
          ]
        }
      },
      detalle_caso: {
        titulo: 'Seleccionar Caso',
        resumen_tipo: 'Detalle de Caso',
        casos: [
          {
            radicado: 'FPQRS-2026-04782',
            tipo: 'Reclamo',
            estado: 'En Gestión',
            responsable: 'Carlos Andrés',
            prioridad: 'Alta',
            canal: 'Portal Web',
            fecha_radicado: '05/05/2026',
            limite_sla: '06/05/2026',
            sla: '24h'
          },
          {
            radicado: 'FPQRS-2026-04783',
            tipo: 'Petición',
            estado: 'Asignado',
            responsable: 'Carlos Andrés',
            prioridad: 'Normal',
            canal: 'Portal Web',
            fecha_radicado: '05/05/2026',
            limite_sla: '08/05/2026',
            sla: '48h'
          },
          {
            radicado: 'FPQRS-2026-04758',
            tipo: 'Felicitación',
            estado: 'Cerrado',
            responsable: 'Valentina Ospina',
            prioridad: 'Baja',
            canal: 'Presencial',
            fecha_radicado: '07/05/2026',
            limite_sla: '09/05/2026',
            sla: 'Cerrado'
          }
        ],
        caso_activo: 'FPQRS-2026-04782',
        incluye: [
          { key: 'datos_caso', label: 'Datos del caso', checked: true },
          { key: 'datos_asociado', label: 'Datos del asociado', checked: true },
          { key: 'descripcion', label: 'Descripción', checked: true },
          { key: 'linea_tiempo', label: 'Línea de tiempo', checked: true },
          { key: 'reasignaciones', label: 'Reasignaciones', checked: false },
          { key: 'cambios_prioridad', label: 'Cambios de prioridad', checked: false },
          { key: 'comentarios', label: 'Comentarios', checked: false },
          { key: 'adjuntos', label: 'Adjuntos', checked: false }
        ]
      },
      auditoria_trazabilidad: {
        titulo: 'Filtros de Auditoría',
        total_eventos: 18,
        resumen_tipo: 'Auditoría y Trazabilidad',
        filtros: {
          fecha_desde: '',
          fecha_hasta: '',
          categoria: 'todos',
          severidad: 'todos',
          busqueda: ''
        },
        opciones: {
          categoria: ['Todas las categorías', 'Cumplimiento', 'Modificación de Caso', 'Historial de Acceso', 'Acción de Usuario'],
          severidad: ['Todas', 'Info', 'Alerta', 'Crítico']
        },
        vista_previa: {
          titulo: 'Vista previa — 18 eventos',
          badge: 'Primeros 8',
          columnas: ['Fecha/Hora', 'Categoría', 'Acción', 'Actor', 'Severidad'],
          filas: [
            {
              fecha: '7/5, 03:41',
              categoria: 'Cumplimiento',
              accion: 'Exportación de reporte de cumplimiento',
              actor: 'Álvaro Hernán',
              severidad: 'Info'
            },
            {
              fecha: '7/5, 03:35',
              categoria: 'Modificación de Caso',
              accion: 'Cambio de prioridad de caso',
              actor: 'Valentina Ospina',
              severidad: 'Alerta'
            },
            {
              fecha: '7/5, 03:28',
              categoria: 'Historial de Acceso',
              accion: 'Inicio de sesión',
              actor: 'Natalia Johanna',
              severidad: 'Info'
            },
            {
              fecha: '7/5, 03:15',
              categoria: 'Modificación de Caso',
              accion: 'Reasignación de caso',
              actor: 'Jorge Iván',
              severidad: 'Info'
            },
            {
              fecha: '7/5, 02:58',
              categoria: 'Acción de Usuario',
              accion: 'Consulta de expediente de caso',
              actor: 'Yolanda Beatriz',
              severidad: 'Info'
            },
            {
              fecha: '7/5, 02:44',
              categoria: 'Cumplimiento',
              accion: 'Vencimiento de SLA detectado',
              actor: 'Sistema Automático',
              severidad: 'Crítico'
            },
            {
              fecha: '7/5, 02:30',
              categoria: 'Modificación de Caso',
              accion: 'Cambio de estado de caso',
              actor: 'Luisa Fernanda',
              severidad: 'Info'
            },
            {
              fecha: '7/5, 02:15',
              categoria: 'Historial de Acceso',
              accion: 'Acceso a módulo de parametrización',
              actor: 'Gustavo Adolfo',
              severidad: 'Info'
            }
          ]
        }
      }
    }
  };

  const SLA_STYLES = {
    Cumplido: { bg: '#DCFCE7', color: '#22C55E' },
    'En Riesgo': { bg: '#FEF9C3', color: '#FACC15' },
    Vencido: { bg: '#FEE2E2', color: '#EF4444' }
  };

  const INBOX_FILTER_ICONS = {
    'export-inbox-fecha-desde': 'bi-calendar3',
    'export-inbox-fecha-hasta': 'bi-calendar3',
    'export-inbox-servicio': 'bi-tag',
    'export-inbox-grupo': 'bi-building',
    'export-inbox-estado': 'bi-gear',
    'export-inbox-prioridad': 'bi-lightning',
    'export-inbox-operador': 'bi-person',
    'export-inbox-tipo': 'bi-folder',
    'export-inbox-sla': 'bi-clock',
    'export-inbox-canal': 'bi-globe'
  };

  const AUDIT_FILTER_ICONS = {
    'export-audit-fecha-desde': 'bi-calendar3',
    'export-audit-fecha-hasta': 'bi-calendar3',
    'export-audit-categoria': 'bi-tag',
    'export-audit-severidad': 'bi-exclamation-triangle',
    'export-audit-busqueda': 'bi-search'
  };

  const SEVERITY_STYLES = {
    Info: { bg: '#DBEAFE', color: '#3B82F6' },
    Alerta: { bg: '#FEF9C3', color: '#FACC15' },
    Crítico: { bg: '#FEE2E2', color: '#EF4444' }
  };

  const PRIORITY_STYLES = {
    Alta: '#EF4444',
    Crítica: '#EF4444',
    Normal: '#334155',
    Baja: '#334155'
  };

  const ESTADO_STYLES = {
    'En Gestión': { bg: '#DBEAFE', color: '#1E40AF' },
    Asignado: { bg: '#DBEAFE', color: '#1E40AF' },
    Radicado: { bg: '#E0E7FF', color: '#4338CA' },
    Cerrado: { bg: '#F1F5F9', color: '#475569' },
    Respondido: { bg: '#DCFCE7', color: '#16A34A' },
    'Pendiente de Información': { bg: '#FEF9C3', color: '#CA8A04' }
  };

  const TIPO_STYLE = { bg: '#F1F5F9', color: '#334155' };

  // --- Estado de la UI: pestaña, formato y caso activo ---
  let activeTab = 'inbox';
  let activeFormat = 'excel';
  let activeCaseRadicado = EXPORT_CONTENT.modulos.detalle_caso.caso_activo;

  // --- Utilidades de formato y resumen dinámico ---
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getFormatLabel(key) {
    if (key === 'excel') {
      return 'EXCEL (.XLS)';
    }
    const format = FORMATOS.find(function (item) {
      return item.key === key;
    });
    return format ? format.label.toUpperCase() : 'CSV';
  }

  function getActiveSummaryMeta() {
    if (activeTab === 'inbox') {
      const meta = EXPORT_CONTENT.modulos.bandeja_casos;
      return {
        tipo: meta.resumen_tipo,
        registros: meta.total + ' registros',
        buttonText: 'Exportar ' + meta.total + ' registros'
      };
    }

    if (activeTab === 'detail') {
      return {
        tipo: EXPORT_CONTENT.modulos.detalle_caso.resumen_tipo,
        registros: '1 expediente',
        buttonText: 'Exportar 1 expediente'
      };
    }

    const auditCount = filterAuditRows().length;
    return {
      tipo: EXPORT_CONTENT.modulos.auditoria_trazabilidad.resumen_tipo,
      registros: auditCount + ' eventos',
      buttonText: 'Exportar ' + auditCount + ' eventos'
    };
  }

  // --- Badges de SLA y severidad en tablas de vista previa ---
  function renderSlaBadge(sla) {
    const style = SLA_STYLES[sla] || SLA_STYLES.Cumplido;
    return (
      '<span class="export-sla-badge" style="background:' + style.bg + ';color:' + style.color + ';">' +
        escapeHtml(sla) +
      '</span>'
    );
  }

  function renderSeverityBadge(severidad) {
    const style = SEVERITY_STYLES[severidad] || SEVERITY_STYLES.Info;
    return (
      '<span class="export-severity-badge" style="background:' + style.bg + ';color:' + style.color + ';">' +
        escapeHtml(severidad) +
      '</span>'
    );
  }

  // --- Campos de filtro reutilizables (bandeja y auditoría) ---
  function buildInboxFilterField(id, label, type, options, value, allValue) {
    const defaultAllValue = allValue || 'todos';
    const iconClass = INBOX_FILTER_ICONS[id] || 'bi-sliders';

    if (type === 'date') {
      return (
        '<div class="export-filter-field" data-export-filter-field="' + escapeHtml(id) + '">' +
          '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
          '<div class="export-filter-control">' +
            '<i class="bi ' + escapeHtml(iconClass) + ' export-filter-control__icon" aria-hidden="true"></i>' +
            '<input type="date" class="export-date-input export-filter-control__input" id="' + escapeHtml(id) + '" value="' + escapeHtml(value) + '">' +
          '</div>' +
        '</div>'
      );
    }

    const optionsHtml = (options || []).map(function (option, index) {
      const optionValue = index === 0 ? defaultAllValue : option;
      const isSelected = value === optionValue || (index === 0 && !value);
      return (
        '<option value="' + escapeHtml(optionValue) + '"' + (isSelected ? ' selected' : '') + '>' +
          escapeHtml(option) +
        '</option>'
      );
    }).join('');

    return (
      '<div class="export-filter-field" data-export-filter-field="' + escapeHtml(id) + '">' +
        '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
        '<div class="export-filter-control">' +
          '<i class="bi ' + escapeHtml(iconClass) + ' export-filter-control__icon" aria-hidden="true"></i>' +
          '<select class="export-select export-filter-control__input" id="' + escapeHtml(id) + '">' + optionsHtml + '</select>' +
        '</div>' +
      '</div>'
    );
  }

  function updateInboxFilterActiveState($field) {
    const $control = $field.find('.export-filter-control');
    const $input = $field.find('.export-filter-control__input');
    const value = $input.val();
    const fieldId = $field.data('export-filter-field');
    const isSlaField = fieldId === 'export-inbox-sla';
    const isDefault = !value || value === 'todos' || value === 'todas' || (isSlaField && value === 'todos');
    $control.toggleClass('is-active', !isDefault || $input.is(':focus'));
  }

  function bindInboxFilterStates() {
    $('#export-inbox-filters .export-filter-control__input').each(function () {
      updateInboxFilterActiveState($(this).closest('.export-filter-field'));
    });
  }

  function buildAuditFilterField(id, label, type, options, value, allValue) {
    const defaultAllValue = allValue || 'todos';
    const iconClass = AUDIT_FILTER_ICONS[id] || 'bi-sliders';

    if (type === 'date') {
      return (
        '<div class="export-filter-field" data-export-filter-field="' + escapeHtml(id) + '">' +
          '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
          '<div class="export-filter-control">' +
            '<i class="bi ' + escapeHtml(iconClass) + ' export-filter-control__icon" aria-hidden="true"></i>' +
            '<input type="date" class="export-date-input export-filter-control__input" id="' + escapeHtml(id) + '" value="' + escapeHtml(value) + '">' +
          '</div>' +
        '</div>'
      );
    }

    if (type === 'search') {
      return (
        '<div class="export-filter-field export-filter-field--full" data-export-filter-field="' + escapeHtml(id) + '">' +
          '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
          '<div class="export-filter-control">' +
            '<i class="bi ' + escapeHtml(iconClass) + ' export-filter-control__icon" aria-hidden="true"></i>' +
            '<input type="search" class="export-filter-control__input" id="' + escapeHtml(id) + '" ' +
              'placeholder="Buscar por acción, actor, objeto..." value="' + escapeHtml(value) + '">' +
          '</div>' +
        '</div>'
      );
    }

    const optionsHtml = (options || []).map(function (option, index) {
      const optionValue = index === 0 ? defaultAllValue : option;
      const isSelected = value === optionValue || (index === 0 && !value);
      return (
        '<option value="' + escapeHtml(optionValue) + '"' + (isSelected ? ' selected' : '') + '>' +
          escapeHtml(option) +
        '</option>'
      );
    }).join('');

    return (
      '<div class="export-filter-field" data-export-filter-field="' + escapeHtml(id) + '">' +
        '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
        '<div class="export-filter-control">' +
          '<i class="bi ' + escapeHtml(iconClass) + ' export-filter-control__icon" aria-hidden="true"></i>' +
          '<select class="export-select export-filter-control__input" id="' + escapeHtml(id) + '">' + optionsHtml + '</select>' +
        '</div>' +
      '</div>'
    );
  }

  function updateAuditFilterActiveState($field) {
    const $control = $field.find('.export-filter-control');
    const $input = $field.find('.export-filter-control__input');
    const value = $input.val();
    const isDefault = !value || value === 'todos' || value === 'todas';
    $control.toggleClass('is-active', !isDefault || $input.is(':focus'));
  }

  function bindAuditFilterStates() {
    $('#export-audit-filters .export-filter-control__input').each(function () {
      updateAuditFilterActiveState($(this).closest('.export-filter-field'));
    });
  }

  function buildFilterField(id, label, type, options, value, allValue) {
    const defaultAllValue = allValue || 'todos';

    if (type === 'date') {
      return (
        '<div class="export-filter-field">' +
          '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
          '<div class="export-date-field-wrap">' +
            '<i class="bi bi-calendar3 export-date-field-icon" aria-hidden="true"></i>' +
            '<input type="date" class="export-date-input" id="' + escapeHtml(id) + '" value="' + escapeHtml(value) + '">' +
          '</div>' +
        '</div>'
      );
    }

    if (type === 'search') {
      return (
        '<div class="export-filter-field export-filter-field--full">' +
          '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
          '<div class="export-search-wrap">' +
            '<i class="bi bi-search export-search-icon" aria-hidden="true"></i>' +
            '<input type="search" class="export-search-input" id="' + escapeHtml(id) + '" ' +
              'placeholder="Buscar por acción, actor o categoría..." value="' + escapeHtml(value) + '">' +
          '</div>' +
        '</div>'
      );
    }

    const optionsHtml = (options || []).map(function (option, index) {
      const optionValue = index === 0 ? defaultAllValue : option;
      const isSelected = value === optionValue || (index === 0 && !value);
      return (
        '<option value="' + escapeHtml(optionValue) + '"' + (isSelected ? ' selected' : '') + '>' +
          escapeHtml(option) +
        '</option>'
      );
    }).join('');

    return (
      '<div class="export-filter-field">' +
        '<label class="export-field-label" for="' + escapeHtml(id) + '">' + escapeHtml(label) + '</label>' +
        '<select class="export-select" id="' + escapeHtml(id) + '">' + optionsHtml + '</select>' +
      '</div>'
    );
  }

  // --- Cabecera, pestañas y selector de formato ---
  function renderHeader() {
    $('#export-date-badge').text('Datos al ' + EXPORT_CONTENT.fecha_datos);
  }

  function renderTabs() {
    const html = TABS.map(function (tab) {
      const isActive = activeTab === tab.key;
      return (
        '<button type="button" class="export-tab-card' + (isActive ? ' active' : '') + '" ' +
          'id="export-tab-' + escapeHtml(tab.key) + '" ' +
          'data-export-tab="' + escapeHtml(tab.key) + '" ' +
          'role="tab" aria-selected="' + String(isActive) + '" ' +
          'aria-controls="export-' + escapeHtml(tab.key) + '-panel">' +
          '<i class="bi ' + escapeHtml(tab.icon) + ' export-tab-card__icon" aria-hidden="true"></i>' +
          '<h3 class="export-tab-card__title">' + escapeHtml(tab.title) + '</h3>' +
          '<p class="export-tab-card__desc">' + escapeHtml(tab.description) + '</p>' +
        '</button>'
      );
    }).join('');

    $('#export-tabs').html(html);
  }

  function renderFormats() {
    const html = FORMATOS.map(function (formato) {
      const isActive = activeFormat === formato.key;
      const checkHtml = isActive
        ? '<i class="bi bi-check-lg export-format-card__check" aria-hidden="true"></i>'
        : '';

      return (
        '<button type="button" class="export-format-card' + (isActive ? ' active' : '') + '" ' +
          'data-export-format="' + escapeHtml(formato.key) + '" aria-pressed="' + String(isActive) + '">' +
          '<span class="export-format-card__content">' +
            '<i class="bi ' + escapeHtml(formato.icon) + ' export-format-card__icon" ' +
              'style="color:' + escapeHtml(formato.color) + ';" aria-hidden="true"></i>' +
            '<span class="export-format-card__text">' +
              '<span class="export-format-card__title">' + escapeHtml(formato.label) + '</span>' +
              '<span class="export-format-card__desc">' + escapeHtml(formato.description) + '</span>' +
            '</span>' +
          '</span>' +
          checkHtml +
        '</button>'
      );
    }).join('');

    $('#export-formats').html(html);
    renderSummaryAndButton();
  }

  // --- Resumen lateral y botón de exportación ---
  function renderSummaryAndButton() {
    const meta = getActiveSummaryMeta();
    const rows = [
      { label: 'Tipo', value: meta.tipo },
      { label: 'Registros', value: meta.registros },
      { label: 'Formato', value: getFormatLabel(activeFormat) },
      { label: 'Marca', value: MARCA }
    ];

    const summaryHtml = rows.map(function (row) {
      return (
        '<div class="export-report-summary__row">' +
          '<span class="export-report-summary__label">' + escapeHtml(row.label) + '</span>' +
          '<span class="export-report-summary__value">' + escapeHtml(row.value) + '</span>' +
        '</div>'
      );
    }).join('');

    $('#export-summary').html(summaryHtml);
    $('#export-main-btn-text').text(meta.buttonText);
  }

  // --- Cambio de panel según pestaña activa ---
  function switchPanel(tabKey) {
    activeTab = tabKey;
    renderTabs();

    $('.export-panel').each(function () {
      const panelKey = $(this).data('export-panel');
      const isActive = panelKey === tabKey;
      $(this).toggleClass('is-active', isActive);
      if (isActive) {
        $(this).removeAttr('hidden');
      } else {
        $(this).attr('hidden', 'hidden');
      }
    });

    renderSummaryAndButton();
  }

  // --- Panel Bandeja: filtros y vista previa de registros ---
  function renderInboxFilters() {
    const meta = EXPORT_CONTENT.modulos.bandeja_casos;
    const filtros = meta.filtros;
    const opciones = meta.opciones;

    $('#export-inbox-filters-title').text(meta.titulo);
    $('#export-inbox-count').text(meta.total + ' casos');
    $('#export-inbox-preview-title').text(meta.vista_previa.titulo);

    const html =
      buildInboxFilterField('export-inbox-fecha-desde', 'Fecha desde', 'date', null, filtros.fecha_desde) +
      buildInboxFilterField('export-inbox-fecha-hasta', 'Fecha hasta', 'date', null, filtros.fecha_hasta) +
      buildInboxFilterField('export-inbox-servicio', 'Servicio', 'select', opciones.servicio, filtros.servicio) +
      buildInboxFilterField('export-inbox-grupo', 'Grupo / Área de gestión', 'select', opciones.grupo_area, filtros.grupo_area) +
      buildInboxFilterField('export-inbox-estado', 'Estado del caso', 'select', opciones.estado, filtros.estado) +
      buildInboxFilterField('export-inbox-prioridad', 'Prioridad', 'select', opciones.prioridad, filtros.prioridad, 'todos') +
      buildInboxFilterField('export-inbox-operador', 'Operador responsable', 'select', opciones.operador, filtros.operador) +
      buildInboxFilterField('export-inbox-tipo', 'Tipo de caso', 'select', opciones.tipo, filtros.tipo) +
      buildInboxFilterField('export-inbox-sla', 'Rendimiento SLA', 'select', opciones.sla, filtros.sla) +
      buildInboxFilterField('export-inbox-canal', 'Canal de registro', 'select', opciones.canal, filtros.canal);

    $('#export-inbox-filters').html(html);
    bindInboxFilterStates();
  }

  function renderInboxPreview() {
    const meta = EXPORT_CONTENT.modulos.bandeja_casos;
    const preview = meta.vista_previa;

    const headHtml = '<tr>' + preview.columnas.map(function (col) {
      return '<th scope="col" class="export-preview-table__th">' + escapeHtml(col) + '</th>';
    }).join('') + '</tr>';

    const bodyHtml = preview.filas.map(function (fila) {
      return (
        '<tr>' +
          '<td>' + escapeHtml(fila.radicado) + '</td>' +
          '<td>' + escapeHtml(fila.servicio) + '</td>' +
          '<td>' + escapeHtml(fila.tipo) + '</td>' +
          '<td>' + escapeHtml(fila.estado) + '</td>' +
          '<td>' + escapeHtml(fila.grupo) + '</td>' +
          '<td>' + renderSlaBadge(fila.sla) + '</td>' +
        '</tr>'
      );
    }).join('');

    $('#export-inbox-thead').html(headHtml);
    $('#export-inbox-tbody').html(bodyHtml);
  }

  // --- Panel Detalle: selector de caso, ficha e ítems incluidos ---
  function renderCaseBadge(label, style) {
    return (
      '<span class="export-case-badge" style="background:' + escapeHtml(style.bg) + ';color:' + escapeHtml(style.color) + ';">' +
        escapeHtml(label) +
      '</span>'
    );
  }

  function renderCaseSelector() {
    const meta = EXPORT_CONTENT.modulos.detalle_caso;

    $('#export-detail-title').text(meta.titulo || 'Seleccionar Caso');

    const optionsHtml = meta.casos.map(function (caso) {
      const selected = caso.radicado === activeCaseRadicado ? ' selected' : '';
      const label = caso.radicado + ' — ' + caso.tipo + ' · ' + caso.estado;
      return (
        '<option value="' + escapeHtml(caso.radicado) + '"' + selected + '>' +
          escapeHtml(label) +
        '</option>'
      );
    }).join('');

    $('#export-case-select').html(optionsHtml);
    renderCaseSheet();
    renderIncludeList();
  }

  function getActiveCase() {
    return EXPORT_CONTENT.modulos.detalle_caso.casos.find(function (caso) {
      return caso.radicado === activeCaseRadicado;
    }) || EXPORT_CONTENT.modulos.detalle_caso.casos[0];
  }

  function renderCaseSheet() {
    const caso = getActiveCase();
    const priorityColor = PRIORITY_STYLES[caso.prioridad] || '#334155';
    const priorityWeight = (caso.prioridad === 'Alta' || caso.prioridad === 'Crítica') ? '600' : '500';
    const estadoStyle = ESTADO_STYLES[caso.estado] || ESTADO_STYLES['En Gestión'];

    $('#export-case-sheet').html(
      '<div class="export-case-sheet__header">' +
        '<span class="export-case-sheet__radicado">' + escapeHtml(caso.radicado) + '</span>' +
        '<div class="export-case-sheet__badges">' +
          renderCaseBadge(caso.estado, estadoStyle) +
          renderCaseBadge(caso.tipo, TIPO_STYLE) +
        '</div>' +
      '</div>' +
      '<div class="export-case-sheet__grid">' +
        '<div class="export-case-sheet__field">' +
          '<span class="export-case-sheet__label">Responsable</span>' +
          '<span class="export-case-sheet__value">' + escapeHtml(caso.responsable) + '</span>' +
        '</div>' +
        '<div class="export-case-sheet__field">' +
          '<span class="export-case-sheet__label">Prioridad</span>' +
          '<span class="export-case-sheet__value export-case-sheet__value--priority" style="color:' + escapeHtml(priorityColor) + ';font-weight:' + priorityWeight + ';">' +
            escapeHtml(caso.prioridad) +
          '</span>' +
        '</div>' +
        '<div class="export-case-sheet__field">' +
          '<span class="export-case-sheet__label">Canal</span>' +
          '<span class="export-case-sheet__value">' + escapeHtml(caso.canal) + '</span>' +
        '</div>' +
        '<div class="export-case-sheet__field">' +
          '<span class="export-case-sheet__label">Radicado</span>' +
          '<span class="export-case-sheet__value">' + escapeHtml(caso.fecha_radicado) + '</span>' +
        '</div>' +
        '<div class="export-case-sheet__field">' +
          '<span class="export-case-sheet__label">Límite SLA</span>' +
          '<span class="export-case-sheet__value">' + escapeHtml(caso.limite_sla) + '</span>' +
        '</div>' +
        '<div class="export-case-sheet__field">' +
          '<span class="export-case-sheet__label">SLA</span>' +
          '<span class="export-case-sheet__value">' + escapeHtml(caso.sla) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderIncludeList() {
    const items = EXPORT_CONTENT.modulos.detalle_caso.incluye;
    const html = items.map(function (item) {
      return (
        '<li class="export-include-tag' + (item.checked ? ' is-active' : '') + '">' +
          '<label class="export-include-tag__label">' +
            '<input type="checkbox" class="export-include-checkbox" data-include-key="' + escapeHtml(item.key) + '" ' +
              (item.checked ? 'checked' : '') + ' aria-label="' + escapeHtml(item.label) + '">' +
            '<span class="export-include-tag__text">' + escapeHtml(item.label) + '</span>' +
          '</label>' +
        '</li>'
      );
    }).join('');

    $('#export-include-list').html(html);
  }

  // --- Panel Auditoría: filtros, conteo y vista previa de eventos ---
  function renderAuditFilters() {
    const meta = EXPORT_CONTENT.modulos.auditoria_trazabilidad;
    const filtros = meta.filtros;
    const opciones = meta.opciones;

    $('#export-audit-filters-title').text(meta.titulo || 'Filtros de Auditoría');

    const html =
      buildAuditFilterField('export-audit-fecha-desde', 'Fecha desde', 'date', null, filtros.fecha_desde) +
      buildAuditFilterField('export-audit-fecha-hasta', 'Fecha hasta', 'date', null, filtros.fecha_hasta) +
      buildAuditFilterField('export-audit-categoria', 'Categoría', 'select', opciones.categoria, filtros.categoria) +
      buildAuditFilterField('export-audit-severidad', 'Severidad', 'select', opciones.severidad, filtros.severidad, 'todos') +
      buildAuditFilterField('export-audit-busqueda', 'Buscar', 'search', null, filtros.busqueda);

    $('#export-audit-filters').html(html);
    bindAuditFilterStates();
  }

  // --- Lectura de filtros de auditoría y conteo de eventos ---
  function filterAuditRows() {
    const meta = EXPORT_CONTENT.modulos.auditoria_trazabilidad;
    const busqueda = ($('#export-audit-busqueda').val() || '').toLowerCase().trim();
    const categoria = $('#export-audit-categoria').val() || 'todos';
    const severidad = $('#export-audit-severidad').val() || 'todos';

    return meta.vista_previa.filas.filter(function (fila) {
      const matchesSearch = !busqueda || (
        fila.accion.toLowerCase().indexOf(busqueda) !== -1 ||
        fila.actor.toLowerCase().indexOf(busqueda) !== -1 ||
        fila.categoria.toLowerCase().indexOf(busqueda) !== -1
      );
      const matchesCategory = categoria === 'todos' || fila.categoria === categoria;
      const matchesSeverity = severidad === 'todos' || fila.severidad === severidad;
      return matchesSearch && matchesCategory && matchesSeverity;
    });
  }

  function renderAuditPreview() {
    const meta = EXPORT_CONTENT.modulos.auditoria_trazabilidad;
    const preview = meta.vista_previa;
    const filas = filterAuditRows();
    const previewRows = filas.slice(0, 8);

    const headHtml = '<tr>' + preview.columnas.map(function (col) {
      return '<th scope="col" class="export-preview-table__th">' + escapeHtml(col) + '</th>';
    }).join('') + '</tr>';

    const bodyHtml = previewRows.map(function (fila) {
      return (
        '<tr>' +
          '<td>' + escapeHtml(fila.fecha) + '</td>' +
          '<td>' + escapeHtml(fila.categoria) + '</td>' +
          '<td>' + escapeHtml(fila.accion) + '</td>' +
          '<td>' + escapeHtml(fila.actor) + '</td>' +
          '<td>' + renderSeverityBadge(fila.severidad) + '</td>' +
        '</tr>'
      );
    }).join('');

    $('#export-audit-thead').html(headHtml);
    $('#export-audit-tbody').html(
      bodyHtml || '<tr><td colspan="5" class="export-preview-table__empty">Sin resultados para los filtros seleccionados.</td></tr>'
    );
    $('#export-audit-count').text(filas.length + ' eventos');
    $('#export-audit-preview-title').text('Vista previa — ' + filas.length + ' eventos');
    $('#export-audit-preview-badge').text(
      filas.length ? 'Primeros ' + Math.min(8, filas.length) : 'Sin resultados'
    );

    if (activeTab === 'audit') {
      renderSummaryAndButton();
    }
  }

  // --- Generación y descarga de archivos exportados ---
  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  // --- Handlers de exportación por módulo (bandeja, detalle, auditoría) ---
  function buildInboxCsv() {
    const meta = EXPORT_CONTENT.modulos.bandeja_casos;
    const preview = meta.vista_previa;
    const header = preview.columnas.join(';');
    const rows = preview.filas.map(function (fila) {
      return [fila.radicado, fila.servicio, fila.tipo, fila.estado, fila.grupo, fila.sla].join(';');
    });
    return '\uFEFF' + header + '\n' + rows.join('\n');
  }

  function handleInboxExport() {
    const meta = EXPORT_CONTENT.modulos.bandeja_casos;
    const formatLabel = getFormatLabel(activeFormat);
    const stamp = EXPORT_CONTENT.fecha_datos.replace(/\//g, '-');

    App.showToast('Generando reporte de ' + meta.resumen_tipo + ' en formato ' + formatLabel + '...', 'info');

    window.setTimeout(function () {
      if (activeFormat === 'pdf') {
        App.showToast('Reporte PDF generado con marca ' + MARCA + '.', 'success');
        return;
      }

      const csv = buildInboxCsv();
      const extension = activeFormat === 'excel' ? 'xlsx' : 'csv';
      const mimeType = activeFormat === 'excel'
        ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        : 'text/csv;charset=utf-8;';

      downloadFile(csv, 'bandeja-casos-' + stamp + '.' + extension, mimeType);
      App.showToast('Reporte exportado correctamente (' + meta.total + ' registros).', 'success');
    }, EXPORT_DELAY_MS);
  }

  function handleDetailExport() {
    const caso = getActiveCase();
    const includes = [];

    $('.export-include-checkbox:checked').each(function () {
      includes.push($(this).closest('label').find('span').text());
    });

    if (!includes.length) {
      App.showToast('Seleccione al menos una sección para incluir en el reporte.', 'warning');
      return;
    }

    App.showToast('Generando reporte del caso ' + caso.radicado + '...', 'info');

    window.setTimeout(function () {
      const content = [
        MARCA + ' — Detalle de Caso',
        'Radicado: ' + caso.radicado,
        'Tipo: ' + caso.tipo,
        'Estado: ' + caso.estado,
        'Responsable: ' + caso.responsable,
        'Prioridad: ' + caso.prioridad,
        'Canal: ' + caso.canal,
        'Fecha radicado: ' + caso.fecha_radicado,
        'Límite SLA: ' + caso.limite_sla,
        'SLA: ' + caso.sla,
        '',
        'Secciones incluidas:',
        includes.map(function (item) { return '- ' + item; }).join('\n')
      ].join('\n');

      const extension = activeFormat === 'pdf' ? 'pdf' : (activeFormat === 'excel' ? 'xlsx' : 'txt');
      if (activeFormat === 'pdf') {
        App.showToast('Expediente PDF generado con marca ' + MARCA + '.', 'success');
        return;
      }

      downloadFile(content, 'detalle-' + caso.radicado + '.' + extension, 'text/plain;charset=utf-8;');
      App.showToast('Reporte del caso exportado correctamente.', 'success');
    }, EXPORT_DELAY_MS);
  }

  function handleAuditExport() {
    const meta = EXPORT_CONTENT.modulos.auditoria_trazabilidad;
    const filas = filterAuditRows();
    const formatLabel = getFormatLabel(activeFormat);

    App.showToast('Generando reporte de auditoría en formato ' + formatLabel + '...', 'info');

    window.setTimeout(function () {
      if (activeFormat === 'pdf') {
        App.showToast('Reporte PDF de auditoría generado con marca ' + MARCA + '.', 'success');
        return;
      }

      const header = meta.vista_previa.columnas.join(';');
      const rows = filas.map(function (fila) {
        return [fila.fecha, fila.categoria, fila.accion, fila.actor, fila.severidad].join(';');
      });

      const csv = '\uFEFF' + header + '\n' + rows.join('\n');
      const stamp = EXPORT_CONTENT.fecha_datos.replace(/\//g, '-');
      const extension = activeFormat === 'excel' ? 'xlsx' : 'csv';
      downloadFile(csv, 'auditoria-' + stamp + '.' + extension, 'text/csv;charset=utf-8;');
      App.showToast('Reporte de auditoría exportado (' + filas.length + ' eventos).', 'success');
    }, EXPORT_DELAY_MS);
  }

  function handleMainExport() {
    if (activeTab === 'inbox') {
      handleInboxExport();
      return;
    }
    if (activeTab === 'detail') {
      handleDetailExport();
      return;
    }
    handleAuditExport();
  }

  // --- Eventos de UI y botón principal de exportación ---
  function bindEvents() {
    $(document).on('click', '.export-tab-card', function () {
      const tab = $(this).data('export-tab');
      if (!tab || tab === activeTab) {
        return;
      }
      switchPanel(tab);
    });

    $(document).on('click', '.export-format-card', function () {
      const format = $(this).data('export-format');
      if (!format || format === activeFormat) {
        return;
      }
      activeFormat = format;
      renderFormats();
    });

    $('#export-case-select').on('change', function () {
      activeCaseRadicado = $(this).val();
      renderCaseSheet();
    });

    $(document).on('change', '.export-include-checkbox', function () {
      const key = $(this).data('include-key');
      const item = EXPORT_CONTENT.modulos.detalle_caso.incluye.find(function (entry) {
        return entry.key === key;
      });
      if (item) {
        item.checked = $(this).is(':checked');
      }
      $(this).closest('.export-include-tag').toggleClass('is-active', $(this).is(':checked'));
    });

    $('#export-audit-categoria, #export-audit-severidad, #export-audit-fecha-desde, #export-audit-fecha-hasta').on('change', renderAuditPreview);
    $('#export-audit-busqueda').on('input', renderAuditPreview);

    $(document).on('focus', '#export-inbox-filters .export-filter-control__input', function () {
      updateInboxFilterActiveState($(this).closest('.export-filter-field'));
    });

    $(document).on('blur change', '#export-inbox-filters .export-filter-control__input', function () {
      updateInboxFilterActiveState($(this).closest('.export-filter-field'));
    });

    $(document).on('focus', '#export-audit-filters .export-filter-control__input', function () {
      updateAuditFilterActiveState($(this).closest('.export-filter-field'));
    });

    $(document).on('blur change input', '#export-audit-filters .export-filter-control__input', function () {
      updateAuditFilterActiveState($(this).closest('.export-filter-field'));
    });

    $('#export-main-btn').on('click', handleMainExport);
  }

  // --- Inicialización del módulo ---
  function init() {
    App.requireAuth();
    Sidebar.mount('#sidebar-container', 'export');
    Navbar.mount('#navbar-container');

    renderHeader();
    renderTabs();
    renderFormats();
    renderInboxFilters();
    renderInboxPreview();
    renderCaseSelector();
    renderAuditFilters();
    renderAuditPreview();
    bindEvents();
  }

  $(document).ready(init);

  return { init: init };
})(jQuery);
