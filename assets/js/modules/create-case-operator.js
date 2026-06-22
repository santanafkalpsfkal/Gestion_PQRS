/**
 * Módulo Crear caso por operador — flujo secuencial con stepper.
 */
const CreateCaseOperatorModule = (function ($) {
  'use strict';

  const SEARCH_DELAY_MS = 1000;
  const CREATE_DELAY_MS = 1200;
  const PANEL_FADE_MS = 220;
  const VIEW_FADE_MS = 180;
  const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
  const MAX_FILES = 5;

  const CANAL_LABELS = {
    presencial: 'Atención presencial',
    telefono: 'Línea telefónica',
    'app-movil': 'App Móvil',
    'portal-web': 'Portal Web',
    correo: 'Correo electrónico'
  };

  const RESPONSABLES_DEMO = {
    'srv-001': 'Carlos Andrés Moreno',
    'srv-002': 'Jorge Iván Castillo',
    'srv-003': 'Iván Darío Zapata',
    'srv-004': 'Patricia Inés Agudelo',
    'srv-005': 'Rodrigo Esteban Muñoz'
  };

  const REQUIRED_REGISTER_SELECTORS = [
    '#op-case-tipo',
    '#op-case-servicio',
    '#op-case-categoria',
    '#op-case-subcategoria',
    '#op-case-descripcion',
    '#op-case-canal'
  ];

  const DEMO_ASSOCIATES = [
    {
      id: '71456023',
      nit: '71456023',
      tipoId: 'CC',
      nombre: 'Jorge Luis Patiño Restrepo',
      email: 'jl.patino@empresa.com.co',
      celular: '3209876543',
      direccion: 'Av El Poblado #12-45, Medellín',
      estado: 'Activo',
      iniciales: 'JP'
    },
    {
      id: '52987461',
      nit: '52987461',
      tipoId: 'CC',
      nombre: 'Sandra Milena Aguirre Torres',
      email: 'sandra.aguirre@correo.com.co',
      celular: '3104567890',
      direccion: 'Cra 43A #1-50, Medellín',
      estado: 'Activo',
      iniciales: 'SA'
    },
    {
      id: '43678901',
      nit: '43678901',
      tipoId: 'CC',
      nombre: 'María Alejandra Cárdenas López',
      email: 'ma.cardenas@correo.com.co',
      celular: '3156789012',
      direccion: 'Carrera 80 #45-12, Medellín',
      estado: 'Activo',
      iniciales: 'MC'
    },
    {
      id: '900123456',
      nit: '900123456-7',
      tipoId: 'NIT',
      nombre: 'Inversiones Pacífico Ltda.',
      email: 'contacto@inversionespacifico.com',
      celular: '6043217890',
      direccion: 'Calle 10 #42-18, Medellín',
      estado: 'Activo',
      iniciales: 'IP'
    }
  ];

  const state = {
    pasoActual: 1,
    asociadoSeleccionado: null,
    resultadosBusqueda: [],
    vistaSeleccion: 'tabla',
    casoCreado: null
  };

  let categoriesData = [];
  let servicesData = [];
  let catalogsReady = false;
  let pendingFiles = [];

  function getSelectLabel(selector) {
    const $option = $(selector + ' option:selected');
    return $option.length ? $option.text().trim() : '—';
  }

  function formatFechaCreacion(date) {
    const value = date || new Date();
    const formatted = value.toLocaleString('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    return formatted.replace(',', '');
  }

  function generateRadicado() {
    const sequence = String(Math.floor(1000 + Math.random() * 8999));
    return 'FPQRS-2026-' + sequence;
  }

  function getAutoPrioridad(tipoCaso) {
    if (tipoCaso === 'reclamo' || tipoCaso === 'queja') {
      return 'Alta';
    }
    if (tipoCaso === 'peticion') {
      return 'Media';
    }
    return 'Baja';
  }

  function getAutoSla(prioridad) {
    if (prioridad === 'Alta') {
      return '4 horas';
    }
    if (prioridad === 'Media') {
      return '24 horas';
    }
    return '48 horas';
  }

  function getAutoResponsable(servicioId) {
    return RESPONSABLES_DEMO[servicioId] || 'Valentina Ospina Ríos';
  }

  function buildCasoFromForm() {
    const associate = state.asociadoSeleccionado;
    const tipoCaso = $('#op-case-tipo').val();
    const servicioId = $('#op-case-servicio').val();
    const prioridad = getAutoPrioridad(tipoCaso);
    const fechaCreacion = new Date();
    const user = AuthService.getCurrentUser();

    return {
      radicado: generateRadicado(),
      fechaCreacion: formatFechaCreacion(fechaCreacion),
      fechaCreacionIso: fechaCreacion.toISOString(),
      asociado: associate.nombre,
      identificacion: getIdentificacionLabel(associate),
      tipoCaso: App.getTypeLabel(tipoCaso),
      tipoCasoSlug: tipoCaso,
      servicio: getSelectLabel('#op-case-servicio'),
      servicioId: servicioId,
      categoria: getSelectLabel('#op-case-categoria'),
      subcategoria: getSelectLabel('#op-case-subcategoria'),
      prioridad: prioridad,
      responsable: getAutoResponsable(servicioId),
      sla: getAutoSla(prioridad),
      canal: CANAL_LABELS[$('#op-case-canal').val()] || getSelectLabel('#op-case-canal'),
      descripcion: $('#op-case-descripcion').val().trim(),
      archivosAdjuntos: pendingFiles.length,
      creadoPor: user ? user.name : 'Operador',
      creadoPorEmail: user ? user.email : 'operador@SCKsystems.com.co',
      ipRegistro: '190.24.135.78'
    };
  }

  function renderConfirmacion(caso) {
    $('#confirm-radicado').text(caso.radicado);
    $('#summary-radicado').text(caso.radicado);
    $('#summary-fecha').text(caso.fechaCreacion);
    $('#summary-asociado').text(caso.asociado);
    $('#summary-identificacion').text(caso.identificacion);
    $('#summary-tipo').text(caso.tipoCaso);
    $('#summary-servicio').text(caso.servicio);
    $('#summary-categoria').text(caso.categoria);
    $('#summary-subcategoria').text(caso.subcategoria);
    $('#summary-prioridad').text(caso.prioridad);
    $('#summary-responsable').text(caso.responsable);
    $('#summary-sla').text(caso.sla);
    $('#summary-canal').text(caso.canal);
    $('#summary-descripcion').text(caso.descripcion);
    $('#confirm-audit-text').text(
      'Caso creado por ' + caso.creadoPor + ' (' + caso.creadoPorEmail + ') · IP ' +
      caso.ipRegistro + ' · ' + caso.fechaCreacion
    );
  }

  function setCreateButtonLoading(isLoading) {
    const $btn = $('#btn-create-case');

    if (isLoading) {
      $btn.prop('disabled', true);
      $btn.html(
        '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>' +
        'Creando caso...'
      );
      return;
    }

    $btn.html(
      '<i class="bi bi-check-lg" aria-hidden="true"></i>' +
      'Crear caso'
    );
    updateCreateCaseButtonState();
  }

  function resetFlujoCompleto() {
    state.asociadoSeleccionado = null;
    state.resultadosBusqueda = [];
    state.vistaSeleccion = 'tabla';
    state.casoCreado = null;

    const validateForm = document.getElementById('form-validate-associate');
    if (validateForm) {
      validateForm.reset();
    }

    resetRegisterForm();
    clearFieldErrors();
    setCreateButtonLoading(false);
  }

  function buildInitials(nombre) {
    const parts = (nombre || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return '—';
    }
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  function getIdentificacionLabel(associate) {
    if (associate.tipoId === 'NIT') {
      return 'NIT ' + associate.nit;
    }
    return associate.tipoId + ' ' + associate.id;
  }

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
      $('#op-case-subcategoria'),
      'Seleccione una categoría primero',
      'Seleccione primero una categoría'
    );
  }

  function resetCascadeFromService() {
    lockSelect(
      $('#op-case-categoria'),
      'Seleccione un servicio primero',
      'Seleccione primero un servicio'
    );
    resetCascadeFromCategory();
  }

  function resetCascadeFromCaseType() {
    lockSelect(
      $('#op-case-servicio'),
      'Seleccione un tipo de caso primero',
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
        console.warn('Error al cargar catálogos del operador:', error);

        if (typeof window !== 'undefined' && window.FPQRS_FORM_CATALOGS) {
          categoriesData = window.FPQRS_FORM_CATALOGS.categories || [];
        }

        servicesData = StorageService.getServices().filter(function (service) {
          return service.estado === 'activo';
        });

        catalogsReady = categoriesData.length > 0 && servicesData.length > 0;
        resetCascadeFromCaseType();
      });
  }

  function populateServiceOptions() {
    if (!servicesData.length) {
      lockSelect(
        $('#op-case-servicio'),
        'Catálogo de servicios no disponible',
        'No hay servicios disponibles'
      );
      return;
    }

    const options = servicesData.map(function (service) {
      return '<option value="' + service.id + '">' + service.nombre + '</option>';
    }).join('');

    unlockSelect($('#op-case-servicio'), 'Seleccione...');
    $('#op-case-servicio').append(options);
  }

  function getCategoriesByService(servicioId) {
    return categoriesData.filter(function (category) {
      return category.servicioId === servicioId;
    });
  }

  function onCaseTypeChange() {
    const caseType = $('#op-case-tipo').val();

    resetCascadeFromCaseType();

    if (!caseType) {
      updateCreateCaseButtonState();
      return;
    }

    if (!catalogsReady) {
      lockSelect(
        $('#op-case-servicio'),
        'Cargando servicios...',
        'Espere a que carguen los catálogos'
      );
      updateCreateCaseButtonState();
      return;
    }

    populateServiceOptions();
    updateCreateCaseButtonState();
  }

  function onServiceChange() {
    const servicioId = $('#op-case-servicio').val();
    resetCascadeFromCategory();

    if (!servicioId) {
      lockSelect(
        $('#op-case-categoria'),
        'Seleccione un servicio primero',
        'Seleccione primero un servicio'
      );
      updateCreateCaseButtonState();
      return;
    }

    const categories = getCategoriesByService(servicioId);

    if (!categories.length) {
      lockSelect(
        $('#op-case-categoria'),
        'Sin categorías para este servicio',
        'No hay categorías disponibles para el servicio seleccionado'
      );
      updateCreateCaseButtonState();
      return;
    }

    const catOptions = categories.map(function (category) {
      return '<option value="' + category.id + '">' + category.nombre + '</option>';
    }).join('');

    unlockSelect($('#op-case-categoria'), 'Seleccione...');
    $('#op-case-categoria').append(catOptions);
    updateCreateCaseButtonState();
  }

  function onCategoryChange() {
    const categoriaId = $('#op-case-categoria').val();

    if (!categoriaId) {
      resetCascadeFromCategory();
      updateCreateCaseButtonState();
      return;
    }

    const category = categoriesData.find(function (item) {
      return item.id === categoriaId;
    });

    if (!category || !category.subcategorias || !category.subcategorias.length) {
      lockSelect(
        $('#op-case-subcategoria'),
        'Sin subcategorías disponibles',
        'No hay subcategorías para la categoría seleccionada'
      );
      updateCreateCaseButtonState();
      return;
    }

    const subOptions = category.subcategorias.map(function (sub) {
      return '<option value="' + sub.id + '">' + sub.nombre + '</option>';
    }).join('');

    unlockSelect($('#op-case-subcategoria'), 'Seleccione...');
    $('#op-case-subcategoria').append(subOptions);
    updateCreateCaseButtonState();
  }

  function actualizarStepper(paso) {
    $('#operator-stepper .operator-step').each(function () {
      const $step = $(this);
      const stepNumber = Number($step.data('step'));
      const $circle = $step.find('.operator-step__circle');
      const defaultIcon = $circle.data('icon-default');

      $step.removeClass('is-active is-completed');

      if (stepNumber < paso) {
        $step.addClass('is-completed');
        $circle.find('i').attr('class', 'bi bi-check-lg');
      } else if (stepNumber === paso) {
        $step.addClass('is-active');
        $circle.find('i').attr('class', 'bi ' + defaultIcon);
      } else {
        $circle.find('i').attr('class', 'bi ' + defaultIcon);
      }
    });
  }

  function updateStep2Footer() {
    const $footer = $('#step2-action-footer');
    const $continue = $('#btn-select-continue');

    if (state.vistaSeleccion === 'detalle') {
      $continue.removeClass('d-none');
      $footer
        .removeClass('justify-content-start')
        .addClass('justify-content-between');
      return;
    }

    $continue.addClass('d-none');
    $footer
      .removeClass('justify-content-between')
      .addClass('justify-content-start');
  }

  function renderizarVistaSeleccion() {
    const $tableView = $('#associate-table-view');
    const $detailView = $('#associate-detail-view');

    if (state.vistaSeleccion === 'tabla') {
      $detailView.stop(true, true).hide().addClass('d-none');
      $tableView.removeClass('d-none').stop(true, true).hide().fadeIn(VIEW_FADE_MS, updateStep2Footer);
      return;
    }

    $tableView.stop(true, true).hide().addClass('d-none');
    $detailView.removeClass('d-none').stop(true, true).hide().fadeIn(VIEW_FADE_MS, updateStep2Footer);
  }

  function renderizarPaso(numero) {
    const $currentPanel = $('.operator-step-panel.is-visible');
    const $nextPanel = $('#step-panel-' + numero);

    state.pasoActual = numero;
    actualizarStepper(numero);

    if (!$nextPanel.length) {
      return;
    }

    if ($currentPanel.length && !$currentPanel.is($nextPanel)) {
      $currentPanel.stop(true, true).fadeOut(PANEL_FADE_MS, function () {
        $currentPanel.removeClass('is-visible').prop('hidden', true);
        $nextPanel.prop('hidden', false).addClass('is-visible').hide().fadeIn(PANEL_FADE_MS);

        if (numero === 2) {
          renderizarVistaSeleccion();
        }
        if (numero === 3) {
          actualizarBannerRegistro();
        }
      });
      return;
    }

    $('.operator-step-panel').removeClass('is-visible').prop('hidden', true);
    $nextPanel.prop('hidden', false).addClass('is-visible').show();

    if (numero === 2) {
      renderizarVistaSeleccion();
    }
    if (numero === 3) {
      actualizarBannerRegistro();
    }
  }

  function actualizarBannerRegistro() {
    const associate = state.asociadoSeleccionado;
    if (!associate) {
      return;
    }

    const iniciales = associate.iniciales || buildInitials(associate.nombre);

    $('#register-banner-avatar').text(iniciales);
    $('#register-banner-name').text(associate.nombre);
    $('#register-banner-meta').text(
      getIdentificacionLabel(associate) + ' · ' + associate.email + ' · ' + associate.celular
    );
  }

  function updateCharCounter() {
    const length = $('#op-case-descripcion').val().length;
    $('#op-char-counter').text(length + (length === 1 ? ' carácter' : ' caracteres'));
  }

  function isRegisterFormComplete() {
    return REQUIRED_REGISTER_SELECTORS.every(function (selector) {
      const value = $(selector).val();
      return value !== null && String(value).trim() !== '';
    });
  }

  function updateCreateCaseButtonState() {
    $('#btn-create-case').prop('disabled', !isRegisterFormComplete());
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
    const $list = $('#op-file-list');
    $list.empty();

    if (!pendingFiles.length) {
      $list.addClass('d-none');
      return;
    }

    $list.removeClass('d-none');

    pendingFiles.forEach(function (file, index) {
      $list.append(
        $('<li/>', { class: 'operator-file-list__item' }).append(
          $('<span/>', { class: 'operator-file-list__name', text: file.name }),
          $('<span/>', { class: 'operator-file-list__meta', text: formatFileSize(file.size) }),
          $('<button/>', {
            type: 'button',
            class: 'operator-file-list__remove',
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
        rejected.push(file.name + ' (supera 20 MB)');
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
    const dropzone = document.getElementById('op-dropzone');
    const fileInput = document.getElementById('op-file-input');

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
  }

  function resetRegisterForm() {
    const form = document.getElementById('form-register-case');
    if (form) {
      form.reset();
    }
    pendingFiles = [];
    renderFileList();
    resetCascadeFromCaseType();
    updateCharCounter();
    updateCreateCaseButtonState();
  }

  function clearFieldErrors() {
    $('#associate-id, #associate-email').removeClass('is-invalid');
    $('#associate-id-error, #associate-email-error').text('').removeClass('d-block');
  }

  function setFieldError(fieldId, message) {
    $('#' + fieldId).addClass('is-invalid');
    $('#' + fieldId + '-error').text(message).addClass('d-block');
  }

  function setFieldErrors(fields, message) {
    fields.forEach(function (fieldId) {
      setFieldError(fieldId, message);
    });
  }

  function buscarAsociados(idNumber, email) {
    const idQuery = (idNumber || '').trim();
    const emailQuery = (email || '').trim().toLowerCase();

    return DEMO_ASSOCIATES.filter(function (associate) {
      const idValue = associate.tipoId === 'NIT' ? associate.nit : associate.id;
      const idMatch =
        idValue.indexOf(idQuery) !== -1 ||
        associate.id.indexOf(idQuery) !== -1;

      if (!emailQuery) {
        return idMatch;
      }

      const emailMatch = associate.email.toLowerCase().indexOf(emailQuery) !== -1;
      return idMatch && emailMatch;
    });
  }

  function renderResultsTable(resultados) {
    const $tbody = $('#associates-results-body');
    const countLabel = resultados.length === 1
      ? '1 asociado encontrado'
      : resultados.length + ' asociados encontrados';

    $('#results-count').text(countLabel);

    if (!resultados.length) {
      $tbody.html(
        '<tr><td colspan="7" class="operator-results-empty">No hay registros para mostrar.</td></tr>'
      );
      return;
    }

    const rowsHtml = resultados.map(function (associate) {
      const idValue = associate.tipoId === 'NIT' ? associate.nit : associate.id;

      return (
        '<tr data-associate-id="' + associate.id + '">' +
          '<td class="operator-cell-name">' + associate.nombre + '</td>' +
          '<td>' + associate.tipoId + '</td>' +
          '<td>' + idValue + '</td>' +
          '<td class="operator-cell-email">' + associate.email + '</td>' +
          '<td>' + associate.celular + '</td>' +
          '<td><span class="operator-status-pill">' + associate.estado + '</span></td>' +
          '<td class="text-end">' +
            '<button type="button" class="btn btn-operator-select btn-select-associate" ' +
              'data-associate-id="' + associate.id + '" ' +
              'aria-label="Seleccionar ' + associate.nombre + '">' +
              'Seleccionar' +
            '</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    $tbody.html(rowsHtml);
  }

  function actualizarCardAsociado(associate) {
    const iniciales = associate.iniciales || buildInitials(associate.nombre);

    $('#found-avatar').text(iniciales);
    $('#found-nombre').text(associate.nombre);
    $('#found-identificacion').text(getIdentificacionLabel(associate));
    $('#found-email').text(associate.email);
    $('#found-telefono').text(associate.celular);
    $('#found-direccion').text(associate.direccion);
  }

  function setValidateButtonLoading(isLoading) {
    const $btn = $('#btn-validate-associate');
    const $text = $btn.find('.btn-operator-validate__text');
    const $icon = $btn.find('.btn-validate-icon');
    const $spinner = $btn.find('.btn-validate-spinner');

    if (isLoading) {
      $btn.prop('disabled', true);
      $icon.addClass('d-none');
      $spinner.removeClass('d-none');
      $text.text('Buscando...');
      return;
    }

    $btn.prop('disabled', false);
    $icon.removeClass('d-none');
    $spinner.addClass('d-none');
    $text.text('Validar asociado');
  }

  function validateSearchForm() {
    const idNumber = $('#associate-id').val().trim();
    const email = $('#associate-email').val().trim();

    clearFieldErrors();

    if (!idNumber) {
      setFieldError('associate-id', 'Ingrese el número de identificación del asociado.');
      return false;
    }

    if (email && !App.isValidEmail(email)) {
      setFieldError('associate-email', 'Ingrese un correo electrónico válido.');
      return false;
    }

    return { idNumber: idNumber, email: email };
  }

  function handleValidateSubmit(event) {
    event.preventDefault();

    const formData = validateSearchForm();
    if (!formData) {
      return;
    }

    setValidateButtonLoading(true);

    window.setTimeout(function () {
      const resultados = buscarAsociados(formData.idNumber, formData.email);

      setValidateButtonLoading(false);

      if (!resultados.length) {
        const notFoundMessage = formData.email
          ? 'No se encontraron asociados con los datos ingresados.'
          : 'No se encontraron asociados con el número de identificación ingresado.';

        setFieldError('associate-id', notFoundMessage);

        if (formData.email) {
          setFieldError('associate-email', notFoundMessage);
        }

        App.showToast('No se encontraron resultados.', 'warning');
        return;
      }

      state.resultadosBusqueda = resultados;
      state.asociadoSeleccionado = null;
      state.vistaSeleccion = 'tabla';

      renderResultsTable(resultados);
      renderizarPaso(2);

      App.showToast(
        resultados.length === 1
          ? 'Se encontró 1 asociado.'
          : 'Se encontraron ' + resultados.length + ' asociados.',
        'success'
      );
    }, SEARCH_DELAY_MS);
  }

  function handleSelectAssociate(event) {
    const associateId = $(event.currentTarget).data('associate-id');
    const associate = state.resultadosBusqueda.find(function (item) {
      return item.id === String(associateId);
    });

    if (!associate) {
      App.showToast('No se pudo seleccionar el asociado.', 'danger');
      return;
    }

    state.asociadoSeleccionado = associate;
    actualizarCardAsociado(associate);
    state.vistaSeleccion = 'detalle';
    renderizarVistaSeleccion();
  }

  function handleContinueToRegister() {
    if (!state.asociadoSeleccionado) {
      App.showToast('Seleccione un asociado para continuar.', 'warning');
      return;
    }

    renderizarPaso(3);
    updateCreateCaseButtonState();
    App.showToast('Asociado seleccionado. Continúe con el registro del caso.', 'success');
  }

  function handleBackFromRegister() {
    state.vistaSeleccion = 'detalle';
    renderizarPaso(2);
  }

  function handleChangeAssociateStep2() {
    if (state.vistaSeleccion === 'detalle') {
      state.asociadoSeleccionado = null;
      state.vistaSeleccion = 'tabla';
      renderizarVistaSeleccion();
      return;
    }

    renderizarPaso(1);
  }

  function handleChangeAssociate() {
    resetFlujoCompleto();
    renderizarPaso(1);
    App.showToast('Seleccione un nuevo asociado para continuar.', 'info');
  }

  function handleCreateCaseSubmit(event) {
    event.preventDefault();

    if (!isRegisterFormComplete()) {
      App.showToast('Complete todos los campos obligatorios.', 'warning');
      updateCreateCaseButtonState();
      return;
    }

    if (!state.asociadoSeleccionado) {
      App.showToast('No hay un asociado seleccionado.', 'warning');
      return;
    }

    setCreateButtonLoading(true);

    window.setTimeout(function () {
      state.casoCreado = buildCasoFromForm();
      renderConfirmacion(state.casoCreado);
      setCreateButtonLoading(false);
      renderizarPaso(4);
      App.showToast('Caso radicado exitosamente.', 'success');
    }, CREATE_DELAY_MS);
  }

  function handleCreateAnotherCase() {
    resetFlujoCompleto();
    renderizarPaso(1);
    App.showToast('Puede registrar un nuevo caso.', 'info');
  }

  function bindEvents() {
    $('#form-validate-associate').on('submit', handleValidateSubmit);

    $('#associate-id, #associate-email').on('input', function () {
      const fieldId = $(this).attr('id');
      $(this).removeClass('is-invalid');
      $('#' + fieldId + '-error').text('').removeClass('d-block');
    });

    $(document).on('click', '.btn-select-associate', handleSelectAssociate);
    $('#btn-select-continue').on('click', handleContinueToRegister);
    $('#btn-change-associate-step2').on('click', handleChangeAssociateStep2);
    $('#btn-register-back').on('click', handleBackFromRegister);
    $('#btn-change-associate').on('click', handleChangeAssociate);
    $('#btn-create-another').on('click', handleCreateAnotherCase);
    $('#form-register-case').on('submit', handleCreateCaseSubmit);

    $('#op-case-tipo').on('change', onCaseTypeChange);
    $('#op-case-servicio').on('change', onServiceChange);
    $('#op-case-categoria').on('change', onCategoryChange);
    $('#op-case-subcategoria, #op-case-canal').on('change', updateCreateCaseButtonState);

    $('#op-case-descripcion').on('input', function () {
      updateCharCounter();
      updateCreateCaseButtonState();
    });

    $(document).on('click', '.operator-file-list__remove', function () {
      const index = Number($(this).data('file-index'));
      pendingFiles.splice(index, 1);
      renderFileList();
    });
  }

  function init() {
    App.requireAuth();
    Sidebar.mount('#sidebar-container', 'create-case-operator');
    Navbar.mount('#navbar-container');

    bindDropzone();
    bindEvents();
    updateCharCounter();
    updateCreateCaseButtonState();
    resetCascadeFromCaseType();

    loadFormCatalogs().finally(function () {
      renderizarPaso(1);
    });
  }

  $(document).ready(init);

  return {
    init: init,
    state: state,
    renderizarPaso: renderizarPaso,
    actualizarStepper: actualizarStepper
  };
})(jQuery);
