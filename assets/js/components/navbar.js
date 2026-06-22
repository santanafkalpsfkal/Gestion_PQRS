/**
 * Barra móvil — delegada al botón flotante del sidebar.
 */
const Navbar = (function ($) {
  'use strict';

  function mount(selector) {
    $(selector).empty();
  }

  return { mount: mount };
})(jQuery);
