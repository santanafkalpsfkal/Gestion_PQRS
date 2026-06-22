/**
 * Selector de responsables — catálogo con Search Select enriquecido.
 */
const AssigneeSelect = (function ($) {
  'use strict';

  const boundFields = {};

  function getActiveAssignees() {
    if (typeof StorageService === 'undefined') {
      return [];
    }
    return StorageService.getAdminAssignees().filter(function (item) {
      return item.estado === 'activo';
    });
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getInitial(name) {
    const trimmed = (name || '').trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
  }

  function buildSelectOptions(selectedValue) {
    return getActiveAssignees().map(function (assignee) {
      const isSelected = selectedValue === assignee.nombre ? ' selected' : '';
      return (
        '<option value="' + escapeHtml(assignee.nombre) + '" data-id="' + escapeHtml(assignee.id) + '"' + isSelected + '>' +
          escapeHtml(assignee.nombre) +
        '</option>'
      );
    }).join('');
  }

  function buildOptionItems(filterText) {
    const query = (filterText || '').trim().toLowerCase();
    const assignees = getActiveAssignees().filter(function (assignee) {
      if (!query) {
        return true;
      }
      const haystack = [
        assignee.nombre, assignee.cargo, assignee.area, assignee.correo
      ].join(' ').toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    if (!assignees.length) {
      return '<li class="assignee-search-select__empty">No se encontraron responsables</li>';
    }

    return assignees.map(function (assignee) {
      return (
        '<li class="assignee-search-select__option" role="option" tabindex="-1" ' +
          'data-id="' + escapeHtml(assignee.id) + '" data-name="' + escapeHtml(assignee.nombre) + '">' +
          '<span class="assignee-search-select__avatar" aria-hidden="true">' + getInitial(assignee.nombre) + '</span>' +
          '<div class="assignee-search-select__meta">' +
            '<span class="assignee-search-select__name">' + escapeHtml(assignee.nombre) + '</span>' +
            '<span class="assignee-search-select__detail">' +
              escapeHtml(assignee.cargo || 'Sin cargo') + ' · ' + escapeHtml(assignee.area || 'Sin área') +
            '</span>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  function getWrapper(fieldId) {
    return $('.assignee-search-select[data-field-id="' + fieldId + '"]');
  }

  function renderSearchSelect(fieldId, placeholder, selectedValue, options) {
    options = options || {};
    selectedValue = selectedValue || '';
    const assignee = findByName(selectedValue);
    const displayValue = assignee ? assignee.nombre : (selectedValue || '');
    const hiddenValue = assignee ? assignee.id : '';
    const requiredAttr = options.required ? ' data-required="true"' : '';

    return (
      '<div class="assignee-search-select"' + requiredAttr + ' data-field-id="' + fieldId + '">' +
        '<div class="assignee-search-select__control">' +
          '<input type="text" class="assignee-search-select__input form-control" ' +
            'id="' + fieldId + '-display" autocomplete="off" ' +
            'placeholder="' + escapeHtml(placeholder) + '" value="' + escapeHtml(displayValue) + '">' +
          '<input type="hidden" id="' + fieldId + '" value="' + escapeHtml(hiddenValue) + '">' +
          '<button type="button" class="assignee-search-select__toggle" tabindex="-1" aria-label="Desplegar responsables">' +
            '<i class="bi bi-chevron-down" aria-hidden="true"></i>' +
          '</button>' +
        '</div>' +
        '<div class="assignee-search-select__dropdown" role="listbox" aria-label="Responsables disponibles" hidden>' +
          '<ul class="assignee-search-select__list">' + buildOptionItems('') + '</ul>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSelect(selectId, placeholder, selectedValue, options) {
    options = options || {};
    selectedValue = selectedValue || '';
    const requiredAttr = options.required ? ' required' : '';

    return (
      '<select class="form-select service-modal-input assignee-select" id="' + selectId + '"' + requiredAttr + '>' +
        '<option value="">' + escapeHtml(placeholder) + '</option>' +
        buildSelectOptions(selectedValue) +
      '</select>'
    );
  }

  function render(inputId, placeholder, selectedValue) {
    return renderSearchSelect(inputId, placeholder, selectedValue, { required: false });
  }

  function findByName(name) {
    const normalized = (name || '').trim().toLowerCase();
    if (!normalized) {
      return null;
    }
    return getActiveAssignees().find(function (item) {
      return item.nombre.toLowerCase() === normalized;
    }) || null;
  }

  function findById(id) {
    if (!id) {
      return null;
    }
    return getActiveAssignees().find(function (item) {
      return item.id === id;
    }) || null;
  }

  function positionDropdown(fieldId) {
    const $wrapper = getWrapper(fieldId);
    if (!$wrapper.length) {
      return;
    }

    const $dropdown = $wrapper.find('.assignee-search-select__dropdown');
    const $input = $wrapper.find('.assignee-search-select__input');
    const rect = $input[0].getBoundingClientRect();

    $dropdown.css({
      position: 'fixed',
      top: (rect.bottom + 6) + 'px',
      left: rect.left + 'px',
      width: rect.width + 'px',
      right: 'auto'
    });
  }

  function openDropdown(fieldId) {
    const $wrapper = getWrapper(fieldId);
    if (!$wrapper.length) {
      return;
    }

    $wrapper.addClass('is-open is-active');
    $wrapper.find('.assignee-search-select__dropdown').prop('hidden', false);
    refreshSearchList(fieldId, $wrapper.find('.assignee-search-select__input').val());
    positionDropdown(fieldId);
  }

  function closeDropdown(fieldId) {
    const $wrapper = getWrapper(fieldId);
    if (!$wrapper.length) {
      return;
    }

    $wrapper.removeClass('is-open is-active');
    $wrapper.find('.assignee-search-select__dropdown').prop('hidden', true);
  }

  function selectAssignee(fieldId, assignee) {
    const $wrapper = getWrapper(fieldId);
    if (!$wrapper.length || !assignee) {
      return;
    }

    $wrapper.find('#' + fieldId).val(assignee.id);
    $wrapper.find('.assignee-search-select__input').val(assignee.nombre).removeClass('is-invalid');
    closeDropdown(fieldId);
  }

  function refreshSearchList(fieldId, filterText) {
    const $wrapper = getWrapper(fieldId);
    if (!$wrapper.length) {
      return;
    }
    $wrapper.find('.assignee-search-select__list').html(buildOptionItems(filterText));
  }

  function bindSearchSelect(fieldId) {
    if (boundFields[fieldId]) {
      refreshSearchList(fieldId, getWrapper(fieldId).find('.assignee-search-select__input').val());
      return;
    }

    const $wrapper = getWrapper(fieldId);
    if (!$wrapper.length) {
      return;
    }

    const namespace = '.assigneeSearch.' + fieldId;
    const $input = $wrapper.find('.assignee-search-select__input');
    const $toggle = $wrapper.find('.assignee-search-select__toggle');

    $input.off(namespace);
    $toggle.off(namespace);
    $wrapper.find('.assignee-search-select__list').off(namespace);

    $input.on('focus' + namespace + ' click' + namespace, function () {
      openDropdown(fieldId);
    });

    $input.on('input' + namespace, function () {
      $wrapper.find('#' + fieldId).val('');
      $input.removeClass('is-invalid');
      openDropdown(fieldId);
      refreshSearchList(fieldId, $input.val());
    });

    $toggle.on('click' + namespace, function (event) {
      event.preventDefault();
      event.stopPropagation();
      if ($wrapper.hasClass('is-open')) {
        closeDropdown(fieldId);
        $input.blur();
      } else {
        $input.focus();
        openDropdown(fieldId);
      }
    });

    $wrapper.on('click' + namespace, '.assignee-search-select__option', function () {
      const assignee = findById($(this).data('id'));
      if (assignee) {
        selectAssignee(fieldId, assignee);
      }
    });

    if (!boundFields._globalClose) {
      $(document).on('click.assigneeSearchGlobal', function (event) {
        if (!$(event.target).closest('.assignee-search-select').length) {
          $('.assignee-search-select.is-open').each(function () {
            closeDropdown($(this).data('field-id'));
          });
        }
      });

      $(document).on('keydown.assigneeSearchGlobal', function (event) {
        if (event.key === 'Escape') {
          $('.assignee-search-select.is-open').each(function () {
            closeDropdown($(this).data('field-id'));
          });
        }
      });

      $(window).on('resize.assigneeSearchGlobal scroll.assigneeSearchGlobal', function () {
        $('.assignee-search-select.is-open').each(function () {
          positionDropdown($(this).data('field-id'));
        });
      });

      boundFields._globalClose = true;
    }

    boundFields[fieldId] = true;
  }

  function setValue(fieldId, name) {
    const $wrapper = getWrapper(fieldId);
    if (!$wrapper.length) {
      $('#' + fieldId).val('');
      return;
    }

    const assignee = findByName(name);
    if (assignee) {
      selectAssignee(fieldId, assignee);
    } else {
      $wrapper.find('#' + fieldId).val('');
      $wrapper.find('.assignee-search-select__input').val(name || '');
    }
  }

  function getSelected(fieldId) {
    const $wrapper = getWrapper(fieldId);
    if ($wrapper.length) {
      const hiddenId = $wrapper.find('#' + fieldId).val();
      return findById(hiddenId) || findByName($wrapper.find('.assignee-search-select__input').val());
    }

    const $field = $('#' + fieldId);
    if ($field.is('select')) {
      return findByName($field.val());
    }

    return findByName($field.val());
  }

  function validateInput(inputId) {
    const $wrapper = getWrapper(inputId);
    if ($wrapper.length) {
      const hiddenId = $wrapper.find('#' + inputId).val();
      const assignee = findById(hiddenId) || findByName($wrapper.find('.assignee-search-select__input').val());
      const isRequired = $wrapper.data('required') === true || $wrapper.attr('data-required') === 'true';

      if (!assignee) {
        if (isRequired) {
          $wrapper.find('.assignee-search-select__input').addClass('is-invalid');
        }
        return null;
      }

      $wrapper.find('.assignee-search-select__input').removeClass('is-invalid');
      $wrapper.find('#' + inputId).val(assignee.id);
      return assignee;
    }

    const $field = $('#' + inputId);
    if (!$field.length) {
      return null;
    }

    const name = ($field.val() || '').trim();
    if (!name) {
      if ($field.prop('required')) {
        $field.addClass('is-invalid');
      }
      return null;
    }

    const assignee = findByName(name);
    if (!assignee) {
      $field.addClass('is-invalid');
      return null;
    }

    $field.removeClass('is-invalid');
    return assignee;
  }

  function refreshSelect(selectId) {
    const $select = $('#' + selectId);
    if (!$select.length || !$select.is('select')) {
      return;
    }

    const current = $select.val();
    const placeholder = $select.find('option:first').text() || 'Seleccionar...';
    const isRequired = $select.prop('required');

    $select.html(
      '<option value="">' + placeholder + '</option>' +
      buildSelectOptions(current)
    );

    if (current && $select.find('option[value="' + current + '"]').length) {
      $select.val(current);
    } else {
      $select.val('');
    }

    $select.prop('required', isRequired);
  }

  function bindModalFields() {
    bindSearchSelect('category-responsible');
    bindSearchSelect('category-notify-users');
  }

  function resetBindings() {
    Object.keys(boundFields).forEach(function (key) {
      if (key !== '_globalClose') {
        delete boundFields[key];
      }
    });
  }

  return {
    render: render,
    renderSelect: renderSelect,
    renderSearchSelect: renderSearchSelect,
    findByName: findByName,
    findById: findById,
    validateInput: validateInput,
    getSelected: getSelected,
    refreshSelect: refreshSelect,
    bindSearchSelect: bindSearchSelect,
    bindModalFields: bindModalFields,
    setValue: setValue,
    resetBindings: resetBindings
  };
})(jQuery);
