/**
 * Módulo Tipos de Identificación — CRUD con LocalStorage.
 */
const IdTypesModule = (function ($) {
  'use strict';

  let allIdTypes = [];
  let activeFilter = 'todos';
  let editingId = null;

  function filterIdTypes() {
    const search = $('#search-id-types').val().toLowerCase().trim();

    return allIdTypes.filter(function (item) {
      const matchesSearch =
        !search ||
        item.codigo.toLowerCase().indexOf(search) !== -1 ||
        item.nombre.toLowerCase().indexOf(search) !== -1;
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

    $('#id-types-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#id-types-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderTable(idTypes) {
    Table.render({
      tableId: 'id-types-table',
      emptyId: 'id-types-empty',
      columns: [
        {
          key: 'codigo',
          label: 'CÓDIGO',
          className: 'col-tid-codigo',
          render: function (row) {
            return '<span class="id-type-code">' + row.codigo + '</span>';
          }
        },
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-tid-nombre',
          render: function (row) {
            return '<span class="id-type-name">' + row.nombre + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-tid-estado',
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
          className: 'col-tid-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-id-type" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-id-type" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: idTypes
    });

    updateFooter(idTypes, allIdTypes);
  }

  function getCreateFormHtml() {
    return (
      '<form id="id-type-form" class="case-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="id-type-code" class="service-modal-label">Código <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Ej.: CC, CE, NIT, PA.</p>' +
          '<input type="text" class="form-control service-modal-input" id="id-type-code" ' +
            'placeholder="Ej: CC" maxlength="10" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="id-type-name" class="service-modal-label">Nombre <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Ej.: Cédula de Ciudadanía, Pasaporte.</p>' +
          '<input type="text" class="form-control service-modal-input" id="id-type-name" ' +
            'placeholder="Ej: Cédula de Ciudadanía" required>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(idType) {
    idType = idType || {};
    return (
      '<form id="id-type-form" class="case-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="id-type-code" class="service-modal-label">Código <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Ej.: CC, CE, NIT, PA.</p>' +
          '<input type="text" class="form-control service-modal-input" id="id-type-code" ' +
            'placeholder="Ej: CC" maxlength="10" value="' + (idType.codigo || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="id-type-name" class="service-modal-label">Nombre <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Ej.: Cédula de Ciudadanía, Pasaporte.</p>' +
          '<input type="text" class="form-control service-modal-input" id="id-type-name" ' +
            'placeholder="Ej: Cédula de Ciudadanía" value="' + (idType.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="id-type-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="id-type-status">' +
            '<option value="activo"' + (idType.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (idType.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const codigo = $('#id-type-code').val().trim();
    const nombre = $('#id-type-name').val().trim();
    $('#id-type-code').toggleClass('is-invalid', !codigo);
    $('#id-type-name').toggleClass('is-invalid', !nombre);
    return !!codigo && !!nombre;
  }

  function openCreateModal() {
    editingId = null;
    Modal.form({
      title: 'Crear Tipo de Identificación',
      variant: 'case-type',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear tipo',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.createAdminIdType({
          codigo: $('#id-type-code').val().trim().toUpperCase(),
          nombre: $('#id-type-name').val().trim(),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Tipo de identificación creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const idType = StorageService.getAdminIdTypeById(id);
    if (!idType) {
      return;
    }

    editingId = id;
    Modal.form({
      title: 'Editar Tipo de Identificación',
      variant: 'case-type',
      bodyHtml: getEditFormHtml(idType),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.updateAdminIdType(id, {
          codigo: $('#id-type-code').val().trim().toUpperCase(),
          nombre: $('#id-type-name').val().trim(),
          estado: $('#id-type-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        editingId = null;
        loadData();
        App.showToast('Tipo de identificación actualizado.', 'success');
      }
    });
  }

  function deactivateIdType(id, name) {
    StorageService.deactivateAdminIdType(id);
    loadData();
    App.showToast('El tipo de identificación "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterIdTypes());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allIdTypes = StorageService.getAdminIdTypes();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de tipos de identificación con respaldo local:', error.message);
      allIdTypes = StorageService.getAdminIdTypes();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'id-types');

    $('#search-id-types').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-id-type').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-id-type', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-id-type', function () {
      deactivateIdType($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
