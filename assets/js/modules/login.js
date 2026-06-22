/**
 * Módulo Login — Gestión PQRS corporativo.
 */
const LoginModule = (function ($) {
  'use strict';

  const DEMO_ACCOUNTS = [
    { role: 'Administrador', email: 'admin@SCKsystems.com.co', password: 'Admin@2026!' },
    { role: 'Operador', email: 'operador@SCKsystems.com.co', password: 'Oper@2026!' },
    { role: 'Supervisor', email: 'supervisor@SCKsystems.com.co', password: 'Super@2026!' }
  ];

  function renderDemoAccounts() {
    const html = DEMO_ACCOUNTS.map(function (account, index) {
      const isLast = index === DEMO_ACCOUNTS.length - 1;
      const rowClass = 'demo-account-row' + (isLast ? ' demo-account-row--last' : '');

      return (
        '<div class="' + rowClass + '" role="button" tabindex="0" ' +
          'data-email="' + account.email + '" data-password="' + account.password + '" ' +
          'aria-label="Autocompletar cuenta ' + account.role + '">' +
          '<div class="demo-account-info">' +
            '<span class="demo-role">' + account.role + '</span>' +
            '<span class="demo-credential">' + account.email + '</span>' +
            '<span class="demo-credential">' + account.password + '</span>' +
          '</div>' +
          '<button type="button" class="demo-copy-btn" ' +
            'data-email="' + account.email + '" data-password="' + account.password + '" ' +
            'aria-label="Copiar credenciales de ' + account.role + '" title="Copiar credenciales">' +
            '<i class="bi bi-clipboard" aria-hidden="true"></i>' +
          '</button>' +
        '</div>'
      );
    }).join('');

    $('#demo-accounts').html(html);
  }

  function clearFieldErrors() {
    $('#login-email, #login-password').removeClass('field-error');
  }

  function setFieldErrors() {
    $('#login-email, #login-password').addClass('field-error');
  }

  function setLoadingState($btn, isLoading) {
    if (isLoading) {
      $btn.prop('disabled', true).addClass('is-loading').html(
        '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>' +
        ' Verificando credenciales'
      );
      return;
    }

    $btn.prop('disabled', false).removeClass('is-loading').text('Ingresar al sistema');
  }

  function validateForm(email, password) {
    if (!email && !password) {
      setFieldErrors();
      return 'El correo y la contraseña son obligatorios.';
    }

    if (!email) {
      setFieldErrors();
      return 'El correo es obligatorio.';
    }

    if (!password) {
      setFieldErrors();
      return 'La contraseña es obligatoria.';
    }

    clearFieldErrors();
    return null;
  }

  function fillDemoAccount(email, password) {
    const $email = $('#login-email');
    const $password = $('#login-password');

    clearFieldErrors();
    $email.addClass('field-autofill');
    $password.addClass('field-autofill');
    $email.val(email);
    $password.val(password);
    $('#alert-container').empty();

    setTimeout(function () {
      $email.removeClass('field-autofill');
      $password.removeClass('field-autofill');
    }, 500);
  }

  function togglePassword() {
    const $input = $('#login-password');
    const $icon = $('#toggle-password i');
    const isPassword = $input.attr('type') === 'password';

    $input.attr('type', isPassword ? 'text' : 'password');
    $icon.attr('class', isPassword ? 'bi bi-eye-slash' : 'bi bi-eye');
    $('#toggle-password').attr('aria-label', isPassword ? 'Ocultar contraseña' : 'Mostrar contraseña');
  }

  function copyCredentials(email, password) {
    const text = 'Correo: ' + email + '\nContraseña: ' + password;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        App.showToast('Credenciales copiadas correctamente', 'success');
      });
    }

    const $temp = $('<textarea>').val(text).appendTo('body').select();
    document.execCommand('copy');
    $temp.remove();
    App.showToast('Credenciales copiadas correctamente', 'success');
    return Promise.resolve();
  }

  function handleLogin(event) {
    event.preventDefault();

    const email = $('#login-email').val().trim();
    const password = $('#login-password').val();
    const remember = $('#remember-session').is(':checked');
    const $alert = $('#alert-container');
    const $btn = $('#btn-login');
    const validationError = validateForm(email, password);

    if (validationError) {
      App.showAlert($alert, validationError, 'danger');
      return;
    }

    $alert.empty();
    setLoadingState($btn, true);

    setTimeout(function () {
      AuthService.login(email, password)
        .then(function (user) {
          if (!user) {
            App.showAlert($alert, 'Credenciales incorrectas. Verifique su correo y contraseña.', 'danger');
            return;
          }
          AuthService.setCurrentUser(user, remember);
          sessionStorage.setItem('fpqrs_session_notice', JSON.stringify({
            type: 'login',
            name: user.name
          }));
          window.location.href = AuthService.getHomePage();
        })
        .catch(function () {
          App.showAlert($alert, 'No se pudo validar el inicio de sesión. Intente nuevamente.', 'danger');
        })
        .finally(function () {
          setLoadingState($btn, false);
        });
    }, 3000);
  }

  function init() {
    App.redirectIfAuthenticated();
    renderDemoAccounts();

    const remembered = AuthService.getRememberedEmail();
    if (remembered) {
      $('#login-email').val(remembered);
      $('#remember-session').prop('checked', true);
    }

    $('#form-login').on('submit', handleLogin);
    $('#toggle-password').on('click', togglePassword);

    $('#login-email, #login-password').on('input focus', function () {
      clearFieldErrors();
      $('#alert-container').empty();
    });

    $('#forgot-password').on('click', function (event) {
      event.preventDefault();
      App.showToast('Funcionalidad disponible en futuras versiones', 'info');
    });

    $(document).on('click', '.demo-account-row', function (event) {
      if ($(event.target).closest('.demo-copy-btn').length) {
        return;
      }
      fillDemoAccount(
        $(this).attr('data-email'),
        $(this).attr('data-password')
      );
    });

    $(document).on('keydown', '.demo-account-row', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        fillDemoAccount(
          $(this).attr('data-email'),
          $(this).attr('data-password')
        );
      }
    });

    $(document).on('click', '.demo-copy-btn', function (event) {
      event.preventDefault();
      event.stopPropagation();
      copyCredentials(
        $(this).attr('data-email'),
        $(this).attr('data-password')
      );
    });
  }

  $(document).ready(init);
  return { init: init };
})(jQuery);
