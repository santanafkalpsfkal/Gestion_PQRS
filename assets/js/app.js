/**
 * Aplicación global Demo Sistema PQRS — SCKora Systems.
 */
const App = (function ($) {
  'use strict';

  const TYPE_LABELS = {
    felicitacion: 'Felicitación',
    peticion: 'Petición',
    queja: 'Queja',
    reclamo: 'Reclamo',
    sugerencia: 'Sugerencia'
  };

  const STATUS_LABELS = {
    activo: 'Activo',
    en_proceso: 'En proceso',
    cerrado: 'Cerrado',
    pendiente: 'Pendiente'
  };

  const PRIORITY_LABELS = {
    alta: 'Alta',
    media: 'Media',
    baja: 'Baja'
  };

  const ID_TYPE_LABELS = {
    CC: 'Cédula de ciudadanía',
    CE: 'Cédula de extranjería',
    TI: 'Tarjeta de identidad',
    NIT: 'NIT',
    PAS: 'Pasaporte'
  };

  function getUrlParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  const SESSION_NOTICE_KEY = 'fpqrs_session_notice';

  function redirect(path) {
    window.location.href = path;
  }

  function requireAuth() {
    if (!AuthService.isAuthenticated()) {
      redirect('login.html');
    }
  }

  function requireAdmin() {
    requireAuth();
    if (!AuthService.isAdmin()) {
      sessionStorage.setItem(SESSION_NOTICE_KEY, JSON.stringify({ type: 'forbidden' }));
      redirect('inbox.html');
    }
  }

  function redirectIfAuthenticated() {
    if (AuthService.isAuthenticated()) {
      redirect(AuthService.getHomePage());
    }
  }

  function logout() {
    sessionStorage.setItem(SESSION_NOTICE_KEY, JSON.stringify({ type: 'logout' }));
    AuthService.clearSession();
    redirect('login.html');
  }

  function showPendingSessionNotice() {
    const raw = sessionStorage.getItem(SESSION_NOTICE_KEY);
    if (!raw) {
      return;
    }

    sessionStorage.removeItem(SESSION_NOTICE_KEY);

    try {
      const notice = JSON.parse(raw);
      if (notice.type === 'login') {
        showToast(
          'Bienvenido, ' + (notice.name || 'usuario') + '. Sesión iniciada correctamente.',
          'success'
        );
      } else if (notice.type === 'logout') {
        showToast('Sesión cerrada correctamente.', 'info');
      } else if (notice.type === 'forbidden') {
        showToast('No tiene permisos para ingresar a esta sección.', 'warning');
      }
    } catch (error) {
      console.warn('No se pudo mostrar la notificación de sesión:', error);
    }
  }

  function formatDate(isoDate) {
    if (!isoDate) {
      return '—';
    }
    return new Date(isoDate).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatDateShort(isoDate) {
    if (!isoDate) {
      return '—';
    }
    return new Date(isoDate).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  function getTypeLabel(type) {
    return TYPE_LABELS[type] || type;
  }

  function getStatusLabel(status) {
    return STATUS_LABELS[status] || status;
  }

  function getPriorityLabel(priority) {
    return PRIORITY_LABELS[priority] || priority;
  }

  function getIdTypeLabel(type) {
    return ID_TYPE_LABELS[type] || type;
  }

  function showAlert($container, message, type) {
    $container.html(
      '<div class="alert alert-' + type + ' alert-dismissible fade show" role="alert">' +
        message +
        '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>' +
      '</div>'
    );
  }

  const TOAST_TYPES = {
    success: {
      title: 'Operación exitosa',
      icon: 'bi-check-lg',
      className: 'app-toast--success',
      delay: 4500
    },
    danger: {
      title: 'Error',
      icon: 'bi-x-lg',
      className: 'app-toast--danger',
      delay: 6000
    },
    warning: {
      title: 'Atención',
      icon: 'bi-exclamation-lg',
      className: 'app-toast--warning',
      delay: 5500
    },
    info: {
      title: 'Información',
      icon: 'bi-info-lg',
      className: 'app-toast--info',
      delay: 4500
    }
  };

  function getToastMarkup() {
    return (
      '<div class="toast-container app-toast-container position-fixed bottom-0 end-0 p-3">' +
        '<div id="app-toast" class="toast app-toast app-toast--success border-0" role="alert" ' +
          'aria-live="polite" aria-atomic="true" data-bs-autohide="true" data-bs-delay="4500">' +
          '<div class="app-toast__inner">' +
            '<div class="app-toast__icon-wrap" id="toast-icon-wrap" aria-hidden="true">' +
              '<i class="bi bi-check-lg" id="toast-icon"></i>' +
            '</div>' +
            '<div class="app-toast__content">' +
              '<p class="app-toast__title" id="toast-title">Operación exitosa</p>' +
              '<p class="app-toast__message" id="toast-message"></p>' +
            '</div>' +
            '<button type="button" class="app-toast__close" data-bs-dismiss="toast" aria-label="Cerrar notificación">' +
              '<i class="bi bi-x-lg" aria-hidden="true"></i>' +
            '</button>' +
          '</div>' +
          '<div class="app-toast__progress" id="toast-progress" aria-hidden="true"></div>' +
        '</div>' +
      '</div>'
    );
  }

  function ensureToast() {
    let toastEl = document.getElementById('app-toast');
    const isLegacyToast = toastEl && toastEl.querySelector('.toast-header');

    if (!toastEl || isLegacyToast) {
      const container = toastEl ? toastEl.closest('.toast-container') : null;
      if (container) {
        container.outerHTML = getToastMarkup();
      } else {
        document.body.insertAdjacentHTML('beforeend', getToastMarkup());
      }
      toastEl = document.getElementById('app-toast');
    } else {
      const container = toastEl.closest('.toast-container');
      if (container) {
        container.classList.add('app-toast-container');
      }
      toastEl.classList.add('app-toast', 'border-0');
    }

    return toastEl;
  }

  function resetToastProgress(duration) {
    const progressEl = document.getElementById('toast-progress');
    if (!progressEl) {
      return;
    }

    progressEl.style.setProperty('--toast-duration', duration + 'ms');
    progressEl.style.animation = 'none';
    void progressEl.offsetWidth;
    progressEl.style.animation = '';
  }

  function showToast(message, type) {
    type = type || 'success';
    const toastEl = ensureToast();
    if (!toastEl) {
      return;
    }

    const config = TOAST_TYPES[type] || TOAST_TYPES.success;

    toastEl.className = 'toast app-toast border-0 ' + config.className;
    toastEl.setAttribute('data-bs-delay', String(config.delay));

    $('#toast-title').text(config.title);
    $('#toast-message').text(message);
    $('#toast-icon').attr('class', 'bi ' + config.icon);

    resetToastProgress(config.delay);

    const toast = bootstrap.Toast.getOrCreateInstance(toastEl, {
      autohide: true,
      delay: config.delay
    });
    toast.show();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function initTooltips() {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
      new bootstrap.Tooltip(el);
    });
  }

  function init() {
    ensureToast();
    showPendingSessionNotice();
    $(document).on('click', '[data-action="logout"]', function (event) {
      event.preventDefault();
      logout();
    });
    initTooltips();
  }

  $(document).ready(init);

  return {
    getUrlParam: getUrlParam,
    redirect: redirect,
    requireAuth: requireAuth,
    requireAdmin: requireAdmin,
    redirectIfAuthenticated: redirectIfAuthenticated,
    logout: logout,
    formatDate: formatDate,
    formatDateShort: formatDateShort,
    getTypeLabel: getTypeLabel,
    getStatusLabel: getStatusLabel,
    getPriorityLabel: getPriorityLabel,
    getIdTypeLabel: getIdTypeLabel,
    showAlert: showAlert,
    showToast: showToast,
    isValidEmail: isValidEmail,
    initTooltips: initTooltips
  };
})(jQuery);
