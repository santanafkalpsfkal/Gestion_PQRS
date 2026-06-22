/**
 * Módulo Formulario FPQRS — registro público con selects dependientes.
 */
const FpqrsFormModule = (function ($) {
  'use strict';

  const MAX_FILES = 5;
  const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
  const SUBMIT_BTN_DEFAULT_HTML =
    '<span class="fpqrs-submit-btn__text">Radicar caso FPQRS</span>' +
    '<i class="bi bi-chevron-right" aria-hidden="true"></i>';
  const SUBMIT_DELAY_MS = 1500;

  const MIN_DESCRIPCION_LENGTH = 20;

  const REQUIRED_FIELD_SELECTORS = [
    '#tipo-identificacion',
    '#numero-identificacion',
    '#nombre-completo',
    '#correo',
    '#celular',
    '#case-tipo',
    '#case-servicio',
    '#case-categoria',
    '#case-subcategoria',
    '#case-descripcion'
  ];

  let categoriesData = [];
  let servicesData = [];
  let isAdminMode = false;
  let pendingFiles = [];
  let catalogsReady = false;

  function lockSelect($select, placeholder, title) {
    $select
      .html('<option value="">' + placeholder + '</option>')
      .val('')
      .prop('disabled', true)
      .attr('title', title || placeholder);
  }

  function unlockSelect($select, placeholder) {
    $select
      .prop('disabled', false)
      .attr('title', '')
      .html('<option value="">' + placeholder + '</option>');
  }

  function resetCascadeFromCategory() {
    lockSelect(
      $('#case-subcategoria'),
      'Seleccionar subcategoría...',
      'Seleccione primero una categoría'
    );
  }

  function resetCascadeFromService() {
    lockSelect(
      $('#case-categoria'),
      'Seleccionar categoría...',
      'Seleccione primero un servicio'
    );
    resetCascadeFromCategory();
  }

  function resetCascadeFromCaseType() {
    lockSelect(
      $('#case-servicio'),
      'Seleccionar servicio...',
      'Seleccione primero el tipo de caso'
    );
    resetCascadeFromService();
  }

  function loadFormCatalogs() {
    return StorageService.initAll()
      .then(function () {
        return StorageService.getCategories();
      })
      .then(function (data) {
        categoriesData = (data && data.categories) ? data.categories : [];
        servicesData = StorageService.getServices().filter(function (service) {
          return service.estado === 'activo';
        });
        catalogsReady = true;
        resetCascadeFromCaseType();
      })
      .catch(function (error) {
        console.warn('Error al cargar catálogos del formulario:', error);

        if (typeof window !== 'undefined' && window.FPQRS_FORM_CATALOGS) {
          categoriesData = window.FPQRS_FORM_CATALOGS.categories || [];
        }

        servicesData = StorageService.getServices().filter(function (service) {
          return service.estado === 'activo';
        });

        catalogsReady = categoriesData.length > 0 && servicesData.length > 0;
        resetCascadeFromCaseType();

        if (!catalogsReady) {
          App.showToast('No se pudieron cargar los catálogos del formulario.', 'warning');
        }
      });
  }

  function populateServiceOptions() {
    if (!servicesData.length) {
      lockSelect(
        $('#case-servicio'),
        'Catálogo de servicios no disponible',
        'No hay servicios disponibles'
      );
      return;
    }

    const options = servicesData.map(function (service) {
      return '<option value="' + service.id + '">' + service.nombre + '</option>';
    }).join('');

    unlockSelect($('#case-servicio'), 'Seleccionar servicio...');
    $('#case-servicio').append(options);
  }

  function onCaseTypeChange() {
    const caseType = $('#case-tipo').val();

    resetCascadeFromCaseType();

    if (!caseType) {
      return;
    }

    if (!catalogsReady) {
      lockSelect(
        $('#case-servicio'),
        'Cargando servicios...',
        'Espere a que carguen los catálogos'
      );
      return;
    }

    populateServiceOptions();
  }

  function getCategoriesByService(servicioId) {
    return categoriesData.filter(function (category) {
      return category.servicioId === servicioId;
    });
  }

  function onServiceChange() {
    const servicioId = $('#case-servicio').val();
    resetCascadeFromCategory();

    if (!servicioId) {
      lockSelect(
        $('#case-categoria'),
        'Seleccionar categoría...',
        'Seleccione primero un servicio'
      );
      return;
    }

    const categories = getCategoriesByService(servicioId);

    if (!categories.length) {
      lockSelect(
        $('#case-categoria'),
        'Sin categorías para este servicio',
        'No hay categorías disponibles para el servicio seleccionado'
      );
      return;
    }

    const catOptions = categories.map(function (category) {
      return '<option value="' + category.id + '">' + category.nombre + '</option>';
    }).join('');

    unlockSelect($('#case-categoria'), 'Seleccionar categoría...');
    $('#case-categoria').append(catOptions);
  }

  function onCategoryChange() {
    const categoriaId = $('#case-categoria').val();

    if (!categoriaId) {
      resetCascadeFromCategory();
      return;
    }

    const category = categoriesData.find(function (item) {
      return item.id === categoriaId;
    });

    if (!category || !category.subcategorias || !category.subcategorias.length) {
      lockSelect(
        $('#case-subcategoria'),
        'Sin subcategorías disponibles',
        'No hay subcategorías para la categoría seleccionada'
      );
      return;
    }

    const subOptions = category.subcategorias.map(function (sub) {
      return '<option value="' + sub.id + '">' + sub.nombre + '</option>';
    }).join('');

    unlockSelect($('#case-subcategoria'), 'Seleccionar subcategoría...');
    $('#case-subcategoria').append(subOptions);
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) {
      return bytes + ' B';
    }
    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + ' KB';
    }
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function renderFileList() {
    const $list = $('#fpqrs-file-list');
    $list.empty();

    if (!pendingFiles.length) {
      $list.addClass('hidden');
      return;
    }

    $list.removeClass('hidden');

    pendingFiles.forEach(function (file, index) {
      $list.append(
        $('<li/>', { class: 'fpqrs-file-list__item' }).append(
          $('<span/>', { class: 'fpqrs-file-list__name', text: file.name }),
          $('<span/>', { class: 'fpqrs-file-list__meta', text: formatFileSize(file.size) }),
          $('<button/>', {
            type: 'button',
            class: 'fpqrs-file-list__remove',
            'aria-label': 'Quitar ' + file.name,
            'data-file-index': index
          }).append($('<i/>', { class: 'bi bi-x-lg', 'aria-hidden': 'true' }))
        )
      );
    });
  }

  function addPendingFiles(fileList) {
    if (!fileList || !fileList.length) {
      return;
    }

    const rejected = [];

    Array.prototype.forEach.call(fileList, function (file) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        rejected.push(file.name + ' (supera 5 MB)');
        return;
      }

      if (pendingFiles.length >= MAX_FILES) {
        rejected.push('máximo ' + MAX_FILES + ' archivos');
        return;
      }

      const isDuplicate = pendingFiles.some(function (existing) {
        return existing.name === file.name && existing.size === file.size;
      });

      if (!isDuplicate) {
        pendingFiles.push(file);
      }
    });

    if (rejected.length) {
      App.showToast('No se pudo adjuntar: ' + rejected.join(', '), 'warning');
    }

    renderFileList();
  }

  function bindDropzone() {
    const dropzone = document.getElementById('fpqrs-dropzone');
    const fileInput = document.getElementById('fpqrs-file-input');

    if (!dropzone || !fileInput) {
      return;
    }

    dropzone.addEventListener('click', function () {
      fileInput.click();
    });

    dropzone.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        fileInput.click();
      }
    });

    dropzone.addEventListener('dragover', function (event) {
      event.preventDefault();
      dropzone.classList.add('is-dragover');
    });

    dropzone.addEventListener('dragleave', function (event) {
      event.preventDefault();
      if (!dropzone.contains(event.relatedTarget)) {
        dropzone.classList.remove('is-dragover');
      }
    });

    dropzone.addEventListener('drop', function (event) {
      event.preventDefault();
      dropzone.classList.remove('is-dragover');
      addPendingFiles(event.dataTransfer.files);
    });

    fileInput.addEventListener('change', function () {
      addPendingFiles(fileInput.files);
      fileInput.value = '';
    });

    $(document).on('click', '.fpqrs-file-list__remove', function () {
      const index = Number($(this).data('file-index'));
      if (!Number.isNaN(index)) {
        pendingFiles.splice(index, 1);
        renderFileList();
      }
    });
  }

  function getFormData() {
    const servicioId = $('#case-servicio').val();
    const categoriaId = $('#case-categoria').val();
    const subcategoriaId = $('#case-subcategoria').val();

    const servicio = servicesData.find(function (item) {
      return item.id === servicioId;
    }) || StorageService.getServiceById(servicioId);

    const categoria = categoriesData.find(function (item) {
      return item.id === categoriaId;
    });

    const subcategoria = categoria && categoria.subcategorias
      ? categoria.subcategorias.find(function (item) {
        return item.id === subcategoriaId;
      })
      : null;

    return {
      tipoIdentificacion: $('#tipo-identificacion').val(),
      numeroIdentificacion: $('#numero-identificacion').val().trim(),
      asociado: $('#nombre-completo').val().trim(),
      correo: $('#correo').val().trim(),
      celular: $('#celular').val().trim(),
      direccion: $('#direccion').val().trim(),
      tipo: $('#case-tipo').val(),
      servicioId: servicioId,
      servicio: servicio ? servicio.nombre : '',
      categoriaId: categoriaId,
      categoria: categoria ? categoria.nombre : '',
      subcategoriaId: subcategoriaId,
      subcategoria: subcategoria ? subcategoria.nombre : '',
      descripcion: $('#case-descripcion').val().trim(),
      responsable: 'Por asignar',
      prioridad: 'media',
      estado: 'activo',
      archivos: pendingFiles.slice()
    };
  }

  function clearValidationState() {
    REQUIRED_FIELD_SELECTORS.forEach(function (selector) {
      $(selector).removeClass('is-invalid');
    });
    $('.fpqrs-consent-block').removeClass('is-invalid');
  }

  function highlightInvalidFields(data) {
    clearValidationState();

    const valuesBySelector = {
      '#tipo-identificacion': data.tipoIdentificacion,
      '#numero-identificacion': data.numeroIdentificacion,
      '#nombre-completo': data.asociado,
      '#correo': data.correo,
      '#celular': data.celular,
      '#case-tipo': data.tipo,
      '#case-servicio': data.servicioId,
      '#case-categoria': data.categoriaId,
      '#case-subcategoria': data.subcategoriaId,
      '#case-descripcion': data.descripcion
    };

    REQUIRED_FIELD_SELECTORS.forEach(function (selector) {
      if (!valuesBySelector[selector]) {
        $(selector).addClass('is-invalid');
      }
    });

    if (data.descripcion && data.descripcion.length < MIN_DESCRIPCION_LENGTH) {
      $('#case-descripcion').addClass('is-invalid');
    }

    if (data.correo && !App.isValidEmail(data.correo)) {
      $('#correo').addClass('is-invalid');
    }

    if (!$('#consent-datos').is(':checked')) {
      $('.fpqrs-consent-block').addClass('is-invalid');
    }

    const $firstInvalid = $('#form-fpqrs .is-invalid').first();
    if ($firstInvalid.length) {
      $firstInvalid[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function validateForm(data) {
    if (!catalogsReady) {
      return 'Los catálogos del formulario aún no están disponibles. Recargue la página.';
    }

    if (!data.tipoIdentificacion || !data.numeroIdentificacion || !data.asociado ||
        !data.correo || !data.celular || !data.tipo || !data.servicioId ||
        !data.categoriaId || !data.subcategoriaId || !data.descripcion) {
      return 'Por favor complete todos los campos obligatorios en el orden indicado.';
    }

    if (data.descripcion.length < MIN_DESCRIPCION_LENGTH) {
      return 'La descripción detallada debe tener al menos ' + MIN_DESCRIPCION_LENGTH + ' caracteres.';
    }

    if (!$('#consent-datos').is(':checked')) {
      return 'Debe autorizar el tratamiento de datos personales para continuar.';
    }

    if (!App.isValidEmail(data.correo)) {
      return 'Ingrese un correo electrónico válido.';
    }

    return null;
  }

  function resetFormState() {
    pendingFiles = [];
    renderFileList();
    $('#case-tipo').val('');
    resetCascadeFromCaseType();
    $('#consent-datos').prop('checked', false);
    clearValidationState();
  }

  function setSubmitButtonLoading(isLoading) {
    const $btn = $('#btn-submit-form');

    if (isLoading) {
      $btn
        .prop('disabled', true)
        .addClass('is-loading')
        .html(
          '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>' +
          '<span class="fpqrs-submit-btn__text">Radicando...</span>'
        );
      return;
    }

    $btn
      .prop('disabled', false)
      .removeClass('is-loading')
      .html(SUBMIT_BTN_DEFAULT_HTML);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const data = getFormData();
    const error = validateForm(data);
    const $alert = $('#form-alert-container');

    if (error) {
      highlightInvalidFields(data);
      App.showAlert($alert, error, 'warning');
      App.showToast(error, 'warning');
      return;
    }

    clearValidationState();
    setSubmitButtonLoading(true);

    window.setTimeout(function () {
      StorageService.initAll().then(function () {
        const saved = StorageService.createCase(data);

        $('#form-fpqrs')[0].reset();
        resetFormState();

        App.showToast(
          'Caso radicado exitosamente. Radicado: ' + saved.radicado,
          'success'
        );

        if (isAdminMode) {
          window.setTimeout(function () {
            App.redirect('case-detail.html?id=' + saved.id);
          }, 2000);
        }
      }).finally(function () {
        setSubmitButtonLoading(false);
      });
    }, SUBMIT_DELAY_MS);
  }

  function setupAdminMode() {
    isAdminMode = App.getUrlParam('mode') === 'admin';
    if (isAdminMode) {
      App.requireAuth();
      Navbar.mount('#navbar-container');
      Sidebar.mount('#sidebar-container', 'fpqrs-form');
      $('#admin-layout').removeClass('d-none');
      $('#public-layout').addClass('d-none');
      $('#form-page-title').text('Crear caso FPQRS');
    } else {
      $('#admin-layout').addClass('d-none');
      $('#public-layout').removeClass('d-none');
      $('#form-page-title').text('Registrar caso FPQRS');
    }
  }

  function bindFormValidation() {
    $('#form-fpqrs').on('input change', 'input, select, textarea', function () {
      $(this).removeClass('is-invalid');
    });

    $('#consent-datos').on('change', function () {
      if ($(this).is(':checked')) {
        $('.fpqrs-consent-block').removeClass('is-invalid');
      }
    });
  }

  function bindCascadeSelects() {
    $('#case-tipo').on('change', onCaseTypeChange);
    $('#case-servicio').on('change', onServiceChange);
    $('#case-categoria').on('change', onCategoryChange);

    $('.fpqrs-cascade-select').on('mousedown', function (event) {
      if (this.disabled) {
        event.preventDefault();
      }
    });
  }

  function init() {
    setupAdminMode();
    resetCascadeFromCaseType();
    bindCascadeSelects();
    bindDropzone();
    bindFormValidation();

    loadFormCatalogs().then(function () {
      if ($('#case-tipo').val()) {
        onCaseTypeChange();
      }
    });

    $('#form-fpqrs').on('submit', handleSubmit);

    $('#consent-policy-link').on('click', function (event) {
      event.preventDefault();
      App.showToast('Política de Tratamiento de Datos Personales — documento de referencia.', 'info');
    });
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
