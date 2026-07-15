/**
 * Bootstrap Virtualito para Demo Sistema PQRS (vanilla JS).
 * Misma experiencia del Demo Tattoo: burbuja fija, product tour, chat premium.
 */
const Virtualito = (function () {
  'use strict';

  const SKELETON_FLAG = 'sckora-virtualito-skeleton';

  function navigateWithSkeleton(href, message) {
    try {
      sessionStorage.setItem(SKELETON_FLAG, JSON.stringify({
        message: message || 'Cargando módulo...',
        at: Date.now()
      }));
    } catch (e) { /* noop */ }
    VirtualitoUI.showSkeleton(message || 'Cargando módulo...');
    window.setTimeout(function () {
      window.location.href = href;
    }, 450);
  }

  function consumeSkeletonOnLoad() {
    try {
      const raw = sessionStorage.getItem(SKELETON_FLAG);
      if (!raw) return;
      sessionStorage.removeItem(SKELETON_FLAG);
      const data = JSON.parse(raw);
      VirtualitoUI.showSkeleton(data.message || 'Cargando módulo...');
      window.setTimeout(function () {
        VirtualitoUI.hideSkeleton();
      }, 700);
    } catch (e) {
      VirtualitoUI.hideSkeleton();
    }
  }

  function interceptInternalLinks() {
    document.addEventListener('click', function (event) {
      const anchor = event.target.closest('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
      if (anchor.target === '_blank' || event.metaKey || event.ctrlKey || event.shiftKey) return;

      const isInternal = href.indexOf('.html') !== -1 || href.indexOf('/') === 0 || href.indexOf('../') === 0;
      if (!isInternal) return;

      const file = href.split('/').pop();
      const pageKey = virtualitoResolvePageKey(file);
      const message = VIRTUALITO_SKELETON_MESSAGES[pageKey] || VIRTUALITO_SKELETON_MESSAGES.default;

      event.preventDefault();
      navigateWithSkeleton(href, message);
    }, true);
  }

  function interceptSimulatedActions() {
    document.addEventListener('click', function (event) {
      const el = event.target.closest(
        '[data-action="save"], [data-action="delete"], [data-action="edit"], ' +
        '[data-action="export"], [data-action="send"], [data-action="respond"], ' +
        '[data-action="archive"], #btn-export-top, #btn-export, .btn-export, ' +
        'button[type="submit"].btn-corporate, .btn-save-case, .btn-delete'
      );
      if (!el) return;

      const label = (el.textContent || '').toLowerCase();
      const isSimLike =
        el.matches('#btn-export-top, #btn-export, .btn-export') ||
        /guardar|eliminar|exportar|enviar|responder|archivar|guardar cambios|crear/.test(label) ||
        el.getAttribute('data-action');

      if (!isSimLike) return;

      // No bloquear login submit ni formularios críticos de navegación demo.
      if (el.closest('#form-login')) return;

      window.setTimeout(function () {
        const usePersist = /guardar|crear|enviar|responder|archivar/.test(label);
        VirtualitoStore.speak(
          'Acción simulada',
          usePersist ? VIRTUALITO_BRAND.simulatedPersist : VIRTUALITO_BRAND.simulatedAction,
          'dismiss'
        );
      }, 200);
    }, true);
  }

  function bindEscape() {
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      const st = VirtualitoStore.getState();
      if (st.chatOpen) VirtualitoStore.closeChat();
      else if (st.speechVisible && st.phase === 'idle') VirtualitoStore.dismissSpeech();
    });
  }

  function init() {
    const pageKey = virtualitoResolvePageKey(window.location.pathname);
    VirtualitoStore.setCurrentPageKey(pageKey);

    VirtualitoTour.init({
      onNavigate: navigateWithSkeleton
    });

    VirtualitoUI.mount({
      onStartTour: function () { VirtualitoTour.startTour(); },
      onNextStep: function () { VirtualitoTour.nextTourStep(); },
      onFinishTour: function () { VirtualitoTour.finishTour(); }
    });

    consumeSkeletonOnLoad();
    interceptInternalLinks();
    interceptSimulatedActions();
    bindEscape();

    VirtualitoTour.resumeIfNeeded().then(function (resumed) {
      if (resumed) return;
      VirtualitoStore.bootGreeting();
      const st = VirtualitoStore.getState();
      if (st.tourCompleted && pageKey !== 'login') {
        VirtualitoStore.showPageGuide(pageKey);
      }
    });
  }

  return {
    init: init,
    navigateWithSkeleton: navigateWithSkeleton,
    store: VirtualitoStore,
    speak: function (title, message) {
      VirtualitoStore.speak(title, message, 'dismiss');
    }
  };
})();

document.addEventListener('DOMContentLoaded', function () {
  Virtualito.init();
});
