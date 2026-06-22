/**
 * Módulo Responsables — CRUD con LocalStorage.
 */
const AssigneesModule = (function ($) {
  'use strict';

  let allAssignees = [];
  let activeFilter = 'todos';

  function filterAssignees() {
    const search = $('#search-assignees').val().toLowerCase().trim();

    return allAssignees.filter(function (item) {
      const searchFields = [
        item.nombre, item.cargo, item.area, item.correo
      ].join(' ').toLowerCase();

      const matchesSearch = !search || searchFields.indexOf(search) !== -1;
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

    $('#assignees-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#assignees-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function buildInitials(nombre) {
    const parts = (nombre || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return '??';
    }
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  function renderTable(assignees) {
    Table.render({
      tableId: 'assignees-table',
      emptyId: 'assignees-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-rsp-nombre',
          render: function (row) {
            return (
              '<div class="system-user-profile">' +
                '<div class="system-user-avatar" aria-hidden="true">' + buildInitials(row.nombre) + '</div>' +
                '<div class="system-user-info">' +
                  '<span class="system-user-name" title="' + row.nombre + '">' + row.nombre + '</span>' +
                '</div>' +
              '</div>'
            );
          }
        },
        {
          key: 'cargo',
          label: 'CARGO',
          className: 'col-rsp-cargo',
          render: function (row) {
            return '<span class="assignee-meta" title="' + row.cargo + '">' + row.cargo + '</span>';
          }
        },
        {
          key: 'area',
          label: 'ÁREA',
          className: 'col-rsp-area',
          render: function (row) {
            return '<span class="assignee-meta" title="' + row.area + '">' + row.area + '</span>';
          }
        },
        {
          key: 'correo',
          label: 'CORREO',
          className: 'col-rsp-correo',
          render: function (row) {
            return '<a href="mailto:' + row.correo + '" class="system-user-email cell-email" title="' + row.correo + '">' + row.correo + '</a>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-rsp-estado',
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
          className: 'col-rsp-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-assignee" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-assignee" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: assignees
    });

    updateFooter(assignees, allAssignees);
  }

  function getAreaOptions(selected) {
    const areas = [];
    allAssignees.forEach(function (item) {
      if (item.area && areas.indexOf(item.area) === -1) {
        areas.push(item.area);
      }
    });
    areas.sort();
    return areas.map(function (area) {
      const isSelected = selected === area ? ' selected' : '';
      return '<option value="' + area + '"' + isSelected + '>' + area + '</option>';
    }).join('');
  }

  function getCreateFormHtml() {
    return (
      '<form id="assignee-form" class="service-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-name" class="service-modal-label">Nombre completo <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="assignee-name" ' +
            'placeholder="Nombre del responsable" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-role" class="service-modal-label">Cargo <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="assignee-role" ' +
            'placeholder="Ej: Analista de Crédito Senior" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-area" class="service-modal-label">Área <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="assignee-area" ' +
            'list="assignee-area-list" placeholder="Ej: Cartera y Crédito" required>' +
          '<datalist id="assignee-area-list">' + getAreaOptions() + '</datalist>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-email" class="service-modal-label">Correo <span class="required">*</span></label>' +
          '<input type="email" class="form-control service-modal-input" id="assignee-email" ' +
            'placeholder="nombre@cooperativa.com.co" required>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(assignee) {
    assignee = assignee || {};
    return (
      '<form id="assignee-form" class="service-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-name" class="service-modal-label">Nombre completo <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="assignee-name" ' +
            'placeholder="Nombre del responsable" value="' + (assignee.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-role" class="service-modal-label">Cargo <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="assignee-role" ' +
            'placeholder="Ej: Analista de Crédito Senior" value="' + (assignee.cargo || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-area" class="service-modal-label">Área <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="assignee-area" ' +
            'list="assignee-area-list" placeholder="Ej: Cartera y Crédito" value="' + (assignee.area || '') + '" required>' +
          '<datalist id="assignee-area-list">' + getAreaOptions(assignee.area) + '</datalist>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-email" class="service-modal-label">Correo <span class="required">*</span></label>' +
          '<input type="email" class="form-control service-modal-input" id="assignee-email" ' +
            'placeholder="nombre@cooperativa.com.co" value="' + (assignee.correo || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="assignee-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="assignee-status">' +
            '<option value="activo"' + (assignee.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (assignee.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    let valid = true;
    const nombre = $('#assignee-name').val().trim();
    const cargo = $('#assignee-role').val().trim();
    const area = $('#assignee-area').val().trim();
    const correo = $('#assignee-email').val().trim();

    $('#assignee-name, #assignee-role, #assignee-area, #assignee-email').removeClass('is-invalid');

    if (!nombre) {
      $('#assignee-name').addClass('is-invalid');
      valid = false;
    }
    if (!cargo) {
      $('#assignee-role').addClass('is-invalid');
      valid = false;
    }
    if (!area) {
      $('#assignee-area').addClass('is-invalid');
      valid = false;
    }
    if (!correo || correo.indexOf('@') === -1) {
      $('#assignee-email').addClass('is-invalid');
      valid = false;
    }

    return valid;
  }

  function openCreateModal() {
    Modal.form({
      title: 'Crear Responsable',
      subtitle: 'Registre una persona del catálogo de responsables para asignación de casos.',
      variant: 'service',
      hideCloseButton: true,
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear responsable',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.createAdminAssignee({
          nombre: $('#assignee-name').val().trim(),
          cargo: $('#assignee-role').val().trim(),
          area: $('#assignee-area').val().trim(),
          correo: $('#assignee-email').val().trim(),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Responsable creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const assignee = StorageService.getAdminAssigneeById(id);
    if (!assignee) {
      return;
    }

    Modal.form({
      title: 'Editar Responsable',
      subtitle: 'Actualice los datos del responsable en el catálogo.',
      variant: 'service',
      hideCloseButton: true,
      bodyHtml: getEditFormHtml(assignee),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.updateAdminAssignee(id, {
          nombre: $('#assignee-name').val().trim(),
          cargo: $('#assignee-role').val().trim(),
          area: $('#assignee-area').val().trim(),
          correo: $('#assignee-email').val().trim(),
          estado: $('#assignee-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Responsable actualizado.', 'success');
      }
    });
  }

  function deactivateAssignee(id, name) {
    StorageService.deactivateAdminAssignee(id);
    loadData();
    App.showToast('El responsable "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterAssignees());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allAssignees = StorageService.getAdminAssignees();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de responsables con respaldo local:', error.message);
      allAssignees = StorageService.getAdminAssignees();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'assignees');

    $('#search-assignees').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-assignee').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-assignee', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-assignee', function () {
      deactivateAssignee($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
