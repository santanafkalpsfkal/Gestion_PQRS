/**
 * Estado persistente de Virtualito (equivalente al store Zustand del Demo Tattoo).
 */
const VirtualitoStore = (function () {
  'use strict';

  const STORAGE_KEY = 'sckora-virtualito-pqrs-v2';
  const SESSION_TOUR_KEY = 'sckora-virtualito-tour-resume';

  let state = {
    phase: 'greeting',
    tourCompleted: false,
    stepIndex: -1,
    chatOpen: false,
    messages: [],
    isTyping: false,
    currentPageKey: 'inbox',
    speechVisible: true,
    speechTitle: '',
    speechMessage: '',
    speechCta: 'start',
    lastGuidedPageKey: null,
    _dismissTimer: null
  };

  const listeners = [];

  function emit() {
    listeners.forEach(function (fn) {
      try { fn(getState()); } catch (e) { /* noop */ }
    });
  }

  function getState() {
    return Object.assign({}, state, { messages: state.messages.slice() });
  }

  function setState(patch) {
    state = Object.assign({}, state, patch);
    emit();
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tourCompleted: state.tourCompleted,
        messages: state.messages.slice(-40),
        lastGuidedPageKey: state.lastGuidedPageKey
      }));
    } catch (e) { /* noop */ }
  }

  function saveTourResume(payload) {
    try {
      sessionStorage.setItem(SESSION_TOUR_KEY, JSON.stringify(payload));
    } catch (e) { /* noop */ }
  }

  function consumeTourResume() {
    try {
      const raw = sessionStorage.getItem(SESSION_TOUR_KEY);
      if (!raw) return null;
      sessionStorage.removeItem(SESSION_TOUR_KEY);
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function rehydrate() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      state.tourCompleted = !!data.tourCompleted;
      state.messages = Array.isArray(data.messages) ? data.messages : [];
      state.lastGuidedPageKey = data.lastGuidedPageKey || null;
      if (state.tourCompleted) {
        state.phase = 'idle';
        state.speechVisible = false;
      }
    } catch (e) { /* noop */ }
  }

  function bootGreeting() {
    if (state.tourCompleted) {
      setState({ phase: 'idle', speechVisible: false });
      return;
    }

    const onLogin = virtualitoResolvePageKey(window.location.pathname) === 'login';
    const authenticated = typeof AuthService !== 'undefined' && AuthService.isAuthenticated();

    if (onLogin && !authenticated) {
      setState({
        phase: 'greeting',
        speechVisible: true,
        speechTitle: 'Hola',
        speechMessage:
          'Soy Virtualito, especialista en Atención al Ciudadano.\nElige un rol demo e inicia sesión para recorrer el sistema.',
        speechCta: 'dismiss',
        stepIndex: -1
      });
      return;
    }

    const g = VIRTUALITO_BRAND.greeting;
    setState({
      phase: 'greeting',
      speechVisible: true,
      speechTitle: g.title,
      speechMessage: g.message,
      speechCta: 'start',
      stepIndex: -1
    });
  }

  function beginTour() {
    if (state.tourCompleted) return;
    setState({ phase: 'touring', chatOpen: false, stepIndex: 0 });
    syncSpeechToStep(0);
  }

  function syncSpeechToStep(index) {
    const step = VIRTUALITO_TOUR_STEPS[index];
    if (!step) return;
    const isLast = index >= VIRTUALITO_TOUR_STEPS.length - 1;
    setState({
      stepIndex: index,
      speechVisible: true,
      speechTitle: step.title,
      speechMessage: step.message,
      speechCta: isLast ? 'finish' : 'next'
    });
  }

  function completeTour() {
    setState({
      phase: 'idle',
      tourCompleted: true,
      stepIndex: VIRTUALITO_TOUR_STEPS.length - 1,
      speechVisible: true,
      speechTitle: '¡Listo!',
      speechMessage: 'Ya conoces los módulos clave. Explora libremente o pulsa en mí si tienes dudas.',
      speechCta: 'dismiss',
      messages: [VirtualitoChatEngine.createMessage('assistant', VIRTUALITO_BRAND.chatWelcome)]
    });
    persist();
    window.clearTimeout(state._dismissTimer);
    const timer = window.setTimeout(function () {
      if (state.phase === 'idle' && !state.chatOpen) {
        setState({ speechVisible: false });
      }
    }, 7000);
    setState({ _dismissTimer: timer });
  }

  function showPageGuide(pageKey, force) {
    if (!state.tourCompleted || state.phase === 'touring') return;
    const guide = VIRTUALITO_PAGE_GUIDES[pageKey];
    if (!guide) return;
    if (!force && state.lastGuidedPageKey === pageKey) return;

    setState({
      lastGuidedPageKey: pageKey,
      speechVisible: !state.chatOpen,
      speechTitle: guide.title,
      speechMessage: guide.message,
      speechCta: 'dismiss'
    });
    persist();

    window.clearTimeout(state._dismissTimer);
    const timer = window.setTimeout(function () {
      if (!state.chatOpen) setState({ speechVisible: false });
    }, 8000);
    setState({ _dismissTimer: timer });
  }

  function speak(title, message, cta) {
    setState({
      speechVisible: !state.chatOpen,
      speechTitle: title || 'Virtualito',
      speechMessage: message || '',
      speechCta: cta || 'dismiss'
    });
    window.clearTimeout(state._dismissTimer);
    const timer = window.setTimeout(function () {
      if (!state.chatOpen) setState({ speechVisible: false });
    }, 7000);
    setState({ _dismissTimer: timer });
  }

  function dismissSpeech() {
    setState({ speechVisible: false });
  }

  function openChat() {
    if (state.phase === 'touring') return;
    if (!state.tourCompleted && state.phase === 'greeting') return;

    const nextMessages = state.messages.slice();
    if (state.speechVisible && state.speechMessage) {
      nextMessages.push(
        VirtualitoChatEngine.createMessage('assistant', state.speechTitle + ': ' + state.speechMessage)
      );
    }
    setState({
      chatOpen: true,
      speechVisible: false,
      messages: nextMessages.length
        ? nextMessages
        : [VirtualitoChatEngine.createMessage('assistant', VIRTUALITO_BRAND.chatWelcome)]
    });
    persist();
  }

  function closeChat() {
    setState({ chatOpen: false });
  }

  function toggleChat() {
    if (state.phase === 'touring') return;
    if (!state.tourCompleted && state.phase === 'greeting') return;
    if (state.chatOpen) closeChat();
    else openChat();
  }

  function sendUserMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return Promise.resolve();

    setState({
      messages: state.messages.concat([VirtualitoChatEngine.createMessage('user', text)]),
      isTyping: true
    });

    return new Promise(function (resolve) {
      window.setTimeout(function () {
        const reply = VirtualitoChatEngine.answer(text, state.currentPageKey);
        setState({
          isTyping: false,
          messages: state.messages.concat([
            VirtualitoChatEngine.createMessage('assistant', reply, { pageKey: state.currentPageKey })
          ])
        });
        persist();
        resolve();
      }, 350 + Math.random() * 400);
    });
  }

  function setCurrentPageKey(pageKey) {
    setState({ currentPageKey: pageKey });
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      const idx = listeners.indexOf(fn);
      if (idx >= 0) listeners.splice(idx, 1);
    };
  }

  rehydrate();

  return {
    getState: getState,
    subscribe: subscribe,
    bootGreeting: bootGreeting,
    beginTour: beginTour,
    syncSpeechToStep: syncSpeechToStep,
    completeTour: completeTour,
    showPageGuide: showPageGuide,
    speak: speak,
    dismissSpeech: dismissSpeech,
    openChat: openChat,
    closeChat: closeChat,
    toggleChat: toggleChat,
    sendUserMessage: sendUserMessage,
    setCurrentPageKey: setCurrentPageKey,
    setState: setState,
    persist: persist,
    saveTourResume: saveTourResume,
    consumeTourResume: consumeTourResume
  };
})();
