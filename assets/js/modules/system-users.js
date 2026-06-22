/**
 * Módulo Usuarios del Sistema — CRUD con LocalStorage.
 */
const SystemUsersModule = (function ($) {
  'use strict';

  let allSystemUsers = [];
  let activeFilter = 'todos';

  const ROLE_LABELS = {
    administrador: 'Administrador',
    supervisor: 'Supervisor',
    operador: 'Operador'
  };

  function filterSystemUsers() {
    const search = $('#search-system-users').val().toLowerCase().trim();

    return allSystemUsers.filter(function (item) {
      const searchFields = [
        item.nombre,
        item.correo,
        ROLE_LABELS[item.rol] || item.rol,
        item.iniciales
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

    $('#system-users-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#system-users-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function getRoleBadge(rol) {
    const label = ROLE_LABELS[rol] || rol;
    if (rol === 'administrador') {
      return '<span class="role-pill role-pill--admin">' + label + '</span>';
    }
    if (rol === 'supervisor') {
      return '<span class="role-pill role-pill--supervisor">' + label + '</span>';
    }
    return '<span class="role-pill role-pill--operator">' + label + '</span>';
  }

  function renderTable(systemUsers) {
    Table.render({
      tableId: 'system-users-table',
      emptyId: 'system-users-empty',
      columns: [
        {
          key: 'colaborador',
          label: 'COLABORADOR',
          className: 'col-sys-colaborador',
          render: function (row) {
            return (
              '<div class="system-user-profile">' +
                '<div class="system-user-avatar" aria-hidden="true">' + row.iniciales + '</div>' +
                '<div class="system-user-info">' +
                  '<span class="system-user-name" title="' + row.nombre + '">' + row.nombre + '</span>' +
                  '<span class="system-user-email">' + row.correo + '</span>' +
                '</div>' +
              '</div>'
            );
          }
        },
        {
          key: 'rol',
          label: 'ROL / PERFIL',
          className: 'col-sys-rol',
          render: function (row) {
            return getRoleBadge(row.rol);
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-sys-estado',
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
          className: 'col-sys-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-system-user" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-system-user" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: systemUsers
    });

    updateFooter(systemUsers, allSystemUsers);
  }

  function getRoleOptions(selected) {
    const roles = [
      { value: 'administrador', label: 'Administrador' },
      { value: 'supervisor', label: 'Supervisor' },
      { value: 'operador', label: 'Operador' }
    ];
    let html = '<option value="" disabled' + (selected ? '' : ' selected') + '>Seleccionar rol...</option>';
    roles.forEach(function (item) {
      html += '<option value="' + item.value + '"' +
        (selected === item.value ? ' selected' : '') + '>' + item.label + '</option>';
    });
    return html;
  }

  function getCreateFormHtml() {
    return (
      '<form id="system-user-form" class="cause-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="system-user-name" class="service-modal-label">' +
            'Nombre completo <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="system-user-name" ' +
            'placeholder="Ej: Valentina Ospina Ríos" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="system-user-email" class="service-modal-label">' +
            'Correo electrónico <span class="required">*</span>' +
          '</label>' +
          '<input type="email" class="form-control service-modal-input" id="system-user-email" ' +
            'placeholder="Ej: v.ospina@cooperativa.com.co" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="system-user-role" class="service-modal-label">' +
            'Rol <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="system-user-role" required>' +
            getRoleOptions() +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(user) {
    user = user || {};
    return (
      '<form id="system-user-form" class="cause-type-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="system-user-name" class="service-modal-label">' +
            'Nombre completo <span class="required">*</span>' +
          '</label>' +
          '<input type="text" class="form-control service-modal-input" id="system-user-name" ' +
            'placeholder="Ej: Valentina Ospina Ríos" value="' + (user.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="system-user-email" class="service-modal-label">' +
            'Correo electrónico <span class="required">*</span>' +
          '</label>' +
          '<input type="email" class="form-control service-modal-input" id="system-user-email" ' +
            'placeholder="Ej: v.ospina@cooperativa.com.co" value="' + (user.correo || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="system-user-role" class="service-modal-label">' +
            'Rol <span class="required">*</span>' +
          '</label>' +
          '<select class="form-select service-modal-input" id="system-user-role" required>' +
            getRoleOptions(user.rol) +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="system-user-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="system-user-status">' +
            '<option value="activo"' + (user.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (user.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    const nombre = $('#system-user-name').val().trim();
    const correo = $('#system-user-email').val().trim();
    const rol = $('#system-user-role').val();
    $('#system-user-name').toggleClass('is-invalid', !nombre);
    $('#system-user-email').toggleClass('is-invalid', !correo || correo.indexOf('@') === -1);
    $('#system-user-role').toggleClass('is-invalid', !rol);
    return !!nombre && !!correo && correo.indexOf('@') !== -1 && !!rol;
  }

  function openCreateModal() {
    Modal.form({
      title: 'Crear Usuario',
      variant: 'cause-type-catalog',
      bodyHtml: getCreateFormHtml(),
      saveText: 'Crear usuario',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.createAdminSystemUser({
          nombre: $('#system-user-name').val().trim(),
          correo: $('#system-user-email').val().trim(),
          rol: $('#system-user-role').val(),
          estado: 'activo'
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Usuario creado correctamente.', 'success');
      }
    });
  }

  function openEditModal(id) {
    const user = StorageService.getAdminSystemUserById(id);
    if (!user) {
      return;
    }

    Modal.form({
      title: 'Editar Usuario',
      variant: 'cause-type-catalog',
      bodyHtml: getEditFormHtml(user),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        StorageService.updateAdminSystemUser(id, {
          nombre: $('#system-user-name').val().trim(),
          correo: $('#system-user-email').val().trim(),
          rol: $('#system-user-role').val(),
          estado: $('#system-user-status').val()
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        loadData();
        App.showToast('Usuario actualizado.', 'success');
      }
    });
  }

  function deactivateSystemUser(id, name) {
    StorageService.deactivateAdminSystemUser(id);
    loadData();
    App.showToast('El usuario "' + name + '" fue desactivado correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterSystemUsers());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allSystemUsers = StorageService.getAdminSystemUsers();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de usuarios del sistema con respaldo local:', error.message);
      allSystemUsers = StorageService.getAdminSystemUsers();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'system-users');

    $('#search-system-users').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-system-user').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-system-user', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-system-user', function () {
      deactivateSystemUser($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
