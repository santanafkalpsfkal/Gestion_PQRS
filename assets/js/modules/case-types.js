/**
 * Módulo Tipos de Caso — CRUD con LocalStorage.
 */
const CaseTypesModule = (function ($) {
  'use strict';

  let allCaseTypes = [];
  let activeFilter = 'todos';
  let editingId = null;

  function filterCaseTypes() {
    const search = $('#search-case-types').val().toLowerCase().trim();

    return allCaseTypes.filter(function (item) {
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

    $('#case-types-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#case-types-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderTable(caseTypes) {
    Table.render({
      tableId: 'case-types-table',
      emptyId: 'case-types-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-ct-nombre',
          render: function (row) {
            return '<span class="service-name">' + row.nombre + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-ct-estado',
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
          className: 'col-ct-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-case-type" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-case-type" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: caseTypes
    });

    updateFooter(caseTypes, allCaseTypes);
  }

  function getCreateFormHtml() {
    return (
      '<form id="case-type-form" class="case-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="case-type-name" class="service-modal-label">Nombre del tipo <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Ej.: Felicitación, Petición, Queja, Reclamo, Sugerencia.</p>' +
          '<input type="text" class="form-control service-modal-input" id="case-type-name" ' +
            'placeholder="Ej: Felicitación, Petición, Queja, Reclamo, Sugerencia" required>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(caseType) {
    caseType = caseType || {};
    return (
      '<form id="case-type-form" class="case-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="case-type-name" class="service-modal-label">Nombre del tipo <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Ej.: Felicitación, Petición, Queja, Reclamo, Sugerencia.</p>' +
          '<input type="text" class="form-control service-modal-input" id="case-type-name" ' +
            'placeholder="Ej: Felicitación, Petición, Queja, Reclamo, Sugerencia" ' +
            'value="' + (caseType.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="case-type-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="case-type-status">' +
            '<option value="activo"' + (caseType.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (caseType.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const nombre = $('#case-type-name').val().trim();
    $('#case-type-name').toggleClass('is-invalid', !nombre);
    return !!nombre;
  }

  function openCreateModal() {
    editingId = null;
    Modal.form({
      title: 'Crear Tipo de Caso',
      variant: 'case-type',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear tipo',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.createAdminCaseType({
          nombre: $('#case-type-name').val().trim(),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Tipo de caso creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const caseType = StorageService.getAdminCaseTypeById(id);
    if (!caseType) {
      return;
    }

    editingId = id;
    Modal.form({
      title: 'Editar Tipo de Caso',
      variant: 'case-type',
      bodyHtml: getEditFormHtml(caseType),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.updateAdminCaseType(id, {
          nombre: $('#case-type-name').val().trim(),
          estado: $('#case-type-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        editingId = null;
        loadData();
        App.showToast('Tipo de caso actualizado.', 'success');
      }
    });
  }

  function deactivateCaseType(id, name) {
    StorageService.deactivateAdminCaseType(id);
    loadData();
    App.showToast('El tipo de caso "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterCaseTypes());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allCaseTypes = StorageService.getAdminCaseTypes();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de tipos de caso con respaldo local:', error.message);
      allCaseTypes = StorageService.getAdminCaseTypes();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'case-types');

    $('#search-case-types').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-case-type').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-case-type', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-case-type', function () {
      deactivateCaseType($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
