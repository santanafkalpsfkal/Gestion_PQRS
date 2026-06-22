/**
 * Módulo Tipos de Solución — CRUD con LocalStorage.
 */
const SolutionTypesCatalogModule = (function ($) {
  'use strict';

  let allSolutionTypes = [];
  let categories = [];
  let activeFilter = 'todos';

  function filterSolutionTypes() {
    const search = $('#search-solution-types').val().toLowerCase().trim();

    return allSolutionTypes.filter(function (item) {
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

    $('#solution-types-catalog-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#solution-types-catalog-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderTable(solutionTypes) {
    Table.render({
      tableId: 'solution-types-catalog-table',
      emptyId: 'solution-types-catalog-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-tsol-nombre',
          render: function (row) {
            return '<span class="solution-type-name" title="' + row.nombre + '">' + row.nombre + '</span>';
          }
        },
        {
          key: 'categoria',
          label: 'CATEGORÍA',
          className: 'col-tsol-categoria',
          render: function (row) {
            return '<span class="solution-type-category">' + row.categoria + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-tsol-estado',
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
          className: 'col-tsol-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-solution-type" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-solution-type" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: solutionTypes
    });

    updateFooter(solutionTypes, allSolutionTypes);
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
      '<form id="solution-type-catalog-form" class="cause-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="solution-type-category" class="service-modal-label">' +
            'Categoría <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="solution-type-category" required>' +
            getCategoryOptions() +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="solution-type-name" class="service-modal-label">' +
            'Nombre del tipo de solución <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="solution-type-name" ' +
            'placeholder="Ej: Reversión de cobro, Emisión de certificado" required>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(solutionType) {
    solutionType = solutionType || {};
    return (
      '<form id="solution-type-catalog-form" class="cause-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="solution-type-category" class="service-modal-label">' +
            'Categoría <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="solution-type-category" required>' +
            getCategoryOptions(solutionType.categoria) +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="solution-type-name" class="service-modal-label">' +
            'Nombre del tipo de solución <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="solution-type-name" ' +
            'placeholder="Ej: Reversión de cobro, Emisión de certificado" value="' + (solutionType.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="solution-type-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="solution-type-status">' +
            '<option value="activo"' + (solutionType.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (solutionType.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const categoria = $('#solution-type-category').val();
    const nombre = $('#solution-type-name').val().trim();
    $('#solution-type-category').toggleClass('is-invalid', !categoria);
    $('#solution-type-name').toggleClass('is-invalid', !nombre);
    return !!categoria && !!nombre;
  }

  function openCreateModal() {
    Modal.form({
      title: 'Crear Tipo de Solución',
      variant: 'cause-type-catalog',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear tipo',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.createAdminSolutionType({
          categoria: $('#solution-type-category').val(),
          nombre: $('#solution-type-name').val().trim(),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Tipo de solución creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const solutionType = StorageService.getAdminSolutionTypeById(id);
    if (!solutionType) {
      return;
    }

    Modal.form({
      title: 'Editar Tipo de Solución',
      variant: 'cause-type-catalog',
      bodyHtml: getEditFormHtml(solutionType),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.updateAdminSolutionType(id, {
          categoria: $('#solution-type-category').val(),
          nombre: $('#solution-type-name').val().trim(),
          estado: $('#solution-type-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Tipo de solución actualizado.', 'success');
      }
    });
  }

  function deactivateSolutionType(id, name) {
    StorageService.deactivateAdminSolutionType(id);
    loadData();
    App.showToast('El tipo de solución "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterSolutionTypes());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allSolutionTypes = StorageService.getAdminSolutionTypes();
      categories = StorageService.getAdminCategories();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de tipos de solución con respaldo local:', error.message);
      allSolutionTypes = StorageService.getAdminSolutionTypes();
      categories = StorageService.getAdminCategories();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'solution-types');

    $('#search-solution-types').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-solution-type').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-solution-type', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-solution-type', function () {
      deactivateSolutionType($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
