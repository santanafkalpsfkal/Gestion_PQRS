/**
 * Módulo Servicios — CRUD con LocalStorage.
 */
const ServicesModule = (function ($) {
  'use strict';

  let allServices = [];
  let activeFilter = 'todos';
  let editingId = null;

  function filterServices() {
    const search = $('#search-services').val().toLowerCase().trim();

    return allServices.filter(function (item) {
      const matchesSearch = !search ||
        item.nombre.toLowerCase().indexOf(search) !== -1 ||
        item.descripcion.toLowerCase().indexOf(search) !== -1;

      const matchesFilter =
        activeFilter === 'todos' ||
        (activeFilter === 'activos' && item.estado === 'activo') ||
        (activeFilter === 'inactivos' && item.estado === 'inactivo');

      return matchesSearch && matchesFilter;
    });
  }

  function updateFooter(filtered, total) {
    const activos = total.filter(function (s) { return s.estado === 'activo'; }).length;
    const inactivos = total.filter(function (s) { return s.estado === 'inactivo'; }).length;

    $('#services-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#services-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderTable(services) {
    Table.render({
      tableId: 'services-table',
      emptyId: 'services-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          render: function (row) {
            return '<span class="service-name">' + row.nombre + '</span>';
          }
        },
        {
          key: 'descripcion',
          label: 'DESCRIPCIÓN',
          className: 'col-description',
          render: function (row) {
            return '<span class="service-desc">' + row.descripcion + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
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
          className: 'text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-service" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-service" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: services
    });

    updateFooter(services, allServices);
  }

  function getCreateFormHtml() {
    return (
      '<form id="service-form" class="service-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="service-name" class="service-modal-label">Nombre del servicio <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="service-name" ' +
            'placeholder="Ej: Crédito, Ahorro, Canales Digitales" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="service-description" class="service-modal-label">Descripción</label>' +
          '<p class="service-modal-hint">Breve descripción de los productos incluidos en este servicio</p>' +
          '<textarea class="form-control service-modal-input" id="service-description" rows="4" ' +
            'placeholder="Descripción del servicio..."></textarea>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(service) {
    service = service || {};
    return (
      '<form id="service-form" class="service-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="service-name" class="service-modal-label">Nombre del servicio <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="service-name" ' +
            'placeholder="Ej: Crédito, Ahorro, Canales Digitales" value="' + (service.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="service-description" class="service-modal-label">Descripción</label>' +
          '<p class="service-modal-hint">Breve descripción de los productos incluidos en este servicio</p>' +
          '<textarea class="form-control service-modal-input" id="service-description" rows="4" ' +
            'placeholder="Descripción del servicio...">' + (service.descripcion || '') + '</textarea>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="service-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="service-status">' +
            '<option value="activo"' + (service.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (service.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function openCreateModal() {
    editingId = null;
    Modal.form({
      title: 'Crear Servicio',
      subtitle: 'Complete los campos requeridos para el servicio',
      variant: 'service',
      hideCloseButton: true,
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear servicio',
      onSave: function () {
        const nombre = $('#service-name').val().trim();
        const descripcion = $('#service-description').val().trim();

        if (!nombre) {
          $('#service-name').addClass('is-invalid');
          return;
        }

        StorageService.createService({ nombre: nombre, descripcion: descripcion, estado: 'activo' });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Servicio creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const service = StorageService.getServiceById(id);
    if (!service) {
      return;
    }

    editingId = id;
    Modal.form({
      title: 'Editar Servicio',
      subtitle: 'Modifique los campos del servicio',
      variant: 'service',
      hideCloseButton: true,
      bodyHtml: getEditFormHtml(service),
      saveText: 'Guardar cambios',
      onSave: function () {
        const nombre = $('#service-name').val().trim();
        const descripcion = $('#service-description').val().trim();
        const estado = $('#service-status').val();

        if (!nombre) {
          $('#service-name').addClass('is-invalid');
          return;
        }

        StorageService.updateService(id, { nombre: nombre, descripcion: descripcion, estado: estado });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        editingId = null;
        loadData();
        App.showToast('Servicio actualizado.', 'success');
      }
    });
  }

  function deactivateService(id, name) {
    StorageService.deactivateService(id);
    loadData();
    App.showToast('El servicio "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterServices());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allServices = StorageService.getServices();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de servicios con respaldo local:', error.message);
      allServices = StorageService.getServices();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'services');

    $('#search-services').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-service').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-service', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-service', function () {
      deactivateService($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
