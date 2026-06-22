/**
 * Módulo Prioridades por Categoría — CRUD con LocalStorage.
 */
const PrioritiesCategoryModule = (function ($) {
  'use strict';

  const COLOR_BY_PRIORITY = {
    'Baja': 'green',
    'Normal': 'blue',
    'Alta': 'orange',
    'Crítica': 'red'
  };

  let allConfigs = [];
  let categories = [];
  let priorities = [];
  let activeFilter = 'todos';

  function resolveColorBadge(prioridad) {
    return COLOR_BY_PRIORITY[prioridad] || 'blue';
  }

  function filterConfigs() {
    const search = $('#search-cat-priorities').val().toLowerCase().trim();

    return allConfigs.filter(function (item) {
      const matchesSearch =
        !search ||
        item.categoria.toLowerCase().indexOf(search) !== -1 ||
        item.prioridad.toLowerCase().indexOf(search) !== -1;
      const matchesFilter =
        activeFilter === 'todos' ||
        (activeFilter === 'activos' && item.estado === 'activo') ||
        (activeFilter === 'inactivos' && item.estado === 'inactivo');

      return matchesSearch && matchesFilter;
    });
  }

  function updateFooter(filtered, total) {
    const activos = total.filter(function (item) { return item.estado === 'activo'; }).length;
    const inactivos = total.filter(function (item) { return item.estado === 'inactivo'; }).length;

    $('#cat-priorities-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#cat-priorities-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderPriorityBadge(row) {
    const color = row.color_badge || resolveColorBadge(row.prioridad);
    return (
      '<span class="priority-badge priority-badge--' + color + '">' +
        row.prioridad +
      '</span>'
    );
  }

  function renderDefaultCell(row) {
    if (row.predeterminada) {
      return '<span class="cat-priority-default-yes">Sí — Default</span>';
    }
    return '<span class="cat-priority-default-no">No</span>';
  }

  function renderTable(configs) {
    Table.render({
      tableId: 'cat-priorities-table',
      emptyId: 'cat-priorities-empty',
      columns: [
        {
          key: 'categoria',
          label: 'CATEGORÍA',
          className: 'col-cpc-categoria',
          render: function (row) {
            return '<span class="cat-priority-category">' + row.categoria + '</span>';
          }
        },
        {
          key: 'prioridad',
          label: 'PRIORIDAD',
          className: 'col-cpc-prioridad',
          render: function (row) {
            return renderPriorityBadge(row);
          }
        },
        {
          key: 'predeterminada',
          label: 'PREDETERMINADA',
          className: 'col-cpc-predeterminada',
          render: function (row) {
            return renderDefaultCell(row);
          }
        },
        {
          key: 'sla_horas',
          label: 'SLA (HORAS)',
          className: 'col-cpc-sla',
          render: function (row) {
            return '<span class="cat-priority-sla">' + row.sla_horas + 'h</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-cpc-estado',
          render: function (row) {
            if (row.estado === 'activo') {
              return '<span class="status-pill status-pill--active">Activo</span>';
            }
            return '<span class="status-pill status-pill--inactive">Inactivo</span>';
          }
        },
        {
          key: 'acciones',
          label: 'ACCIONES',
          className: 'col-cpc-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-cat-priority" ' +
                  'data-id="' + row.id + '" aria-label="Editar configuración">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-cat-priority" ' +
                    'data-id="' + row.id + '" data-name="' + row.categoria + ' — ' + row.prioridad + '" ' +
                    'aria-label="Desactivar configuración">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: configs
    });

    updateFooter(configs, allConfigs);
  }

  function getCategoryOptions(selected) {
    const activeCategories = categories.filter(function (item) {
      return item.estado === 'activo';
    });
    let html = '<option value="" disabled' + (selected ? '' : ' selected') + '>Seleccionar categoría...</option>';
    activeCategories.forEach(function (item) {
      html += '<option value="' + item.nombre + '"' +
        (selected === item.nombre ? ' selected' : '') + '>' + item.nombre + '</option>';
    });
    return html;
  }

  function getPriorityOptions(selected) {
    const activePriorities = priorities.filter(function (item) {
      return item.estado === 'activo';
    });
    let html = '<option value="" disabled' + (selected ? '' : ' selected') + '>Seleccionar prioridad...</option>';
    activePriorities.forEach(function (item) {
      html += '<option value="' + item.nombre + '"' +
        (selected === item.nombre ? ' selected' : '') + '>' + item.nombre + '</option>';
    });
    return html;
  }

  function getCreateFormHtml() {
    return (
      '<form id="cat-priority-form" class="cat-priority-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="cat-priority-category" class="service-modal-label">' +
            'Categoría <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="cat-priority-category" required>' +
            getCategoryOptions() +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cat-priority-priority" class="service-modal-label">' +
            'Prioridad <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="cat-priority-priority" required>' +
            getPriorityOptions() +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cat-priority-sla" class="service-modal-label">' +
            'Tiempo SLA (horas) <span class="required">*</span>' +
          '</label>' +
          '<p class="cat-priority-field-hint">Horas hábiles para resolver un caso con esta prioridad en esta categoría.</p>' +
          '<input type="number" class="form-control service-modal-input" id="cat-priority-sla" ' +
            'min="1" step="1" value="72" required>' +
        '</div>' +
        '<div class="case-state-checkbox-field">' +
          '<div class="case-state-checkbox-row">' +
            '<input type="checkbox" class="form-check-input" id="cat-priority-default" value="1">' +
            '<label for="cat-priority-default" class="case-state-checkbox-label">' +
              'Marcar como prioridad predeterminada' +
            '</label>' +
          '</div>' +
          '<p class="case-state-checkbox-hint">' +
            'Esta prioridad se asignará automáticamente a todos los casos nuevos de la categoría seleccionada. ' +
            'Solo puede existir una predeterminada por categoría.' +
          '</p>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(config) {
    config = config || {};
    return (
      '<form id="cat-priority-form" class="cat-priority-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="cat-priority-category" class="service-modal-label">' +
            'Categoría <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="cat-priority-category" required>' +
            getCategoryOptions(config.categoria) +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cat-priority-priority" class="service-modal-label">' +
            'Prioridad <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="cat-priority-priority" required>' +
            getPriorityOptions(config.prioridad) +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cat-priority-sla" class="service-modal-label">' +
            'Tiempo SLA (horas) <span class="required">*</span>' +
          '</label>' +
          '<p class="cat-priority-field-hint">Horas hábiles para resolver un caso con esta prioridad en esta categoría.</p>' +
          '<input type="number" class="form-control service-modal-input" id="cat-priority-sla" ' +
            'min="1" step="1" value="' + (config.sla_horas || 72) + '" required>' +
        '</div>' +
        '<div class="case-state-checkbox-field">' +
          '<div class="case-state-checkbox-row">' +
            '<input type="checkbox" class="form-check-input" id="cat-priority-default" value="1"' +
              (config.predeterminada ? ' checked' : '') + '>' +
            '<label for="cat-priority-default" class="case-state-checkbox-label">' +
              'Marcar como prioridad predeterminada' +
            '</label>' +
          '</div>' +
          '<p class="case-state-checkbox-hint">' +
            'Esta prioridad se asignará automáticamente a todos los casos nuevos de la categoría seleccionada. ' +
            'Solo puede existir una predeterminada por categoría.' +
          '</p>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cat-priority-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="cat-priority-status">' +
            '<option value="activo"' + (config.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (config.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const categoria = $('#cat-priority-category').val();
    const prioridad = $('#cat-priority-priority').val();
    const sla = parseInt($('#cat-priority-sla').val(), 10);

    $('#cat-priority-category').toggleClass('is-invalid', !categoria);
    $('#cat-priority-priority').toggleClass('is-invalid', !prioridad);
    $('#cat-priority-sla').toggleClass('is-invalid', !sla || sla < 1);

    return !!categoria && !!prioridad && sla >= 1;
  }

  function openCreateModal() {
    Modal.form({
      title: 'Nueva Configuración',
      subtitle: 'Prioridad y SLA por categoría',
      variant: 'priority-category',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear configuración',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        const categoria = $('#cat-priority-category').val();
        const prioridad = $('#cat-priority-priority').val();

        StorageService.createAdminCategoryPriority({
          categoria: categoria,
          prioridad: prioridad,
          sla_horas: parseInt($('#cat-priority-sla').val(), 10),
          predeterminada: $('#cat-priority-default').is(':checked'),
          color_badge: resolveColorBadge(prioridad),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Configuración creada correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const config = StorageService.getAdminCategoryPriorityById(id);
    if (!config) {
      return;
    }

    Modal.form({
      title: 'Editar Configuración',
      subtitle: 'Prioridad y SLA por categoría',
      variant: 'priority-category',
      bodyHtml: getEditFormHtml(config),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        const categoria = $('#cat-priority-category').val();
        const prioridad = $('#cat-priority-priority').val();

        StorageService.updateAdminCategoryPriority(id, {
          categoria: categoria,
          prioridad: prioridad,
          sla_horas: parseInt($('#cat-priority-sla').val(), 10),
          predeterminada: $('#cat-priority-default').is(':checked'),
          color_badge: resolveColorBadge(prioridad),
          estado: $('#cat-priority-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Configuración actualizada.', 'success');
      }
    });
  }

  function deactivateConfig(id, name) {
    StorageService.deactivateAdminCategoryPriority(id);
    loadData();
    App.showToast('La configuración "' + name + '" fue desactivada correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterConfigs());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allConfigs = StorageService.getAdminCategoryPriorities();
      categories = StorageService.getAdminCategories();
      priorities = StorageService.getAdminPriorities();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de prioridades por categoría con respaldo local:', error.message);
      allConfigs = StorageService.getAdminCategoryPriorities();
      categories = StorageService.getAdminCategories();
      priorities = StorageService.getAdminPriorities();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'priorities-category');

    $('#search-cat-priorities').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-cat-priority').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-cat-priority', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-cat-priority', function () {
      deactivateConfig($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
