/**
 * Módulo Categorías — CRUD con LocalStorage.
 */
const CategoriesModule = (function ($) {
  'use strict';

  let allCategories = [];
  let activeFilter = 'todos';
  let editingId = null;

  function renderNotificados(value) {
    if (!value || value === '—') {
      return '<span class="notificados-empty">—</span>';
    }
    return '<span class="notificados-pill">' + value + '</span>';
  }

  function formatNotificadosFromInput(input) {
    const text = (input || '').trim();
    if (!text) {
      return '—';
    }
    const parts = text.split(',').map(function (p) { return p.trim(); }).filter(Boolean);
    const count = parts.length || 1;
    return count + (count === 1 ? ' usuario' : ' usuarios');
  }

  function filterCategories() {
    const search = $('#search-categories').val().toLowerCase().trim();

    return allCategories.filter(function (item) {
      const searchFields = [
        item.nombre, item.servicio, item.responsable, item.notificados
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
    const activos = total.filter(function (c) { return c.estado === 'activo'; }).length;
    const inactivos = total.filter(function (c) { return c.estado === 'inactivo'; }).length;

    $('#categories-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#categories-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderTable(categories) {
    Table.render({
      tableId: 'categories-table',
      emptyId: 'categories-empty',
      columns: [
        {
          key: 'nombre',
          label: 'NOMBRE',
          className: 'col-cat-nombre',
          render: function (row) {
            return '<span class="service-name cell-wrap">' + row.nombre + '</span>';
          }
        },
        {
          key: 'servicio',
          label: 'SERVICIO',
          className: 'col-cat-servicio',
          render: function (row) {
            return '<span class="cell-muted cell-truncate" title="' + row.servicio + '">' + row.servicio + '</span>';
          }
        },
        {
          key: 'responsable',
          label: 'RESPONSABLE',
          className: 'col-cat-responsable',
          render: function (row) {
            return '<span class="cell-muted cell-wrap">' + (row.responsable || 'Sin asignar') + '</span>';
          }
        },
        {
          key: 'notificados',
          label: 'NOTIFICADOS',
          className: 'col-cat-notificados',
          render: function (row) {
            return '<span class="notificados-cell">' + renderNotificados(row.notificados) + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-cat-estado',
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
          className: 'col-cat-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-category" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-category" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: categories
    });

    updateFooter(categories, allCategories);
  }

  function getServiceOptions(selected) {
    const services = StorageService.getServices();
    return services.map(function (s) {
      const isSelected = selected === s.nombre ? ' selected' : '';
      return '<option value="' + s.nombre + '"' + isSelected + '>' + s.nombre + '</option>';
    }).join('');
  }

  function renderResponsibleField(selectedValue) {
    return AssigneeSelect.renderSearchSelect(
      'category-responsible',
      'Buscar responsable principal...',
      selectedValue || '',
      { required: true }
    );
  }

  function renderNotifyField(selectedValue) {
    return AssigneeSelect.renderSearchSelect(
      'category-notify-users',
      'Buscar y agregar usuarios...',
      selectedValue || '',
      { required: false }
    );
  }

  function resolveNotificadosForSave() {
    const assignee = AssigneeSelect.getSelected('category-notify-users');
    const $input = $('.assignee-search-select[data-field-id="category-notify-users"] .assignee-search-select__input');
    const typed = ($input.val() || '').trim();

    if (assignee) {
      $input.removeClass('is-invalid');
      return formatNotificadosFromInput(assignee.nombre);
    }

    if (typed) {
      $input.addClass('is-invalid');
      return null;
    }

    $input.removeClass('is-invalid');
    return '—';
  }

  function getCreateFormHtml() {
    return (
      '<form id="category-form" class="category-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="category-service" class="service-modal-label">Servicio <span class="required">*</span></label>' +
          '<select class="form-select service-modal-input" id="category-service" required>' +
            '<option value="">Seleccionar servicio...</option>' +
            getServiceOptions() +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="category-name" class="service-modal-label">Nombre <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="category-name" ' +
            'placeholder="Nombre de la categoría" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="category-description" class="service-modal-label">Descripción</label>' +
          '<textarea class="form-control service-modal-input" id="category-description" rows="3" ' +
            'placeholder="Descripción de la categoría..."></textarea>' +
        '</div>' +
        '<hr class="category-modal-divider">' +
        '<div class="service-modal-field">' +
          '<label for="category-responsible" class="service-modal-label">Responsable principal <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Este responsable será el responsable principal por defecto para la categoría.</p>' +
          renderResponsibleField() +
        '</div>' +
        '<hr class="category-modal-divider">' +
        '<div class="service-modal-field">' +
          '<div class="category-label-row">' +
            '<label for="category-notify-users" class="service-modal-label mb-0">Usuarios a notificar</label>' +
            '<span class="optional-badge">Opcional</span>' +
          '</div>' +
          '<p class="service-modal-hint">Estos usuarios recibirán notificaciones relacionadas con casos de esta categoría, pero no serán responsables principales.</p>' +
          renderNotifyField() +
          '<p class="category-modal-footnote">Ningún usuario notificado asignado. Este campo es opcional.</p>' +
        '</div>' +
      '</form>'
    );
  }

  function getEditFormHtml(category) {
    category = category || {};

    return (
      '<form id="category-form" class="category-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="category-service" class="service-modal-label">Servicio <span class="required">*</span></label>' +
          '<select class="form-select service-modal-input" id="category-service" required>' +
            '<option value="">Seleccionar servicio...</option>' +
            getServiceOptions(category.servicio) +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="category-name" class="service-modal-label">Nombre <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="category-name" ' +
            'placeholder="Nombre de la categoría" value="' + (category.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="category-description" class="service-modal-label">Descripción</label>' +
          '<textarea class="form-control service-modal-input" id="category-description" rows="3" ' +
            'placeholder="Descripción de la categoría...">' + (category.descripcion || '') + '</textarea>' +
        '</div>' +
        '<hr class="category-modal-divider">' +
        '<div class="service-modal-field">' +
          '<label for="category-responsible" class="service-modal-label">Responsable principal <span class="required">*</span></label>' +
          '<p class="service-modal-hint">Este responsable será el responsable principal por defecto para la categoría.</p>' +
          renderResponsibleField(category.responsable === 'Sin asignar' ? '' : (category.responsable || '')) +
        '</div>' +
        '<hr class="category-modal-divider">' +
        '<div class="service-modal-field">' +
          '<div class="category-label-row">' +
            '<label for="category-notify-users" class="service-modal-label mb-0">Usuarios a notificar</label>' +
            '<span class="optional-badge">Opcional</span>' +
          '</div>' +
          '<p class="service-modal-hint">Estos usuarios recibirán notificaciones relacionadas con casos de esta categoría, pero no serán responsables principales.</p>' +
          renderNotifyField() +
          '<p class="category-modal-footnote">Ningún usuario notificado asignado. Este campo es opcional.</p>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="category-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="category-status">' +
            '<option value="activo"' + (category.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (category.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function setEditFormValues(category) {
    const responsable = category.responsable === 'Sin asignar' ? '' : (category.responsable || '');
    AssigneeSelect.setValue('category-responsible', responsable);
    AssigneeSelect.setValue('category-notify-users', '');
  }

  function validateCreateForm() {
    let valid = true;
    const servicio = $('#category-service').val();
    const nombre = $('#category-name').val().trim();
    const assignee = AssigneeSelect.validateInput('category-responsible');

    $('#category-service, #category-name').removeClass('is-invalid');
    $(
      '.assignee-search-select[data-field-id="category-responsible"] .assignee-search-select__input, ' +
      '.assignee-search-select[data-field-id="category-notify-users"] .assignee-search-select__input'
    ).removeClass('is-invalid');

    if (!servicio) {
      $('#category-service').addClass('is-invalid');
      valid = false;
    }
    if (!nombre) {
      $('#category-name').addClass('is-invalid');
      valid = false;
    }
    if (!assignee) {
      valid = false;
    }

    return valid;
  }

  function openCreateModal() {
    editingId = null;
    StorageService.initAll().then(function () {
      Modal.form({
        title: 'Crear Categoría',
        subtitle: 'Cada categoría tiene un único responsable principal y puede tener múltiples usuarios notificados.',
        variant: 'category',
        hideCloseButton: true,
        bodyHtml: getCreateFormHtml(),
        saveText: 'Crear categoría',
        onSave: function () {
          if (!validateCreateForm()) {
            return;
          }

          const assignee = AssigneeSelect.validateInput('category-responsible');
          if (!assignee) {
            return;
          }

          const nombre = $('#category-name').val().trim();
          const servicio = $('#category-service').val();
          const descripcion = $('#category-description').val().trim();
          const notificados = resolveNotificadosForSave();
          if (notificados === null) {
            return;
          }

          StorageService.createAdminCategory({
            nombre: nombre,
            servicio: servicio,
            descripcion: descripcion,
            responsable: assignee.nombre,
            responsableId: assignee.id,
            notificados: notificados,
            estado: 'activo'
          });
          bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
          loadData();
          App.showToast('Categoría creada correctamente.', 'success');
        }
      });

      AssigneeSelect.resetBindings();
      AssigneeSelect.bindModalFields();
    });
  }

  function openEditModal(id) {
    const category = StorageService.getAdminCategoryById(id);
    if (!category) {
      return;
    }

    editingId = id;
    StorageService.initAll().then(function () {
      Modal.form({
        title: 'Editar Categoría',
        subtitle: 'Cada categoría tiene un único responsable principal y puede tener múltiples usuarios notificados.',
        variant: 'category',
        hideCloseButton: true,
        bodyHtml: getEditFormHtml(category),
        saveText: 'Guardar cambios',
        onSave: function () {
          if (!validateCreateForm()) {
            return;
          }

          const assignee = AssigneeSelect.validateInput('category-responsible');
          if (!assignee) {
            return;
          }

          const nombre = $('#category-name').val().trim();
          const servicio = $('#category-service').val();
          const descripcion = $('#category-description').val().trim();
          const estado = $('#category-status').val();
          const notificados = resolveNotificadosForSave();
          if (notificados === null) {
            return;
          }

          StorageService.updateAdminCategory(id, {
            nombre: nombre,
            servicio: servicio,
            descripcion: descripcion,
            responsable: assignee.nombre,
            responsableId: assignee.id,
            notificados: notificados,
            estado: estado
          });
          bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
          editingId = null;
          loadData();
          App.showToast('Categoría actualizada.', 'success');
        }
      });

      setEditFormValues(category);
      AssigneeSelect.resetBindings();
      AssigneeSelect.bindModalFields();
    });
  }

  function deactivateCategory(id, name) {
    StorageService.deactivateAdminCategory(id);
    loadData();
    App.showToast('La categoría "' + name + '" fue desactivada correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterCategories());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allCategories = StorageService.getAdminCategories();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de categorías con respaldo local:', error.message);
      allCategories = StorageService.getAdminCategories();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'categories');

    $('#search-categories').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-category').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-category', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-category', function () {
      deactivateCategory($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
