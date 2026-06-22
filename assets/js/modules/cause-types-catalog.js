/**
 * Módulo Tipos de Causa — CRUD con LocalStorage.
 */
const CauseTypesCatalogModule = (function ($) {
  'use strict';

  let allCauseTypes = [];
  let categories = [];
  let activeFilter = 'todos';

  function filterCauseTypes() {
    const search = $('#search-cause-types').val().toLowerCase().trim();

    return allCauseTypes.filter(function (item) {
      const matchesSearch =
        !search ||
        item.nombre.toLowerCase().indexOf(search) !== -1 ||
        item.categoria.toLowerCase().indexOf(search) !== -1;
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

    $('#cause-types-catalog-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#cause-types-catalog-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderTable(causeTypes) {
    Table.render({
      tableId: 'cause-types-catalog-table',
      emptyId: 'cause-types-catalog-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-tcau-nombre',
          render: function (row) {
            return '<span class="cause-type-name" title="' + row.nombre + '">' + row.nombre + '</span>';
          }
        },
        {
          key: 'categoria',
          label: 'CATEGORÍA',
          className: 'col-tcau-categoria',
          render: function (row) {
            return '<span class="cause-type-category">' + row.categoria + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-tcau-estado',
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
          className: 'col-tcau-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-cause-type" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-cause-type" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: causeTypes
    });

    updateFooter(causeTypes, allCauseTypes);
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

  function getCreateFormHtml() {
    return (
      '<form id="cause-type-catalog-form" class="cause-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="cause-type-category" class="service-modal-label">' +
            'Categoría <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="cause-type-category" required>' +
            getCategoryOptions() +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cause-type-name" class="service-modal-label">' +
            'Nombre de la causa <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="cause-type-name" ' +
            'placeholder="Ej: Cobro duplicado de cuota" required>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(causeType) {
    causeType = causeType || {};
    return (
      '<form id="cause-type-catalog-form" class="cause-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="cause-type-category" class="service-modal-label">' +
            'Categoría <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="cause-type-category" required>' +
            getCategoryOptions(causeType.categoria) +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cause-type-name" class="service-modal-label">' +
            'Nombre de la causa <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="cause-type-name" ' +
            'placeholder="Ej: Cobro duplicado de cuota" value="' + (causeType.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="cause-type-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="cause-type-status">' +
            '<option value="activo"' + (causeType.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (causeType.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const categoria = $('#cause-type-category').val();
    const nombre = $('#cause-type-name').val().trim();
    $('#cause-type-category').toggleClass('is-invalid', !categoria);
    $('#cause-type-name').toggleClass('is-invalid', !nombre);
    return !!categoria && !!nombre;
  }

  function openCreateModal() {
    Modal.form({
      title: 'Crear Tipo de Causa',
      variant: 'cause-type-catalog',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear causa',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.createAdminCauseType({
          categoria: $('#cause-type-category').val(),
          nombre: $('#cause-type-name').val().trim(),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Tipo de causa creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const causeType = StorageService.getAdminCauseTypeById(id);
    if (!causeType) {
      return;
    }

    Modal.form({
      title: 'Editar Tipo de Causa',
      variant: 'cause-type-catalog',
      bodyHtml: getEditFormHtml(causeType),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.updateAdminCauseType(id, {
          categoria: $('#cause-type-category').val(),
          nombre: $('#cause-type-name').val().trim(),
          estado: $('#cause-type-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Tipo de causa actualizado.', 'success');
      }
    });
  }

  function deactivateCauseType(id, name) {
    StorageService.deactivateAdminCauseType(id);
    loadData();
    App.showToast('El tipo de causa "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterCauseTypes());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allCauseTypes = StorageService.getAdminCauseTypes();
      categories = StorageService.getAdminCategories();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de tipos de causa con respaldo local:', error.message);
      allCauseTypes = StorageService.getAdminCauseTypes();
      categories = StorageService.getAdminCategories();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'cause-types');

    $('#search-cause-types').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-cause-type').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-cause-type', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-cause-type', function () {
      deactivateCauseType($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
