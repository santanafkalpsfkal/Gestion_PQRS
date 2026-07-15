/**
 * Motor de respuestas contextuales de Virtualito.
 */
const VirtualitoChatEngine = (function () {
  'use strict';

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function scoreEntry(query, entry) {
    const q = normalize(query);
    let score = 0;
    (entry.keywords || []).forEach(function (keyword) {
      const k = normalize(keyword);
      if (q.indexOf(k) !== -1) {
        score += k.length > 4 ? 3 : 2;
      } else if (k.split(' ').every(function (part) { return q.indexOf(part) !== -1; })) {
        score += 1;
      }
    });
    return score;
  }

  function bestMatch(query, entries) {
    let best = null;
    let bestScore = 0;
    (entries || []).forEach(function (entry) {
      const score = scoreEntry(query, entry);
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    });
    return bestScore >= 2 ? best : null;
  }

  function answer(question, pageKey) {
    const pageEntries = (VIRTUALITO_CHAT_KNOWLEDGE.pages && VIRTUALITO_CHAT_KNOWLEDGE.pages[pageKey]) || [];
    const pageHit = bestMatch(question, pageEntries);
    if (pageHit) return pageHit.answer;

    const globalHit = bestMatch(question, VIRTUALITO_CHAT_KNOWLEDGE.global || []);
    if (globalHit) return globalHit.answer;

    const q = normalize(question);
    if (q.indexOf('esta pagina') !== -1 || q.indexOf('esta seccion') !== -1 || q.indexOf('aqui') !== -1) {
      if (pageEntries[0]) return pageEntries[0].answer;
    }

    return VIRTUALITO_BRAND.offTopicReply;
  }

  function createMessage(role, text, extra) {
    return Object.assign({
      id: role + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      role: role,
      text: text,
      createdAt: new Date().toISOString()
    }, extra || {});
  }

  return {
    answer: answer,
    createMessage: createMessage
  };
})();
