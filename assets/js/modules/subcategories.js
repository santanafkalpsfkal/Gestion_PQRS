/**
 * Módulo Subcategorías — CRUD con LocalStorage.
 */
const SubcategoriesModule = (function ($) {
  'use strict';

  let allSubcategories = [];
  let activeFilter = 'todos';
  let editingId = null;

  function renderNotificados(value) {
    if (!value || value === '—') {
      return '<span class="notificados-empty">—</span>';
    }
    return '<span class="notificados-pill">' + value + '</span>';
  }

  function filterSubcategories() {
    const search = $('#search-subcategories').val().toLowerCase().trim();

    return allSubcategories.filter(function (item) {
      const searchFields = [
        item.nombre, item.categoria, item.responsable, item.notificados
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

    $('#subcategories-showing').text(
      'Mostrando ' + filtered.length + ' de ' + total.length + ' registros'
    );
    $('#subcategories-stats').text(activos + ' activos · ' + inactivos + ' inactivos');
  }

  function renderTable(subcategories) {
    Table.render({
      tableId: 'subcategories-table',
      emptyId: 'subcategories-empty',
      columns: [
        {
          key: 'nombre',
          label: 'SUBCATEGORÍA',
          className: 'col-sub-nombre',
          render: function (row) {
            return '<span class="service-name cell-wrap">' + row.nombre + '</span>';
          }
        },
        {
          key: 'categoria',
          label: 'CATEGORÍA',
          className: 'col-sub-categoria',
          render: function (row) {
            return '<span class="cell-muted cell-wrap" title="' + row.categoria + '">' + row.categoria + '</span>';
          }
        },
        {
          key: 'responsable',
          label: 'RESPONSABLE',
          className: 'col-sub-responsable',
          render: function (row) {
            return '<span class="cell-muted cell-wrap">' + (row.responsable || 'Sin asignar') + '</span>';
          }
        },
        {
          key: 'notificados',
          label: 'NOTIFICADOS',
          className: 'col-sub-notificados',
          render: function (row) {
            return '<span class="notificados-cell">' + renderNotificados(row.notificados) + '</span>';
          }
        },
        {
          key: 'estado',
          label: 'ESTADO',
          className: 'col-sub-estado',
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
          className: 'col-sub-acciones text-end',
          render: function (row) {
            return (
              '<div class="service-actions">' +
                '<button type="button" class="service-action-btn btn-edit-subcategory" ' +
                  'data-id="' + row.id + '" aria-label="Editar ' + row.nombre + '">' +
                  '<i class="bi bi-pencil" aria-hidden="true"></i>' +
                '</button>' +
                (row.estado === 'activo' ?
                  '<button type="button" class="service-action-btn btn-deactivate-subcategory" ' +
                    'data-id="' + row.id + '" data-name="' + row.nombre + '" ' +
                    'aria-label="Desactivar ' + row.nombre + '">' +
                    '<i class="bi bi-eye-slash" aria-hidden="true"></i>' +
                  '</button>' : '') +
              '</div>'
            );
          }
        }
      ],
      data: subcategories
    });

    updateFooter(subcategories, allSubcategories);
  }

  function getServiceOptions(selected) {
    const services = StorageService.getServices().filter(function (s) {
      return s.estado === 'activo';
    });
    return services.map(function (s) {
      const isSelected = selected === s.nombre ? ' selected' : '';
      return '<option value="' + s.nombre + '"' + isSelected + '>' + s.nombre + '</option>';
    }).join('');
  }

  function getActiveAdminCategories() {
    return StorageService.getAdminCategories().filter(function (c) {
      return c.estado === 'activo';
    });
  }

  function buildCategoryOptions(categories, selectedName) {
    if (!categories.length) {
      return '<option value="" disabled>No hay categorías para este servicio</option>';
    }
    return categories.map(function (c) {
      const isSelected = selectedName === c.nombre ? ' selected' : '';
      return (
        '<option value="' + c.nombre + '" data-id="' + c.id + '" data-servicio="' + c.servicio + '"' + isSelected + '>' +
          c.nombre +
        '</option>'
      );
    }).join('');
  }

  function populateCategorySelect(selectedName) {
    const servicio = $('#subcategory-service').val();
    let categories = getActiveAdminCategories();

    if (servicio) {
      categories = categories.filter(function (c) {
        return c.servicio === servicio;
      });
    }

    const $select = $('#subcategory-category');
    const previous = selectedName || $select.val();
    $select.html(
      '<option value="">Seleccionar categoría...</option>' +
      buildCategoryOptions(categories, previous)
    );

    if (previous && $select.find('option[value="' + previous + '"]').length) {
      $select.val(previous);
    } else if (previous) {
      $select.val('');
    }

    updateCategoryLinkHint();
  }

  function updateCategoryLinkHint() {
    const $hint = $('#subcategory-category-hint');
    if (!$hint.length) {
      return;
    }

    const $selected = $('#subcategory-category option:selected');
    if (!$selected.val()) {
      $hint.text('Seleccione una categoría del catálogo parametrizado.');
      return;
    }

    const servicio = $selected.data('servicio');
    const responsable = resolveResponsableFromCategory($selected.val());
    $hint.text(
      'Vinculada al catálogo · Servicio: ' + servicio + ' · Responsable heredado: ' + responsable
    );
  }

  function getSelectedCategoryRecord() {
    const $selected = $('#subcategory-category option:selected');
    const categoryId = $selected.data('id');
    if (categoryId) {
      return StorageService.getAdminCategoryById(categoryId);
    }
    const categoryName = $selected.val();
    if (!categoryName) {
      return null;
    }
    return getActiveAdminCategories().find(function (c) {
      return c.nombre === categoryName;
    }) || null;
  }

  function bindModalCascadeHandlers() {
    $('#subcategory-service').off('change.subcategory').on('change.subcategory', function () {
      populateCategorySelect('');
    });

    $('#subcategory-category').off('change.subcategory').on('change.subcategory', function () {
      const $selected = $(this).find('option:selected');
      const servicio = $selected.data('servicio');

      if (servicio && servicio !== $('#subcategory-service').val()) {
        $('#subcategory-service').val(servicio);
        populateCategorySelect($selected.val());
      } else {
        updateCategoryLinkHint();
      }
    });
  }

  function resolveResponsableFromCategory(categoriaName) {
    const category = StorageService.getAdminCategories().find(function (c) {
      return c.nombre === categoriaName;
    });

    if (category && category.responsable && category.responsable !== 'Sin asignar') {
      if (typeof StorageService.getAdminAssigneeByName === 'function') {
        const assignee = StorageService.getAdminAssigneeByName(category.responsable);
        if (assignee && assignee.estado === 'activo') {
          return assignee.nombre;
        }
      }
      return category.responsable;
    }

    return 'Sin asignar';
  }

  function getCreateFormHtml() {
    return (
      '<form id="subcategory-form" class="subcategory-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-service" class="service-modal-label">Servicio <span class="required">*</span></label>' +
          '<select class="form-select service-modal-input" id="subcategory-service" required>' +
            '<option value="">Seleccionar servicio...</option>' +
            getServiceOptions() +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-category" class="service-modal-label">Categoría <span class="required">*</span></label>' +
          '<select class="form-select service-modal-input" id="subcategory-category" required>' +
            '<option value="">Seleccionar categoría...</option>' +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-name" class="service-modal-label">Nombre <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="subcategory-name" ' +
            'placeholder="Nombre de la subcategoría" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-description" class="service-modal-label">Descripción</label>' +
          '<p class="service-modal-hint subcategory-field-hint">Detalle específico sobre los casos que aplican para esta subcategoría.</p>' +
          '<textarea class="form-control service-modal-input" id="subcategory-description" rows="4" ' +
            'placeholder="Descripción de la subcategoría..."></textarea>' +
        '</div>' +
      '</form>'
    );
  }

  function getServicioForSubcategory(subcategory) {
    subcategory = subcategory || {};
    if (subcategory.servicio) {
      return subcategory.servicio;
    }
    const category = StorageService.getAdminCategories().find(function (c) {
      return c.nombre === subcategory.categoria;
    });
    return category ? category.servicio : '';
  }

  function getEditFormHtml(subcategory) {
    subcategory = subcategory || {};
    const servicio = getServicioForSubcategory(subcategory);

    return (
      '<form id="subcategory-form" class="subcategory-modal-form" novalidate>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-service" class="service-modal-label">Servicio <span class="required">*</span></label>' +
          '<select class="form-select service-modal-input" id="subcategory-service" required>' +
            '<option value="">Seleccionar servicio...</option>' +
            getServiceOptions(servicio) +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-category" class="service-modal-label">Categoría <span class="required">*</span></label>' +
          '<p class="service-modal-hint" id="subcategory-category-hint">Seleccione una categoría del catálogo parametrizado.</p>' +
          '<select class="form-select service-modal-input" id="subcategory-category" required>' +
            '<option value="">Seleccionar categoría...</option>' +
          '</select>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-name" class="service-modal-label">Nombre <span class="required">*</span></label>' +
          '<input type="text" class="form-control service-modal-input" id="subcategory-name" ' +
            'placeholder="Nombre de la subcategoría" value="' + (subcategory.nombre || '') + '" required>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-description" class="service-modal-label">Descripción</label>' +
          '<p class="service-modal-hint subcategory-field-hint">Detalle específico sobre los casos que aplican para esta subcategoría.</p>' +
          '<textarea class="form-control service-modal-input" id="subcategory-description" rows="4" ' +
            'placeholder="Descripción de la subcategoría...">' + (subcategory.descripcion || '') + '</textarea>' +
        '</div>' +
        '<div class="service-modal-field">' +
          '<label for="subcategory-status" class="service-modal-label">Estado</label>' +
          '<select class="form-select service-modal-input" id="subcategory-status">' +
            '<option value="activo"' + (subcategory.estado === 'activo' ? ' selected' : '') + '>Activo</option>' +
            '<option value="inactivo"' + (subcategory.estado === 'inactivo' ? ' selected' : '') + '>Inactivo</option>' +
          '</select>' +
        '</div>' +
      '</form>'
    );
  }

  function validateForm() {
    let valid = true;
    const servicio = $('#subcategory-service').val();
    const categoria = $('#subcategory-category').val();
    const nombre = $('#subcategory-name').val().trim();
    const categoryRecord = getSelectedCategoryRecord();

    $('#subcategory-service, #subcategory-category, #subcategory-name').removeClass('is-invalid');

    if (!servicio) {
      $('#subcategory-service').addClass('is-invalid');
      valid = false;
    }
    if (!categoria || !categoryRecord) {
      $('#subcategory-category').addClass('is-invalid');
      valid = false;
    }
    if (!nombre) {
      $('#subcategory-name').addClass('is-invalid');
      valid = false;
    }

    return valid;
  }

  function openCreateModal() {
    editingId = null;
    StorageService.initAll().then(function () {
      Modal.form({
        title: 'Crear Subcategoría',
        subtitle: 'Las subcategorías permiten un nivel adicional de clasificación y heredan la configuración de la categoría padre.',
        variant: 'subcategory',
        hideCloseButton: true,
        bodyHtml: getCreateFormHtml(),
        saveText: 'Crear subcategoría',
        onSave: function () {
          if (!validateForm()) {
            return;
          }

          const categoryRecord = getSelectedCategoryRecord();
          const nombre = $('#subcategory-name').val().trim();
          const descripcion = $('#subcategory-description').val().trim();
          const responsable = resolveResponsableFromCategory(categoryRecord.nombre);

          StorageService.createAdminSubcategory({
            categoriaId: categoryRecord.id,
            servicio: categoryRecord.servicio,
            nombre: nombre,
            categoria: categoryRecord.nombre,
            descripcion: descripcion,
            responsable: responsable,
            notificados: categoryRecord.notificados || '—',
            estado: 'activo'
          });
          bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
          loadData();
          App.showToast('Subcategoría creada correctamente.', 'success');
        }
      });

      bindModalCascadeHandlers();
      populateCategorySelect('');
    });
  }

  function openEditModal(id) {
    const subcategory = StorageService.getAdminSubcategoryById(id);
    if (!subcategory) {
      return;
    }

    editingId = id;
    Modal.form({
      title: 'Editar Subcategoría',
      subtitle: 'Las subcategorías permiten un nivel adicional de clasificación y heredan la configuración de la categoría padre.',
      variant: 'subcategory',
      hideCloseButton: true,
      bodyHtml: getEditFormHtml(subcategory),
      saveText: 'Guardar cambios',
      onSave: function () {
        if (!validateForm()) {
          return;
        }

        const categoryRecord = getSelectedCategoryRecord();
        const nombre = $('#subcategory-name').val().trim();
        const descripcion = $('#subcategory-description').val().trim();
        const estado = $('#subcategory-status').val();
        const responsable = resolveResponsableFromCategory(categoryRecord.nombre);

        StorageService.updateAdminSubcategory(id, {
          categoriaId: categoryRecord.id,
          servicio: categoryRecord.servicio,
          nombre: nombre,
          categoria: categoryRecord.nombre,
          descripcion: descripcion,
          responsable: responsable,
          notificados: categoryRecord.notificados || subcategory.notificados || '—',
          estado: estado
        });
        bootstrap.Modal.getInstance(document.getElementById('app-modal')).hide();
        editingId = null;
        loadData();
        App.showToast('Subcategoría actualizada.', 'success');
      }
    });

    bindModalCascadeHandlers();
    const servicio = getServicioForSubcategory(subcategory);
    if (servicio) {
      $('#subcategory-service').val(servicio);
    }
    populateCategorySelect(subcategory.categoria);
  }

  function deactivateSubcategory(id, name) {
    StorageService.deactivateAdminSubcategory(id);
    loadData();
    App.showToast('La subcategoría "' + name + '" fue desactivada correctamente.', 'success');
  }

  function applyFilters() {
    renderTable(filterSubcategories());
  }

  function loadData() {
    StorageService.initAll().then(function () {
      allSubcategories = StorageService.getAdminSubcategories();
      applyFilters();
    }).catch(function (error) {
      console.warn('Carga de subcategorías con respaldo local:', error.message);
      allSubcategories = StorageService.getAdminSubcategories();
      applyFilters();
    });
  }

  function init() {
    App.requireAdmin();
    Navbar.mount('#navbar-container');
    Sidebar.mount('#sidebar-container', 'parametrizacion');
    ParamSubmenu.mount('#param-submenu-container', 'subcategories');

    $('#search-subcategories').on('input', applyFilters);

    $('.segmented-btn').on('click', function () {
      $('.segmented-btn').removeClass('active');
      $(this).addClass('active');
      activeFilter = $(this).data('filter');
      applyFilters();
    });

    $('#btn-create-subcategory').on('click', openCreateModal);

    $(document).on('click', '.btn-edit-subcategory', function () {
      openEditModal($(this).data('id'));
    });

    $(document).on('click', '.btn-deactivate-subcategory', function () {
      deactivateSubcategory($(this).data('id'), $(this).data('name'));
    });

    loadData();
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
