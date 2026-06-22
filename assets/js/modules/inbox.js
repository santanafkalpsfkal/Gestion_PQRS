/**
 * Bandeja de Casos — listado, filtros, paginación y navegación al detalle.
 */
const InboxModule = (function ($) {
  'use strict';

  // --- Configuración y estado ---
  const PAGE_SIZE = 10;
  const OPERATOR_KPI = {
    activos: 125,
    slaVencido: 111,
    proximoVencer: 2,
    cerradosHoy: 1
  };

  let allCases = [];
  let filteredCases = [];
  let currentPage = 1;
  let activeFilters = {
    estado: 'todos',
    tipo: 'todos',
    servicio: 'todos',
    responsable: 'todos',
    prioridad: 'todas',
    slaVencidos: false,
    slaProximos: false
  };

  const TIPO_OPTIONS = [
    { value: 'felicitacion', label: 'Felicitación' },
    { value: 'sugerencia', label: 'Sugerencia' },
    { value: 'reclamo', label: 'Reclamo' },
    { value: 'queja', label: 'Queja' },
    { value: 'peticion', label: 'Petición' }
  ];

  const PRIORIDAD_OPTIONS = [
    { value: 'baja', label: 'Baja' },
    { value: 'normal', label: 'Normal' },
    { value: 'alta', label: 'Alta' },
    { value: 'critica', label: 'Crítica' }
  ];

  // --- KPIs del operador en la cabecera ---
  function renderMetrics() {
    $('#metric-activos').text(OPERATOR_KPI.activos);
    $('#metric-sla').text(OPERATOR_KPI.slaVencido);
    $('#metric-proximo').text(OPERATOR_KPI.proximoVencer);
    $('#metric-cerrados').text(OPERATOR_KPI.cerradosHoy);
  }

  function updateTimestamp() {
    const now = new Date();
    const formatted = now.toLocaleString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    $('#inbox-updated').text('Gestión de casos FPQRS — Actualizado: ' + formatted);
  }

  function toggleEmptyState(isEmpty) {
    $('#inbox-table-wrap').toggleClass('is-hidden', isEmpty);
    $('#empty-state-container').toggleClass('is-hidden', !isEmpty);
    $('#inbox-pagination').toggleClass('is-hidden', isEmpty);
  }

  // --- Utilidades: slugs, badges y semáforo SLA ---
  function normalizeSlug(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/_/g, '-')
      .replace(/\s+/g, '-');
  }

  function getTipoBadgeHtml(row) {
    const slug = row.tipoSlug || normalizeSlug(row.tipo);
    const allowed = ['felicitacion', 'sugerencia', 'reclamo', 'queja', 'peticion'];
    const cls = allowed.indexOf(slug) !== -1 ? slug : 'peticion';
    return '<span class="badge-tipo ' + cls + '">' + row.tipo + '</span>';
  }

  function getPrioridadBadgeHtml(row) {
    const map = { baja: 'baja', normal: 'normal', alta: 'alta', critica: 'critica' };
    const slug = map[normalizeSlug(row.prioridad)] || 'normal';
    return '<span class="badge-prioridad ' + slug + '">' + row.prioridad + '</span>';
  }

  function getEstadoBadgeHtml(row) {
    const map = {
      cerrado: 'cerrado',
      radicado: 'radicado',
      'en-gestion': 'en-gestion',
      asignado: 'asignado',
      'pendiente-info': 'pendiente-info',
      respondido: 'respondido'
    };
    const slug = map[row.estadoSlug ? row.estadoSlug.replace(/_/g, '-') : normalizeSlug(row.estado)] || 'radicado';
    return '<span class="badge-estado ' + slug + '">' + row.estado + '</span>';
  }

  function getSemaforoHtml(sla) {
    if (sla === 'Vencido') {
      return '<span class="semaforo-container vencido">Vencido</span>';
    }
    if (sla === 'Próximo a vencer') {
      return '<span class="semaforo-container proximo">Próximo a vencer</span>';
    }
    if (sla === 'Cerrado') {
      return '<span class="semaforo-container cerrado">Cerrado</span>';
    }
    return '<span class="semaforo-container en-tiempo">En tiempo</span>';
  }

  function getLimiteSlaHtml(row) {
    const fecha = row.vencimiento || '—';
    if (row.sla === 'Próximo a vencer') {
      return '<span class="inbox-limite-sla inbox-limite-sla--warning" title="' + fecha + '">' + fecha + '</span>';
    }
    if (row.sla === 'Vencido') {
      return '<span class="inbox-limite-sla inbox-limite-sla--danger" title="' + fecha + '">' + fecha + '</span>';
    }
    return '<span class="inbox-limite-sla" title="' + fecha + '">' + fecha + '</span>';
  }

  function getPrioridadSlug(row) {
    return normalizeSlug(row.prioridad);
  }

  function matchesSlaFilter(item) {
    if (!activeFilters.slaVencidos && !activeFilters.slaProximos) {
      return true;
    }

    if (activeFilters.slaVencidos && item.sla === 'Vencido') {
      return true;
    }

    if (activeFilters.slaProximos && item.sla === 'Próximo a vencer') {
      return true;
    }

    return false;
  }

  // --- Filtrado de casos según panel y búsqueda ---
  function filterCases() {
    const search = $('#search-cases').val().toLowerCase().trim();
    const annulledIds = typeof StorageService !== 'undefined'
      ? StorageService.getAnnulledCaseIds()
      : [];

    return allCases.filter(function (item) {
      if (annulledIds.indexOf(item.id) !== -1) {
        return false;
      }

      const searchFields = [
        item.radicado, item.asociado, item.tipo, item.servicio,
        item.categoria, item.subcategoria, item.responsable, item.sla,
        item.prioridad, item.estado, item.vencimiento
      ].join(' ').toLowerCase();

      const matchesSearch = !search || searchFields.indexOf(search) !== -1;
      const matchesEstado = activeFilters.estado === 'todos' || item.estadoSlug === activeFilters.estado;
      const matchesTipo = activeFilters.tipo === 'todos' || item.tipoSlug === activeFilters.tipo;
      const matchesServicio = activeFilters.servicio === 'todos' || item.servicio === activeFilters.servicio;
      const matchesResponsable = activeFilters.responsable === 'todos' || item.responsable === activeFilters.responsable;
      const matchesPrioridad = activeFilters.prioridad === 'todas' || getPrioridadSlug(item) === activeFilters.prioridad;
      const matchesSla = matchesSlaFilter(item);

      return matchesSearch && matchesEstado && matchesTipo && matchesServicio &&
        matchesResponsable && matchesPrioridad && matchesSla;
    });
  }

  // --- Navegación al detalle y render de filas de la tabla ---
  function getCaseDetailUrl(row) {
    return 'case-detail.html?id=' + encodeURIComponent(row.id);
  }

  function findCaseById(caseId) {
    return allCases.find(function (item) {
      return item.id === caseId;
    }) || null;
  }

  function renderTableRows(cases) {
    if (!cases.length) {
      $('#cases-table thead tr').empty();
      $('#tabla-casos-body').empty();
      toggleEmptyState(true);
      return;
    }

    toggleEmptyState(false);

    Table.render({
      tableId: 'cases-table',
      columns: [
        {
          key: 'radicado',
          label: 'RADICADO',
          className: 'col-inb-radicado',
          sortable: true,
          render: function (row) {
            return '<a href="' + getCaseDetailUrl(row) + '" class="case-link text-truncate" title="' + row.radicado + '">' + row.radicado + '</a>';
          }
        },
        {
          key: 'fecha',
          label: 'FECHA RAD.',
          className: 'col-inb-fecha',
          sortable: true,
          render: function (row) {
            return '<span class="text-truncate" title="' + row.fecha + '">' + row.fecha + '</span>';
          }
        },
        {
          key: 'tipo',
          label: 'TIPO',
          className: 'col-inb-tipo',
          sortable: true,
          render: function (row) {
            return getTipoBadgeHtml(row);
          }
        },
        {
          key: 'servicio',
          label: 'SERVICIO',
          className: 'col-inb-servicio',
          sortable: true,
          render: function (row) {
            return '<span title="' + row.servicio + '">' + row.servicio + '</span>';
          }
        },
        {
          key: 'categoria',
          label: 'CATEGORÍA',
          className: 'col-inb-categoria',
          sortable: true,
          render: function (row) {
            return '<span title="' + row.categoria + '">' + row.categoria + '</span>';
          }
        },
        {
          key: 'subcategoria',
          label: 'SUBCATEGORÍA',
          className: 'col-inb-subcategoria',
          sortable: true,
          render: function (row) {
            return '<span title="' + row.subcategoria + '">' + row.subcategoria + '</span>';
          }
        },
        {
          key: 'asociado',
          label: 'ASOCIADO',
          className: 'col-inb-asociado',
          sortable: true,
          titleKey: 'asociado',
          render: function (row) {
            return '<span class="text-truncate">' + row.asociado + '</span>';
          }
        },
        {
          key: 'responsable',
          label: 'RESPONSABLE',
          className: 'col-inb-responsable',
          sortable: true,
          titleKey: 'responsable',
          render: function (row) {
            return '<span class="text-truncate">' + row.responsable + '</span>';
          }
        },
        {
          key: 'prioridad',
          label: 'PRIORIDAD',
          className: 'col-inb-prioridad',
          sortable: true,
          render: function (row) {
            return getPrioridadBadgeHtml(row);
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-inb-estado',
          sortable: true,
          render: function (row) {
            return getEstadoBadgeHtml(row);
          }
        },
        {
          key: 'vencimiento',
          label: 'LÍMITE SLA',
          className: 'col-inb-limite',
          sortable: true,
          render: function (row) {
            return getLimiteSlaHtml(row);
          }
        },
        {
          key: 'sla',
          label: 'SEMÁFORO',
          className: 'col-inb-semaforo',
          sortable: true,
          render: function (row) {
            return getSemaforoHtml(row.sla);
          }
        },
        {
          key: 'accion',
          label: 'ACCIÓN',
          className: 'col-inb-accion text-center',
          render: function (row) {
            return (
              '<a href="' + getCaseDetailUrl(row) + '" class="inbox-action-btn" ' +
                'aria-label="Ver detalle del caso ' + row.radicado + '" title="Ver detalle">' +
                '<i class="bi bi-eye" aria-hidden="true"></i>' +
              '</a>'
            );
          }
        }
      ],
      data: cases
    });
  }

  // --- Paginación de resultados filtrados ---
  function getTotalPages() {
    return Math.max(1, Math.ceil(filteredCases.length / PAGE_SIZE));
  }

  function renderPagination() {
    const total = filteredCases.length;
    const totalPages = getTotalPages();

    if (!total) {
      $('#inbox-pagination-info').text('Mostrando 0 de 0 registros');
      $('#inbox-pagination-controls').empty();
      return;
    }

    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end = Math.min(currentPage * PAGE_SIZE, total);
    $('#inbox-pagination-info').text('Mostrando ' + start + ' a ' + end + ' de ' + total + ' registros');

    let html = '';
    html += '<button type="button" class="pagination-btn" data-page="prev"' +
      (currentPage === 1 ? ' disabled' : '') + '>Anterior</button>';

    for (let page = 1; page <= totalPages; page++) {
      html += '<button type="button" class="pagination-btn' +
        (page === currentPage ? ' active' : '') + '" data-page="' + page + '">' + page + '</button>';
    }

    html += '<button type="button" class="pagination-btn" data-page="next"' +
      (currentPage === totalPages ? ' disabled' : '') + '>Siguiente</button>';

    $('#inbox-pagination-controls').html(html);
  }

  function getPageSlice() {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCases.slice(start, start + PAGE_SIZE);
  }

  // --- Aplicar filtros y refrescar tabla o paginación ---
  function applyFilters(resetPage) {
    if (resetPage !== false) {
      currentPage = 1;
    }
    filteredCases = filterCases();
    renderTableRows(getPageSlice());
    renderPagination();
  }

  function goToPage(page) {
    const totalPages = getTotalPages();
    if (page < 1 || page > totalPages) {
      return;
    }
    currentPage = page;
    renderTableRows(getPageSlice());
    renderPagination();
  }

  // --- Carga de datos: JSON remoto o seed embebido ---
  function getEmbeddedInboxCases() {
    if (typeof window !== 'undefined' && window.FPQRS_INBOX_CASES && window.FPQRS_INBOX_CASES.length) {
      return window.FPQRS_INBOX_CASES.slice();
    }
    return null;
  }

  function fetchInboxDataset() {
    return StorageService.fetchJson('inbox-cases.json')
      .then(function (cases) {
        if (!cases || !cases.length) {
          throw new Error('inbox-cases.json vacío');
        }
        return cases;
      })
      .catch(function (error) {
        const fallback = getEmbeddedInboxCases();
        if (fallback && fallback.length) {
          return fallback;
        }
        throw error;
      });
  }

  // --- Refresco de datos desde el servidor ---
  function loadData(showToast) {
    return fetchInboxDataset()
      .then(function (cases) {
        allCases = cases;
        updateTimestamp();
        renderMetrics();
        populateFilterOptions();
        updateFilterButtonState();
        applyFilters(true);
        if (showToast) {
          App.showToast('Bandeja actualizada con ' + cases.length + ' casos.', 'success');
        }
      })
      .catch(function () {
        App.showToast('No se pudieron cargar los casos. Intente nuevamente.', 'danger');
      });
  }

  // --- Panel de filtros: opciones, lectura y contador activo ---
  function buildSelectOptions(defaultLabel, defaultValue, options, selectedValue) {
    let html = '<option value="' + defaultValue + '">' + defaultLabel + '</option>';
    options.forEach(function (option) {
      const value = option.value;
      const label = option.label;
      const selected = selectedValue === value ? ' selected' : '';
      html += '<option value="' + value + '"' + selected + '>' + label + '</option>';
    });
    return html;
  }

  function getUniqueEstadoOptions(cases) {
    const map = {};
    cases.forEach(function (item) {
      if (item.estadoSlug && item.estado && !map[item.estadoSlug]) {
        map[item.estadoSlug] = item.estado;
      }
    });
    return Object.keys(map).sort(function (a, b) {
      return map[a].localeCompare(map[b], 'es');
    }).map(function (slug) {
      return { value: slug, label: map[slug] };
    });
  }

  function getUniqueStringOptions(cases, key) {
    const values = [];
    cases.forEach(function (item) {
      const value = item[key];
      if (value && values.indexOf(value) === -1) {
        values.push(value);
      }
    });
    return values.sort(function (a, b) {
      return a.localeCompare(b, 'es');
    }).map(function (value) {
      return { value: value, label: value };
    });
  }

  function populateFilterOptions() {
    const estadoOptions = getUniqueEstadoOptions(allCases);
    const servicioOptions = getUniqueStringOptions(allCases, 'servicio');
    const responsableOptions = getUniqueStringOptions(allCases, 'responsable');

    $('#filtro-estado').html(buildSelectOptions('Todos', 'todos', estadoOptions, activeFilters.estado));
    $('#filtro-tipo').html(buildSelectOptions('Todos', 'todos', TIPO_OPTIONS, activeFilters.tipo));
    $('#filtro-servicio').html(buildSelectOptions('Todos', 'todos', servicioOptions, activeFilters.servicio));
    $('#filtro-responsable').html(buildSelectOptions('Todos', 'todos', responsableOptions, activeFilters.responsable));
    $('#filtro-prioridad').html(buildSelectOptions('Todas', 'todas', PRIORIDAD_OPTIONS, activeFilters.prioridad));
    $('#chk-vencidos').prop('checked', activeFilters.slaVencidos);
    $('#chk-proximos').prop('checked', activeFilters.slaProximos);
  }

  function readFiltersFromPanel() {
    activeFilters.estado = $('#filtro-estado').val() || 'todos';
    activeFilters.tipo = $('#filtro-tipo').val() || 'todos';
    activeFilters.servicio = $('#filtro-servicio').val() || 'todos';
    activeFilters.responsable = $('#filtro-responsable').val() || 'todos';
    activeFilters.prioridad = $('#filtro-prioridad').val() || 'todas';
    activeFilters.slaVencidos = $('#chk-vencidos').is(':checked');
    activeFilters.slaProximos = $('#chk-proximos').is(':checked');
  }

  function countActiveFilters() {
    let count = 0;

    $('#panel-filtros select').each(function () {
      const value = $(this).val();
      if (value !== 'todos' && value !== 'todas') {
        count += 1;
      }
    });

    if ($('#chk-vencidos').is(':checked')) {
      count += 1;
    }
    if ($('#chk-proximos').is(':checked')) {
      count += 1;
    }

    return count;
  }

  function updateFilterButtonState() {
    const count = countActiveFilters();
    const $btnFiltros = $('#btn-filtros');
    const $btnQuitar = $('#btn-quitar-filtros');
    const $badge = $('#badge-filtros-activos');

    if (count > 0) {
      $btnFiltros.addClass('active');
      $btnQuitar.removeClass('hidden');
      $badge.removeClass('hidden').text(count).attr('aria-hidden', 'false');
    } else {
      $btnFiltros.removeClass('active');
      $btnQuitar.addClass('hidden');
      $badge.addClass('hidden').text('0').attr('aria-hidden', 'true');
    }
  }

  function resetFilters() {
    activeFilters = {
      estado: 'todos',
      tipo: 'todos',
      servicio: 'todos',
      responsable: 'todos',
      prioridad: 'todas',
      slaVencidos: false,
      slaProximos: false
    };

    $('#filtro-estado').val('todos');
    $('#filtro-tipo').val('todos');
    $('#filtro-servicio').val('todos');
    $('#filtro-responsable').val('todos');
    $('#filtro-prioridad').val('todas');
    $('#chk-vencidos').prop('checked', false);
    $('#chk-proximos').prop('checked', false);

    updateFilterButtonState();
    applyFilters(true);
  }

  function toggleFiltersPanel() {
    const $panel = $('#panel-filtros');
    const isOpen = $panel.hasClass('is-open');

    if (!isOpen && !allCases.length) {
      App.showToast('No hay casos disponibles para filtrar.', 'info');
      return;
    }

    $panel.toggleClass('is-open', !isOpen);
    $panel.attr('aria-hidden', isOpen ? 'true' : 'false');
    $('#btn-filtros').attr('aria-expanded', !isOpen ? 'true' : 'false');
  }

  // --- Eventos del panel de filtros y chips SLA ---
  function bindFilterEvents() {
    $('#panel-filtros select').on('change', function () {
      readFiltersFromPanel();
      updateFilterButtonState();
      applyFilters(true);
    });

    $('#chk-vencidos, #chk-proximos').on('change', function () {
      readFiltersFromPanel();
      updateFilterButtonState();
      applyFilters(true);
    });

    $('#btn-quitar-filtros').on('click', function () {
      resetFilters();
    });
  }

  // --- Inicialización del módulo ---
  function init() {
    App.requireAuth();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'inbox');

    updateTimestamp();
    renderMetrics();

    $('#search-cases').on('input', function () {
      applyFilters(true);
    });

    bindFilterEvents();
    $('#btn-filtros').on('click', toggleFiltersPanel);
    updateFilterButtonState();

    $('#btn-export-top').off('click').on('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      App.showToast('La exportación de casos aún no está habilitada.', 'info');
      return false;
    });

    $('#btn-refresh').on('click', function () {
      loadData(true);
    });

    $(document).on('click', '#inbox-pagination-controls .pagination-btn', function () {
      const target = $(this).data('page');
      if ($(this).prop('disabled')) {
        return;
      }
      if (target === 'prev') {
        goToPage(currentPage - 1);
      } else if (target === 'next') {
        goToPage(currentPage + 1);
      } else {
        goToPage(Number(target));
      }
    });

    $(document).on('click', '#tabla-casos-body tr[data-id]', function (event) {
      if ($(event.target).closest('a, button, input, select, label').length) {
        return;
      }

      const caseId = $(this).data('id');
      const row = findCaseById(caseId);

      if (row) {
        window.location.href = getCaseDetailUrl(row);
      }
    });

    loadData(false);
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
