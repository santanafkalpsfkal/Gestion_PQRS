/**
 * Product Tour con Driver.js — misma lógica del Demo Tattoo, adaptada a multi-página.
 */
const VirtualitoTour = (function () {
  'use strict';

  let driverRef = null;
  let runId = 0;
  let busy = false;
  let onNavigate = null;

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function isElementVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 8 && rect.height > 8;
  }

  function setTouringClass(active) {
    document.documentElement.classList.toggle('virtualito-touring', active);
  }

  function getDriverFactory() {
    if (window.driver && typeof window.driver.js === 'object' && window.driver.js.driver) {
      return window.driver.js.driver;
    }
    if (typeof window.driver === 'function') return window.driver;
    if (window.driver && typeof window.driver.driver === 'function') return window.driver.driver;
    return null;
  }

  function destroyDriver() {
    if (driverRef) {
      try { driverRef.destroy(); } catch (e) { /* noop */ }
      driverRef = null;
    }
  }

  function ensureDriver() {
    if (driverRef) return driverRef;
    const factory = getDriverFactory();
    if (!factory) {
      console.warn('[Virtualito] Driver.js no disponible');
      return null;
    }
    driverRef = factory({
      animate: true,
      allowClose: false,
      overlayOpacity: 0.4,
      stagePadding: 12,
      stageRadius: 14,
      smoothScroll: true,
      disableActiveInteraction: true,
      popoverClass: 'virtualito-driver-popover'
    });
    return driverRef;
  }

  function waitForVisibleElement(selector, timeout) {
    timeout = timeout || 6000;
    const start = Date.now();
    return new Promise(function (resolve) {
      (function poll() {
        const nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
        const visible = nodes.find(isElementVisible);
        if (visible) {
          resolve(visible);
          return;
        }
        if (Date.now() - start >= timeout) {
          resolve(null);
          return;
        }
        setTimeout(poll, 50);
      })();
    });
  }

  function currentFile() {
    return (window.location.pathname.split('/').pop() || '').toLowerCase();
  }

  async function applyHighlight(index, currentRun) {
    const step = VIRTUALITO_TOUR_STEPS[index];
    if (!step || currentRun !== runId) return;

    VirtualitoStore.syncSpeechToStep(index);
    const el = await waitForVisibleElement(step.element);
    if (currentRun !== runId) return;

    if (!el) {
      console.warn('[Virtualito Tour] Elemento no encontrado:', step.element);
      busy = false;
      return;
    }

    el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    await wait(320);
    if (currentRun !== runId) return;

    const instance = ensureDriver();
    if (!instance) {
      busy = false;
      return;
    }

    try {
      instance.highlight({
        element: el,
        popover: {
          title: step.title,
          description: step.message,
          side: 'bottom',
          align: 'start'
        }
      });
    } catch (error) {
      console.warn('[Virtualito Tour] highlight falló', error);
    }
    busy = false;
  }

  async function goToStep(index) {
    const step = VIRTUALITO_TOUR_STEPS[index];
    if (!step) return;

    const currentRun = ++runId;
    busy = true;
    VirtualitoStore.syncSpeechToStep(index);

    const target = String(step.route || '').split('?')[0].toLowerCase();
    const here = currentFile();

    if (here !== target) {
      VirtualitoStore.saveTourResume({
        active: true,
        stepIndex: index,
        runToken: currentRun
      });
      VirtualitoStore.setState({ phase: 'touring', stepIndex: index });
      VirtualitoStore.persist();
      if (typeof onNavigate === 'function') {
        onNavigate(step.route, VIRTUALITO_SKELETON_MESSAGES[virtualitoResolvePageKey(step.route)] || VIRTUALITO_SKELETON_MESSAGES.default);
      } else {
        window.location.href = step.route;
      }
      return;
    }

    await applyHighlight(index, currentRun);
  }

  async function startTour() {
    if (typeof AuthService !== 'undefined' && !AuthService.isAuthenticated()) {
      VirtualitoStore.speak(
        'Inicia sesión',
        'Usa una cuenta demo (Ciudadano, Funcionario o Administrador) para comenzar el recorrido.',
        'dismiss'
      );
      return;
    }
    if (typeof AuthService !== 'undefined' && typeof AuthService.isAdmin === 'function' && !AuthService.isAdmin()) {
      VirtualitoStore.speak(
        'Recorrido completo',
        'Para recorrer todas las páginas del sistema inicia sesión con el rol Administrador.',
        'dismiss'
      );
      return;
    }
    runId += 1;
    destroyDriver();
    VirtualitoStore.beginTour();
    setTouringClass(true);
    ensureDriver();
    await goToStep(0);
  }

  async function nextTourStep() {
    if (busy) return;
    const { stepIndex } = VirtualitoStore.getState();
    const next = stepIndex + 1;
    if (next >= VIRTUALITO_TOUR_STEPS.length) {
      finishTour();
      return;
    }
    await goToStep(next);
  }

  function finishTour() {
    runId += 1;
    busy = false;
    destroyDriver();
    setTouringClass(false);
    try { sessionStorage.removeItem('sckora-virtualito-tour-resume'); } catch (e) { /* noop */ }
    VirtualitoStore.completeTour();
  }

  async function resumeIfNeeded() {
    const pending = VirtualitoStore.consumeTourResume();
    const st = VirtualitoStore.getState();

    if (pending && pending.active && typeof pending.stepIndex === 'number') {
      VirtualitoStore.setState({ phase: 'touring', stepIndex: pending.stepIndex, chatOpen: false });
      setTouringClass(true);
      ensureDriver();
      await wait(280);
      await applyHighlight(pending.stepIndex, ++runId);
      return true;
    }

    if (st.phase === 'touring' && st.stepIndex >= 0 && !st.tourCompleted) {
      setTouringClass(true);
      ensureDriver();
      await wait(280);
      await applyHighlight(st.stepIndex, ++runId);
      return true;
    }

    return false;
  }

  function init(options) {
    onNavigate = options && options.onNavigate;
  }

  return {
    init: init,
    startTour: startTour,
    nextTourStep: nextTourStep,
    finishTour: finishTour,
    resumeIfNeeded: resumeIfNeeded,
    destroyDriver: destroyDriver,
    setTouringClass: setTouringClass
  };
})();
