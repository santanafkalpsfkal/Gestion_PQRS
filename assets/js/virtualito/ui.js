/**
 * UI de Virtualito: burbuja, speech, chat, watermark, skeleton.
 * Misma estructura visual del Demo Tattoo.
 */
const VirtualitoUI = (function () {
  'use strict';

  let rootEl = null;
  let handlers = {};

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderSpeech(state) {
    if (!state.speechVisible || state.chatOpen) return '';

    const lines = String(state.speechMessage || '').split('\n').filter(Boolean);
    const texts = lines.map(function (line) {
      return '<p class="virtualito-speech__text">' + escapeHtml(line) + '</p>';
    }).join('');

    let stepLabel = '';
    if (state.phase === 'touring' && state.stepIndex >= 0) {
      stepLabel = '<span class="virtualito-speech__step">' +
        (state.stepIndex + 1) + '/' + VIRTUALITO_TOUR_STEPS.length +
        '</span>';
    }

    let ctaHtml = '';
    if (state.speechCta === 'start') {
      ctaHtml = '<button type="button" class="virtualito-btn virtualito-btn--primary virtualito-btn--sm" data-vt-action="start">Comenzar recorrido</button>';
    } else if (state.speechCta === 'next') {
      ctaHtml = '<button type="button" class="virtualito-btn virtualito-btn--primary virtualito-btn--sm" data-vt-action="next">Siguiente</button>';
    } else if (state.speechCta === 'finish') {
      ctaHtml = '<button type="button" class="virtualito-btn virtualito-btn--primary virtualito-btn--sm" data-vt-action="finish">Finalizar</button>';
    } else {
      ctaHtml = '<button type="button" class="virtualito-btn virtualito-btn--ghost virtualito-btn--sm" data-vt-action="dismiss">Entendido</button>';
    }

    return (
      '<div class="virtualito-speech" role="status" aria-live="polite">' +
        '<div class="virtualito-speech__tail" aria-hidden="true"></div>' +
        stepLabel +
        '<p class="virtualito-speech__title">' + escapeHtml(state.speechTitle) + '</p>' +
        texts +
        '<div class="virtualito-speech__actions">' + ctaHtml + '</div>' +
      '</div>'
    );
  }

  function renderMessages(state) {
    const msgs = (state.messages || []).map(function (message) {
      const isUser = message.role === 'user';
      const avatar = isUser
        ? ''
        : '<img class="virtualito-message__avatar" src="' + VIRTUALITO_BRAND.avatar + '" alt="">';
      return (
        '<div class="virtualito-message virtualito-message--' + (isUser ? 'user' : 'assistant') + '">' +
          avatar +
          '<div class="virtualito-message__bubble">' + escapeHtml(message.text) + '</div>' +
        '</div>'
      );
    }).join('');

    const typing = state.isTyping
      ? '<div class="virtualito-message virtualito-message--assistant">' +
          '<div class="virtualito-message__bubble virtualito-message__typing" aria-label="Virtualito está escribiendo">' +
            '<span></span><span></span><span></span>' +
          '</div>' +
        '</div>'
      : '';

    return msgs + typing;
  }

  function renderChat(state) {
    if (!state.chatOpen) return '';
    const meta = VIRTUALITO_PAGE_META[state.currentPageKey];
    const pageLabel = meta ? meta.label : 'Demo';

    return (
      '<section id="virtualito-chat-panel" class="virtualito-chat" role="dialog" aria-modal="true" aria-label="Chat con Virtualito">' +
        '<header class="virtualito-chat__header">' +
          '<div class="virtualito-chat__identity">' +
            '<img src="' + VIRTUALITO_BRAND.avatar + '" alt="" class="virtualito-chat__avatar">' +
            '<div>' +
              '<div class="virtualito-chat__title-row">' +
                '<h2 class="virtualito-chat__title">' + escapeHtml(VIRTUALITO_BRAND.name) + '</h2>' +
                '<img src="' + VIRTUALITO_BRAND.logo + '" alt="SCKora Systems" class="virtualito-chat__logo">' +
              '</div>' +
              '<p class="virtualito-chat__subtitle">' +
                escapeHtml(VIRTUALITO_BRAND.role) +
                '<span class="virtualito-chat__context"> · Estás en ' + escapeHtml(pageLabel) + '</span>' +
              '</p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="virtualito-chat__close" data-vt-action="close-chat" aria-label="Cerrar chat">×</button>' +
        '</header>' +
        '<div class="virtualito-chat__messages" id="virtualito-chat-messages">' + renderMessages(state) + '</div>' +
        '<form class="virtualito-chat__composer" id="virtualito-chat-form">' +
          '<label class="sr-only" for="virtualito-chat-input">Escribe tu pregunta</label>' +
          '<input id="virtualito-chat-input" type="text" placeholder="Pregunta sobre este demo…" autocomplete="off"' +
            (state.isTyping ? ' disabled' : '') + '>' +
          '<button type="submit" class="virtualito-btn virtualito-btn--primary virtualito-chat__send">Enviar</button>' +
        '</form>' +
      '</section>'
    );
  }

  function render(state) {
    if (!rootEl) return;

    const canOpenChat = state.tourCompleted || state.phase === 'idle';
    const bubbleClass = 'virtualito-bubble' +
      (state.chatOpen ? ' is-open' : '') +
      (state.phase === 'greeting' ? ' is-greeting' : '');

    rootEl.innerHTML =
      '<div class="sckora-watermark" aria-hidden="true">' + escapeHtml(VIRTUALITO_BRAND.watermark) + '</div>' +
      '<div class="virtualito-copilot" aria-live="polite">' +
        renderSpeech(state) +
        '<button type="button" class="' + bubbleClass + '" data-vt-action="toggle-chat" ' +
          'aria-label="' + (canOpenChat ? (state.chatOpen ? 'Cerrar chat de Virtualito' : 'Abrir chat de Virtualito') : 'Virtualito') + '" ' +
          'aria-expanded="' + String(!!state.chatOpen) + '"' +
          (canOpenChat ? ' aria-controls="virtualito-chat-panel"' : '') + '>' +
          '<span class="virtualito-bubble__glow" aria-hidden="true"></span>' +
          '<span class="virtualito-bubble__ring" aria-hidden="true"></span>' +
          '<img class="virtualito-bubble__avatar" src="' + VIRTUALITO_BRAND.avatar + '" alt="">' +
          (state.chatOpen ? '' : '<span class="virtualito-bubble__pulse" aria-hidden="true"></span>') +
          '<img class="virtualito-bubble__badge" src="' + VIRTUALITO_BRAND.logo + '" alt="">' +
        '</button>' +
      '</div>' +
      renderChat(state);

    const list = document.getElementById('virtualito-chat-messages');
    if (list) list.scrollTop = list.scrollHeight;
  }

  function bindEvents() {
    if (!rootEl || rootEl._vtBound) return;
    rootEl._vtBound = true;

    rootEl.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-vt-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-vt-action');
      if (action === 'start' && handlers.onStartTour) handlers.onStartTour();
      if (action === 'next' && handlers.onNextStep) handlers.onNextStep();
      if (action === 'finish' && handlers.onFinishTour) handlers.onFinishTour();
      if (action === 'dismiss') VirtualitoStore.dismissSpeech();
      if (action === 'close-chat') VirtualitoStore.closeChat();
      if (action === 'toggle-chat') VirtualitoStore.toggleChat();
    });

    rootEl.addEventListener('submit', function (event) {
      if (event.target && event.target.id === 'virtualito-chat-form') {
        event.preventDefault();
        const input = document.getElementById('virtualito-chat-input');
        if (!input) return;
        const value = input.value;
        input.value = '';
        VirtualitoStore.sendUserMessage(value);
      }
    });
  }

  function mount(options) {
    handlers = options || {};
    rootEl = document.createElement('div');
    rootEl.className = 'virtualito-root';
    rootEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(rootEl);
    bindEvents();
    render(VirtualitoStore.getState());
    VirtualitoStore.subscribe(render);
  }

  function showSkeleton(message) {
    hideSkeleton();
    const overlay = document.createElement('div');
    overlay.className = 'virtualito-skeleton-overlay';
    overlay.id = 'virtualito-skeleton-overlay';
    overlay.innerHTML =
      '<div class="virtualito-skeleton-card">' +
        '<p class="virtualito-skeleton-msg">' + escapeHtml(message || 'Cargando módulo...') + '</p>' +
        '<div class="virtualito-skeleton-row"></div>' +
        '<div class="virtualito-skeleton-row"></div>' +
        '<div class="virtualito-skeleton-row"></div>' +
      '</div>';
    document.body.appendChild(overlay);
  }

  function hideSkeleton() {
    const el = document.getElementById('virtualito-skeleton-overlay');
    if (el) el.remove();
  }

  return {
    mount: mount,
    render: render,
    showSkeleton: showSkeleton,
    hideSkeleton: hideSkeleton
  };
})();
