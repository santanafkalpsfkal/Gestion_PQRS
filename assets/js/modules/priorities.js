/**
 * Módulo Prioridades — CRUD con LocalStorage.
 */
const PrioritiesModule = (function ($) {
  'use strict';

  const DEFAULT_COLOR_BADGE = 'blue';

  const COLOR_BY_NAME = {
    'Baja': 'green',
    'Normal': 'blue',
    'Alta': 'orange',
    'Crítica': 'red'
  };

  let allPriorities = [];
  let activeFilter = 'todos';

  function resolveColorBadge(nombre, existing) {
    if (existing) {
      return existing;
    }
    return COLOR_BY_NAME[nombre] || DEFAULT_COLOR_BADGE;
  }

  function filterPriorities() {
    const search = $('#search-priorities').val().toLowerCase().trim();

    return allPriorities.filter(function (item) {
      const desc = (item.descripcion || '').toLowerCase();
      const matchesSearch =
        !search ||
        item.nombre.toLowerCase().indexOf(search) !== -1 ||
        desc.indexOf(search) !== -1;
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

    $('#priorities-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#priorities-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderNameBadge(row) {
    const color = row.color_badge || DEFAULT_COLOR_BADGE;
    return (
      '<span class="priority-badge priority-badge--' + color + '">' +
        row.nombre +
      '</span>'
    );
  }

  function renderTable(priorities) {
    Table.render({
      tableId: 'priorities-table',
      emptyId: 'priorities-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-prt-nombre',
          render: function (row) {
            return renderNameBadge(row);
          }
        },
        {
          key: 'descripcion',
          label: 'DESCRIPCIÓN',
          className: 'col-prt-descripcion',
          render: function (row) {
            return '<span class="priority-desc">' + (row.descripcion || '—') + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-prt-estado',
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
          className: 'col-prt-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-priority" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-priority" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: priorities
    });

    updateFooter(priorities, allPriorities);
  }

  function getCreateFormHtml() {
    return (
      '<form id="priority-form" class="priority-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="priority-name" class="service-modal-label">' +
            'Nombre <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="priority-name" ' +
            'placeholder="Ej: Alta, Crítica" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="priority-desc" class="service-modal-label">Descripción</label>' +
          '<input type="text" class="form-control service-modal-input" id="priority-desc" ' +
            'placeholder="Descripción de la prioridad...">' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(priority) {
    priority = priority || {};
    return (
      '<form id="priority-form" class="priority-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="priority-name" class="service-modal-label">' +
            'Nombre <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="priority-name" ' +
            'placeholder="Ej: Alta, Crítica" value="' + (priority.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="priority-desc" class="service-modal-label">Descripción</label>' +
          '<input type="text" class="form-control service-modal-input" id="priority-desc" ' +
            'placeholder="Descripción de la prioridad..." value="' + (priority.descripcion || '') + '">' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="priority-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="priority-status">' +
            '<option value="activo"' + (priority.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (priority.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const nombre = $('#priority-name').val().trim();
    $('#priority-name').toggleClass('is-invalid', !nombre);
    return !!nombre;
  }

  function openCreateModal() {
    Modal.form({
      title: 'Crear Prioridad',
      variant: 'priority',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear prioridad',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        const nombre = $('#priority-name').val().trim();

        StorageService.createAdminPriority({
          nombre: nombre,
          descripcion: $('#priority-desc').val().trim(),
          color_badge: resolveColorBadge(nombre),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Prioridad creada correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const priority = StorageService.getAdminPriorityById(id);
    if (!priority) {
      return;
    }

    Modal.form({
      title: 'Editar Prioridad',
      variant: 'priority',
      bodyHtml: getEditFormHtml(priority),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        const nombre = $('#priority-name').val().trim();

        StorageService.updateAdminPriority(id, {
          nombre: nombre,
          descripcion: $('#priority-desc').val().trim(),
          color_badge: resolveColorBadge(nombre, priority.color_badge),
          estado: $('#priority-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Prioridad actualizada.', 'success');
      }
    });
  }

  function deactivatePriority(id, name) {
    StorageService.deactivateAdminPriority(id);
    loadData();
    App.showToast('La prioridad "' + name + '" fue desactivada correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterPriorities());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allPriorities = StorageService.getAdminPriorities();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de prioridades con respaldo local:', error.message);
      allPriorities = StorageService.getAdminPriorities();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'priorities');

    $('#search-priorities').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-priority').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-priority', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-priority', function () {
      deactivatePriority($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
