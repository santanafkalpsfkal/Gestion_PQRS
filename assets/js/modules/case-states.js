/**
 * Módulo Estados del Caso — CRUD con LocalStorage.
 */
const CaseStatesModule = (function ($) {
  'use strict';

  const DEFAULT_COLOR_BADGE = 'slate';

  const COLOR_BY_NAME = {
    'Radicado': 'blue',
    'Asignado': 'purple',
    'En Gestión': 'orange',
    'Pendiente de Información': 'yellow',
    'Respondido': 'teal',
    'Cerrado': 'slate',
    'Reabierto': 'pink',
    'Anulado': 'slate'
  };

  let allCaseStates = [];
  let activeFilter = 'todos';

  function resolveColorBadge(nombre, existing) {
    if (existing) {
      return existing;
    }
    return COLOR_BY_NAME[nombre] || DEFAULT_COLOR_BADGE;
  }

  function filterCaseStates() {
    const search = $('#search-case-states').val().toLowerCase().trim();

    return allCaseStates.filter(function (item) {
      const matchesSearch = !search || item.nombre.toLowerCase().indexOf(search) !== -1;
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

    $('#case-states-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#case-states-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderNameBadge(row) {
    const color = row.color_badge || DEFAULT_COLOR_BADGE;
    return (
      '<span class="case-state-badge case-state-badge--' + color + '">' +
        row.nombre +
      '</span>'
    );
  }

  function renderFinalStateCell(row) {
    if (row.es_estado_final) {
      return '<span class="case-state-final-badge">Estado final</span>';
    }
    return '<span class="case-state-final-no">No</span>';
  }

  function renderTable(caseStates) {
    Table.render({
      tableId: 'case-states-table',
      emptyId: 'case-states-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-cst-nombre',
          render: function (row) {
            return renderNameBadge(row);
          }
        },
        {
          key: 'es_estado_final',
          label: 'ES ESTADO FINAL',
          className: 'col-cst-final',
          render: function (row) {
            return renderFinalStateCell(row);
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-cst-estado',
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
          className: 'col-cst-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-case-state" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-case-state" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: caseStates
    });

    updateFooter(caseStates, allCaseStates);
  }

  function getCreateFormHtml() {
    return (
      '<form id="case-state-form" class="case-state-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="case-state-name" class="service-modal-label">' +
            'Nombre del estado <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="case-state-name" ' +
            'placeholder="Ej: En Gestión, Respondido" required>' +
        '</div>' +
        '<div class="case-state-checkbox-field">' +
          '<div class="case-state-checkbox-row">' +
            '<input type="checkbox" class="form-check-input" id="case-state-final" ' +
              'name="case-state-final" value="1">' +
            '<label for="case-state-final" class="case-state-checkbox-label">Es estado final</label>' +
          '</div>' +
          '<p class="case-state-checkbox-hint">' +
            'Los estados finales (Cerrado, Anulado) no permiten más acciones sobre el caso. ' +
            'El semáforo SLA se muestra en gris.' +
          '</p>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(caseState) {
    caseState = caseState || {};
    return (
      '<form id="case-state-form" class="case-state-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="case-state-name" class="service-modal-label">' +
            'Nombre del estado <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="case-state-name" ' +
            'placeholder="Ej: En Gestión, Respondido" value="' + (caseState.nombre || '') + '" required>' +
        '</div>' +
        '<div class="case-state-checkbox-field">' +
          '<div class="case-state-checkbox-row">' +
            '<input type="checkbox" class="form-check-input" id="case-state-final" ' +
              'name="case-state-final" value="1"' +
              (caseState.es_estado_final ? ' checked' : '') + '>' +
            '<label for="case-state-final" class="case-state-checkbox-label">Es estado final</label>' +
          '</div>' +
          '<p class="case-state-checkbox-hint">' +
            'Los estados finales (Cerrado, Anulado) no permiten más acciones sobre el caso. ' +
            'El semáforo SLA se muestra en gris.' +
          '</p>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="case-state-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="case-state-status">' +
            '<option value="activo"' + (caseState.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (caseState.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const nombre = $('#case-state-name').val().trim();
    $('#case-state-name').toggleClass('is-invalid', !nombre);
    return !!nombre;
  }

  function openCreateModal() {
    Modal.form({
      title: 'Crear Estado',
      variant: 'case-state',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear estado',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        const nombre = $('#case-state-name').val().trim();
        const esEstadoFinal = $('#case-state-final').is(':checked');

        StorageService.createAdminCaseState({
          nombre: nombre,
          es_estado_final: esEstadoFinal,
          color_badge: resolveColorBadge(nombre),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Estado del caso creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const caseState = StorageService.getAdminCaseStateById(id);
    if (!caseState) {
      return;
    }

    Modal.form({
      title: 'Editar Estado',
      variant: 'case-state',
      bodyHtml: getEditFormHtml(caseState),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        const nombre = $('#case-state-name').val().trim();
        const esEstadoFinal = $('#case-state-final').is(':checked');

        StorageService.updateAdminCaseState(id, {
          nombre: nombre,
          es_estado_final: esEstadoFinal,
          color_badge: resolveColorBadge(nombre, caseState.color_badge),
          estado: $('#case-state-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Estado del caso actualizado.', 'success');
      }
    });
  }

  function deactivateCaseState(id, name) {
    StorageService.deactivateAdminCaseState(id);
    loadData();
    App.showToast('El estado "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterCaseStates());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allCaseStates = StorageService.getAdminCaseStates();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de estados del caso con respaldo local:', error.message);
      allCaseStates = StorageService.getAdminCaseStates();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'case-states');

    $('#search-case-states').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-case-state').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-case-state', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-case-state', function () {
      deactivateCaseState($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
