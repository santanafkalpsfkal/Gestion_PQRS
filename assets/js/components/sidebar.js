/**
 * Componente Sidebar — menú azul corporativo para todos los roles.
 */
const Sidebar = (function ($) {
  'use strict';

  const SIDEBAR_COLLAPSED_KEY = 'fpqrs_sidebar_collapsed';

  const SIDEBAR_MENU = [
    {
      label: 'OPERACIÓN',
      items: [
        { id: 'inbox', label: 'Bandeja de Casos', icon: 'bi-inbox', href: 'inbox.html', badge: 5 },
        { id: 'case-detail', label: 'Detalle de Caso', icon: 'bi-file-earmark-text', href: 'case-detail.html' },
        { id: 'register-fpqrs', label: 'Registrar FPQRS', icon: 'bi-pencil-square', href: 'fpqrs-form.html' },
        { id: 'create-case', label: 'Crear Caso (Operador)', icon: 'bi-plus-circle', href: 'create-case-operator.html' },
        { id: 'metrics', label: 'Métricas', icon: 'bi-bar-chart-line', href: 'metrics.html' },
        { id: 'analytics', label: 'Analítica', icon: 'bi-graph-up-arrow', href: 'analytics.html' },
        { id: 'export', label: 'Exportar Casos', icon: 'bi-download', href: 'export-reports.html' },
      ]
    },
    {
      label: 'ADMINISTRACIÓN',
      items: [
        { id: 'audit', label: 'Auditoría', icon: 'bi-shield-check', href: 'audit.html', adminOnly: true },
        { id: 'parametrizacion', label: 'Parametrización', icon: 'bi-sliders', href: 'services.html', adminOnly: true }
      ]
    }
  ];

  function isAdminUser(user) {
    return user && user.role === 'administrador';
  }

  function getMenuSections(user) {
    if (isCiudadanoUser(user)) {
      return [
        {
          label: 'CANAL CIUDADANO',
          items: [
            { id: 'register-fpqrs', label: 'Registrar PQRS', icon: 'bi-pencil-square', href: 'fpqrs-form.html' },
            { id: 'inbox', label: 'Consultar solicitudes', icon: 'bi-search', href: 'inbox.html' }
          ]
        }
      ];
    }
    if (isFuncionarioUser(user)) {
      return [
        {
          label: 'OPERACIÓN',
          items: SIDEBAR_MENU[0].items
        }
      ];
    }
    return SIDEBAR_MENU;
  }

  function isActive(item, activePage) {
    if (item.id === activePage) {
      return true;
    }
    if (activePage === 'create-case-operator' && item.id === 'create-case') {
      return true;
    }
    if (activePage === 'fpqrs-form' && item.id === 'register-fpqrs') {
      return true;
    }
    return false;
  }

  function renderMenuItem(item, activePage, user) {
    const activeClass = isActive(item, activePage) ? ' active' : '';
    const restrictedForUser = item.adminOnly && !isAdminUser(user);
    const disabledClass = !restrictedForUser && item.disabled ? ' disabled' : '';
    const badgeHtml = item.badge
      ? '<span class="sidebar-badge" aria-label="' + item.badge + ' notificaciones">' + item.badge + '</span>'
      : '';

    if (restrictedForUser) {
      return (
        '<li class="sidebar-item">' +
          '<button type="button" class="sidebar-link sidebar-link--restricted" data-action="restricted-access">' +
            '<i class="bi ' + item.icon + '" aria-hidden="true"></i>' +
            '<span class="sidebar-link-text">' + item.label + '</span>' +
            badgeHtml +
          '</button>' +
        '</li>'
      );
    }

    if (item.action) {
      return (
        '<li class="sidebar-item">' +
          '<button type="button" class="sidebar-link' + disabledClass + '" data-action="' + item.action + '">' +
            '<i class="bi ' + item.icon + '" aria-hidden="true"></i>' +
            '<span class="sidebar-link-text">' + item.label + '</span>' +
            badgeHtml +
          '</button>' +
        '</li>'
      );
    }

    return (
      '<li class="sidebar-item">' +
        '<a class="sidebar-link' + activeClass + disabledClass + '" href="' + item.href + '"' +
          (item.disabled ? ' tabindex="-1" aria-disabled="true"' : '') + '>' +
          '<i class="bi ' + item.icon + '" aria-hidden="true"></i>' +
          '<span class="sidebar-link-text">' + item.label + '</span>' +
          badgeHtml +
        '</a>' +
      '</li>'
    );
  }

  function renderMenuSections(activePage, user) {
    return getMenuSections(user).map(function (section) {
      const itemsHtml = section.items.map(function (item) {
        return renderMenuItem(item, activePage, user);
      }).join('');

      return (
        '<div class="sidebar-section">' +
          '<p class="sidebar-section-label">' + section.label + '</p>' +
          '<ul class="sidebar-menu">' + itemsHtml + '</ul>' +
        '</div>'
      );
    }).join('');
  }

  function buildInitials(name) {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return '??';
    }
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  function formatRole(role) {
    if (!role) {
      return '';
    }
    if (role === 'administrador') {
      return 'Administrador';
    }
    if (role === 'funcionario' || role === 'operador') {
      return 'Funcionario';
    }
    if (role === 'ciudadano') {
      return 'Ciudadano';
    }
    if (role === 'supervisor') {
      return 'Funcionario';
    }
    return role.charAt(0).toUpperCase() + role.slice(1);
  }

  function isCiudadanoUser(user) {
    return user && user.role === 'ciudadano';
  }

  function isFuncionarioUser(user) {
    return user && (user.role === 'funcionario' || user.role === 'operador' || user.role === 'supervisor');
  }

  function renderSidebarHeader() {
    return (
      '<div class="sidebar-header sidebar-header--brand" data-tour="nav">' +
        '<img src="../assets/img/Logo_SCKora_Red_Socia.png" alt="SCKora Systems" class="sidebar-logo" width="40" height="40">' +
        '<div class="sidebar-brand-copy">' +
          '<span class="sidebar-brand-text">Demo Sistema PQRS</span>' +
          '<span class="sidebar-brand-sub">Powered by SCKora Systems</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSessionBlock(user) {
    const userName = user ? user.name : 'Usuario';
    const userRole = user ? formatRole(user.role) : '';

    return (
      '<div class="sidebar-profile">' +
        '<div class="profile-avatar" aria-hidden="true">' + buildInitials(userName) + '</div>' +
        '<div class="profile-info">' +
          '<span class="profile-name">' + userName + '</span>' +
          '<span class="profile-role">' + userRole + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSidebarBottom(user) {
    const notificationsHtml =
      '<div class="sidebar-notifications-wrap">' +
        '<button type="button" class="sidebar-footer-link sidebar-footer-notifications" data-action="open-notifications">' +
          '<i class="bi bi-bell" aria-hidden="true"></i>' +
          '<span>Notificaciones</span>' +
        '</button>' +
      '</div>';

    return (
      '<div class="sidebar-bottom">' +
        notificationsHtml +
        renderSessionBlock(user) +
        '<div class="sidebar-footer-actions">' +
          '<button type="button" class="sidebar-footer-link" data-action="logout">' +
            '<i class="bi bi-box-arrow-left" aria-hidden="true"></i>' +
            '<span>Cerrar sesión</span>' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function render(activePage) {
    const user = AuthService.getCurrentUser();
    const sidebarClass = 'sidebar d-none d-lg-flex sidebar--admin';
    const sidebarInner =
      renderSidebarHeader() +
      '<div class="sidebar-body sidebar-body--session">' +
        '<nav class="sidebar-nav" aria-label="Menú principal">' + renderMenuSections(activePage, user) + '</nav>' +
      '</div>' +
      renderSidebarBottom(user);

    return (
      '<aside class="' + sidebarClass + '" aria-label="Menú lateral">' +
        sidebarInner +
        '<button type="button" class="sidebar-collapse-btn" id="sidebar-collapse-btn" ' +
          'aria-label="Colapsar menú lateral" aria-expanded="true">' +
          '<i class="bi bi-chevron-left" aria-hidden="true"></i>' +
        '</button>' +
      '</aside>' +
      '<button class="btn-mobile-menu d-lg-none" type="button" data-bs-toggle="offcanvas" ' +
        'data-bs-target="#sidebarOffcanvas" aria-controls="sidebarOffcanvas" ' +
        'aria-label="Abrir menú de navegación">' +
        '<i class="bi bi-list" aria-hidden="true"></i>' +
      '</button>' +
      '<div class="offcanvas offcanvas-start sidebar-offcanvas" tabindex="-1" id="sidebarOffcanvas" ' +
        'aria-labelledby="sidebarOffcanvasLabel">' +
        '<div class="offcanvas-header border-0">' +
          '<h2 class="offcanvas-title visually-hidden" id="sidebarOffcanvasLabel">Menú de navegación</h2>' +
          '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" ' +
            'aria-label="Cerrar menú"></button>' +
        '</div>' +
        '<div class="offcanvas-body p-0 d-flex flex-column">' + sidebarInner + '</div>' +
      '</div>'
    );
  }

  function applyCollapsedState(collapsed) {
    if (collapsed) {
      $('body').addClass('sidebar-collapsed');
    } else {
      $('body').removeClass('sidebar-collapsed');
    }

    const $btn = $('#sidebar-collapse-btn');
    if (!$btn.length) {
      return;
    }

    $btn.attr('aria-expanded', !collapsed);
    $btn.attr('aria-label', collapsed ? 'Expandir menú lateral' : 'Colapsar menú lateral');
    $btn.find('i')
      .removeClass('bi-chevron-left bi-chevron-right')
      .addClass(collapsed ? 'bi-chevron-right' : 'bi-chevron-left');
  }

  function restoreCollapsedState() {
    applyCollapsedState(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1');
  }

  function mount(selector, activePage) {
    $(selector).html(render(activePage));
    restoreCollapsedState();
    bindEvents();
  }

  function bindEvents() {
    $(document).off('click.sidebarCollapse', '#sidebar-collapse-btn');
    $(document).on('click.sidebarCollapse', '#sidebar-collapse-btn', function () {
      const collapsed = !$('body').hasClass('sidebar-collapsed');
      applyCollapsedState(collapsed);
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
    });

    $(document).on('click', '[data-action="open-notifications"]', function () {
      App.showToast('El módulo de notificaciones aún no está habilitado.', 'info');
    });

    $(document).on('click', '[data-action="restricted-access"]', function (event) {
      event.preventDefault();
      App.showToast('No tiene permisos para ingresar a esta sección.', 'warning');
    });

    $('#sidebarOffcanvas .sidebar-link:not(.disabled):not(.sidebar-link--restricted)').on('click', function () {
      const offcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('sidebarOffcanvas'));
      if (offcanvas) {
        offcanvas.hide();
      }
    });
  }

  return { mount: mount };
})(jQuery);
