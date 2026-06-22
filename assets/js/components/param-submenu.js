/**
 * Submenú de Parametrización — columna central de catálogos.
 */
const ParamSubmenu = (function ($) {
  'use strict';

  const SECTIONS = [
    {
      label: 'CATÁLOGO DE SERVICIOS',
      items: [
        { id: 'services', label: 'Servicios', icon: 'bi-grid-3x3-gap', href: 'services.html' },
        { id: 'categories', label: 'Categorías', icon: 'bi-folder', href: 'categories.html' },
        { id: 'subcategories', label: 'Subcategorías', icon: 'bi-folder2-open', href: 'subcategories.html' }
      ]
    },
    {
      label: 'CONFIGURACIÓN DE CASOS',
      items: [
        { id: 'case-types', label: 'Tipos de Caso', icon: 'bi-tags', href: 'case-types.html' },
        { id: 'id-types', label: 'Tipos de Identificación', icon: 'bi-person-vcard', href: 'id-types.html' },
        { id: 'case-states', label: 'Estados del Caso', icon: 'bi-circle-half', href: 'case-states.html' },
      ]
    },
    {
      label: 'PRIORIDADES Y SLA',
      items: [
        { id: 'priorities', label: 'Prioridades', icon: 'bi-flag', href: 'priorities.html' },
        { id: 'priorities-category', label: 'Prioridades por Categoría', icon: 'bi-flag-fill', href: 'priorities-category.html' },
      ]
    },
    {
      label: 'CAUSAS Y SOLUCIONES',
      items: [
        { id: 'cause-types', label: 'Tipos de Causa', icon: 'bi-diagram-3', href: 'cause-types.html' },
        { id: 'solution-types', label: 'Tipos de Solución', icon: 'bi-check2-square', href: 'solution-types.html' },
      ]
    },
    {
      label: 'PERSONAS',
      items: [
        { id: 'assignees', label: 'Responsables', icon: 'bi-people', href: 'assignees.html' },
        { id: 'system-users', label: 'Usuarios del Sistema', icon: 'bi-person-gear', href: 'system-users.html' }
      ]
    }
  ];

  function renderItem(item, activeId) {
    const isActive = item.id === activeId;
    const disabledClass = item.disabled ? ' disabled' : '';
    const activeClass = isActive ? ' active' : '';

    return (
      '<li class="param-item">' +
        '<a class="param-link' + activeClass + disabledClass + '" href="' + item.href + '"' +
          (item.disabled ? ' tabindex="-1" aria-disabled="true"' : '') + '>' +
          '<i class="bi ' + item.icon + '" aria-hidden="true"></i>' +
          '<span>' + item.label + '</span>' +
        '</a>' +
      '</li>'
    );
  }

  function render(activeId) {
    const sectionsHtml = SECTIONS.map(function (section) {
      const itemsHtml = section.items.map(function (item) {
        return renderItem(item, activeId);
      }).join('');

      return (
        '<div class="param-section">' +
          '<p class="param-section-label">' + section.label + '</p>' +
          '<ul class="param-menu">' + itemsHtml + '</ul>' +
        '</div>'
      );
    }).join('');

    return (
      '<aside class="param-submenu d-none d-lg-flex" aria-label="Parametrización">' +
        '<div class="param-submenu-header">' +
          '<h2 class="param-submenu-title">Parametrización</h2>' +
          '<p class="param-submenu-subtitle">Administración de catálogos</p>' +
        '</div>' +
        '<nav class="param-submenu-nav">' + sectionsHtml + '</nav>' +
      '</aside>'
    );
  }

  function mount(selector, activeId) {
    if (!AuthService.isAdmin()) {
      $(selector).empty();
      return;
    }
    $(selector).html(render(activeId));
  }

  return { mount: mount };
})(jQuery);
