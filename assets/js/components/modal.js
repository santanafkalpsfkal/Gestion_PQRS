/**
 * Componente Modal reutilizable Bootstrap.
 */
const Modal = (function ($) {
  'use strict';

  let instance = null;

  function ensureMounted() {
    if ($('#app-modal').length === 0) {
      $('body').append(
        '<div class="modal fade" id="app-modal" tabindex="-1" aria-labelledby="app-modal-title" aria-hidden="true">' +
          '<div class="modal-dialog modal-dialog-centered" id="app-modal-dialog">' +
            '<div class="modal-content" id="app-modal-content">' +
              '<div class="modal-header" id="app-modal-header">' +
                '<div class="modal-header-text">' +
                  '<h2 class="modal-title" id="app-modal-title"></h2>' +
                  '<p class="modal-subtitle d-none" id="app-modal-subtitle"></p>' +
                '</div>' +
                '<button type="button" class="btn-close" id="app-modal-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>' +
              '</div>' +
              '<div class="modal-body" id="app-modal-body"></div>' +
              '<div class="modal-footer" id="app-modal-footer"></div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }
    instance = bootstrap.Modal.getOrCreateInstance(document.getElementById('app-modal'));
  }

  function resetModalClasses() {
    $('#app-modal').removeClass(
      'modal--service-form modal--category-form modal--subcategory-form modal--case-type-form modal--case-state-form modal--priority-form modal--priority-category-form modal--cause-type-catalog-form'
    );
    $('#app-modal-dialog').removeClass(
      'modal-dialog--service modal-dialog--category modal-dialog--subcategory modal-dialog--case-type modal-dialog--case-state modal-dialog--priority modal-dialog--priority-category modal-dialog--cause-type-catalog'
    );
    $('#app-modal-content').removeClass(
      'modal-content--service modal-content--category modal-content--subcategory modal-content--case-type modal-content--case-state modal-content--priority modal-content--priority-category modal-content--cause-type-catalog'
    );
    $('#app-modal-header').removeClass(
      'modal-header--service modal-header--category modal-header--subcategory modal-header--case-type modal-header--case-state modal-header--priority modal-header--priority-category modal-header--cause-type-catalog'
    );
    $('#app-modal-body').removeClass(
      'modal-body--category-scroll modal-body--subcategory-scroll modal-body--case-type modal-body--case-state modal-body--priority modal-body--priority-category modal-body--cause-type-catalog'
    );
    $('#app-modal-footer').removeClass(
      'modal-footer--service modal-footer--category modal-footer--subcategory modal-footer--case-type modal-footer--case-state modal-footer--priority modal-footer--priority-category modal-footer--cause-type-catalog modal-footer--form-actions'
    );
    $('#app-modal-header').removeClass('modal-header--no-close');
    $('#app-modal-subtitle').addClass('d-none').text('').attr('aria-hidden', 'true');
    $('#app-modal-close').removeClass('d-none');
  }

  function confirm(options) {
    ensureMounted();
    resetModalClasses();

    $('#app-modal-title').text(options.title);
    $('#app-modal-body').html('<p class="mb-0">' + options.message + '</p>');
    $('#app-modal-footer').html(
      '<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">' +
        (options.cancelText || 'Cancelar') +
      '</button>' +
      '<button type="button" class="btn ' + (options.confirmClass || 'btn-primary') + '" id="app-modal-confirm">' +
        (options.confirmText || 'Confirmar') +
      '</button>'
    );

    $('#app-modal-confirm').off('click').on('click', function () {
      instance.hide();
      if (typeof options.onConfirm === 'function') {
        options.onConfirm();
      }
    });

    instance.show();
  }

  function form(options) {
    ensureMounted();
    resetModalClasses();

    const isServiceVariant = options.variant === 'service';
    const isCategoryVariant = options.variant === 'category';
    const isSubcategoryVariant = options.variant === 'subcategory';
    const isCaseTypeVariant = options.variant === 'case-type';
    const isCaseStateVariant = options.variant === 'case-state';
    const isPriorityVariant = options.variant === 'priority';
    const isPriorityCategoryVariant = options.variant === 'priority-category';
    const isCauseTypeCatalogVariant = options.variant === 'cause-type-catalog';
    const isFormVariant = isServiceVariant || isCategoryVariant || isSubcategoryVariant || isCaseTypeVariant || isCaseStateVariant || isPriorityVariant || isPriorityCategoryVariant || isCauseTypeCatalogVariant;

    if (isSubcategoryVariant) {
      $('#app-modal').addClass('modal--subcategory-form');
      $('#app-modal-dialog').addClass('modal-dialog--subcategory modal-dialog--category');
      $('#app-modal-content').addClass('modal-content--subcategory modal-content--category');
      $('#app-modal-header').addClass('modal-header--subcategory modal-header--category');
      $('#app-modal-body').addClass('modal-body--subcategory-scroll modal-body--category-scroll');
      $('#app-modal-footer').addClass('modal-footer--subcategory modal-footer--category');
    } else if (isCaseTypeVariant) {
      $('#app-modal').addClass('modal--case-type-form');
      $('#app-modal-dialog').addClass('modal-dialog--case-type');
      $('#app-modal-content').addClass('modal-content--case-type');
      $('#app-modal-header').addClass('modal-header--case-type');
      $('#app-modal-body').addClass('modal-body--case-type');
      $('#app-modal-footer').addClass('modal-footer--case-type modal-footer--form-actions');
    } else if (isCaseStateVariant) {
      $('#app-modal').addClass('modal--case-state-form');
      $('#app-modal-dialog').addClass('modal-dialog--case-state');
      $('#app-modal-content').addClass('modal-content--case-state');
      $('#app-modal-header').addClass('modal-header--case-state');
      $('#app-modal-body').addClass('modal-body--case-state');
      $('#app-modal-footer').addClass('modal-footer--case-state modal-footer--form-actions');
    } else if (isPriorityVariant) {
      $('#app-modal').addClass('modal--priority-form');
      $('#app-modal-dialog').addClass('modal-dialog--priority');
      $('#app-modal-content').addClass('modal-content--priority');
      $('#app-modal-header').addClass('modal-header--priority');
      $('#app-modal-body').addClass('modal-body--priority');
      $('#app-modal-footer').addClass('modal-footer--priority modal-footer--form-actions');
    } else if (isPriorityCategoryVariant) {
      $('#app-modal').addClass('modal--priority-category-form');
      $('#app-modal-dialog').addClass('modal-dialog--priority-category');
      $('#app-modal-content').addClass('modal-content--priority-category');
      $('#app-modal-header').addClass('modal-header--priority-category');
      $('#app-modal-body').addClass('modal-body--priority-category');
      $('#app-modal-footer').addClass('modal-footer--priority-category modal-footer--form-actions');
    } else if (isCauseTypeCatalogVariant) {
      $('#app-modal').addClass('modal--cause-type-catalog-form');
      $('#app-modal-dialog').addClass('modal-dialog--cause-type-catalog');
      $('#app-modal-content').addClass('modal-content--cause-type-catalog');
      $('#app-modal-header').addClass('modal-header--cause-type-catalog');
      $('#app-modal-body').addClass('modal-body--cause-type-catalog');
      $('#app-modal-footer').addClass('modal-footer--cause-type-catalog modal-footer--form-actions');
    } else if (isCategoryVariant) {
      $('#app-modal').addClass('modal--category-form');
      $('#app-modal-dialog').addClass('modal-dialog--category');
      $('#app-modal-content').addClass('modal-content--category');
      $('#app-modal-header').addClass('modal-header--category');
      $('#app-modal-body').addClass('modal-body--category-scroll');
      $('#app-modal-footer').addClass('modal-footer--category modal-footer--form-actions');
    } else if (isServiceVariant) {
      $('#app-modal').addClass('modal--service-form');
      $('#app-modal-dialog').addClass('modal-dialog--service');
      $('#app-modal-content').addClass('modal-content--service');
      $('#app-modal-header').addClass('modal-header--service');
      $('#app-modal-footer').addClass('modal-footer--service');
    } else {
      $('#app-modal-dialog').removeClass('modal-dialog--service modal-dialog--category modal-dialog--subcategory');
    }

    $('#app-modal-title').text(options.title);

    if (options.subtitle) {
      $('#app-modal-subtitle').text(options.subtitle).removeClass('d-none').attr('aria-hidden', 'false');
    } else {
      $('#app-modal-subtitle').addClass('d-none').attr('aria-hidden', 'true');
    }

    if (options.hideCloseButton) {
      $('#app-modal-close').addClass('d-none');
      $('#app-modal-header').addClass('modal-header--no-close');
    } else {
      $('#app-modal-header').removeClass('modal-header--no-close');
    }

    $('#app-modal-body').html(options.bodyHtml);

    const cancelClass = isFormVariant ? 'btn btn-modal-cancel' : 'btn btn-secondary';
    const saveClass = isFormVariant ? 'btn btn-modal-save' : 'btn btn-primary';

    if (isFormVariant) {
      $('#app-modal-footer').addClass('modal-footer--form-actions');
    }

    $('#app-modal-footer').html(
      '<button type="button" class="' + cancelClass + '" data-bs-dismiss="modal">Cancelar</button>' +
      '<button type="button" class="' + saveClass + '" id="app-modal-save">' +
        (options.saveText || 'Guardar') +
      '</button>'
    );

    $('#app-modal-save').off('click').on('click', function () {
      if (typeof options.onSave === 'function') {
        options.onSave(instance);
      }
    });

    instance.show();
  }

  return { confirm: confirm, form: form };
})(jQuery);
