'use strict';

window.DuoSession = (() => {
  function selectionKey(mediaKey, units) {
    // Store a fingerprint of the ordered intervals and target sentences, without writing the
    // transcript to browser storage. Renaming a saved clip leaves its progress intact.
    const signature = JSON.stringify(units.map(unit => [
      unit.a ?? unit.start, unit.b ?? unit.end, unit.text ?? ''
    ]));
    let first = 0x811c9dc5;
    let second = 5381;
    for (let i = 0; i < signature.length; i++) {
      const value = signature.charCodeAt(i);
      first = Math.imul(first ^ value, 16777619);
      second = Math.imul(second, 33) ^ value;
    }
    return 'duo-replay.study.v1.' + JSON.stringify([mediaKey, signature.length, first >>> 0, second >>> 0]);
  }

  function validDictation(attempt) {
    return attempt && Number.isSafeInteger(attempt.correct) && Number.isSafeInteger(attempt.total) &&
      Number.isSafeInteger(attempt.extra) && attempt.total > 0 && attempt.correct >= 0 &&
      attempt.correct <= attempt.total && attempt.extra >= 0;
  }

  function score(correct, expected, extra) {
    return expected ? Math.round(100 * correct / (expected + extra)) / 10 : null;
  }

  function create(mediaKey, units) {
    if (typeof mediaKey !== 'string' || !mediaKey || !Array.isArray(units)) {
      throw new TypeError('Informe o vídeo e as unidades de estudo.');
    }
    const count = units.length;
    const key = selectionKey(mediaKey, units);
    let state = { index: 0, attempts: {} };
    let storageAvailable = true;

    function restore() {
      if (!storageAvailable) return;
      try {
        const stored = JSON.parse(localStorage.getItem(key));
        if (stored && Number.isInteger(stored.index) && stored.index >= 0 && stored.index < count &&
            stored.attempts && typeof stored.attempts === 'object' && !Array.isArray(stored.attempts)) {
          state = stored;
        }
      } catch { /* A session can run in memory when browser storage is unavailable. */ }
    }

    function save() {
      try { localStorage.setItem(key, JSON.stringify(state)); }
      catch { storageAvailable = false; }
    }

    function result(index) {
      const attempts = state.attempts[index] || {};
      const listen = Number.isSafeInteger(attempts.listen) && attempts.listen > 0 ? attempts.listen : 0;
      const voice = Number.isSafeInteger(attempts.voice) && attempts.voice > 0 ? attempts.voice : 0;
      const shadow = Number.isSafeInteger(attempts.shadow) && attempts.shadow > 0 ? attempts.shadow : 0;
      let dictation = null;
      if (validDictation(attempts.dictation)) {
        const {correct, total, extra} = attempts.dictation;
        dictation = {correct, total, extra, score: score(correct, total, extra)};
      }
      return {index, completed: Boolean(listen || voice || shadow || dictation), listen, voice, shadow, dictation,
        score: dictation?.score ?? null};
    }

    function summary() {
      const results = Array.from({length:count}, (_, index) => result(index));
      let completed = 0, answered = 0, correct = 0, expected = 0, extra = 0;
      for (const unit of results) {
        if (unit.completed) completed++;
        if (unit.dictation) {
          answered++;
          correct += unit.dictation.correct;
          expected += unit.dictation.total;
          extra += unit.dictation.extra;
        }
      }
      return {index: state.index, total: count, completed, answered, coverage: count ? completed/count : 0,
        score: score(correct, expected, extra), correct, expected, extra, results};
    }

    function go(index) {
      if (Number.isInteger(index) && index >= 0 && index < count) {
        restore();
        state.index = index;
        save();
      }
      return summary();
    }

    function record(attempt) {
      if (!count || !attempt || !['dictation','listen','voice','shadow'].includes(attempt.type)) return summary();
      if (attempt.type === 'dictation' && !validDictation(attempt)) return summary();
      const index = state.index;
      restore();
      state.index = index;
      const current = result(index);
      const next = { listen: current.listen, voice: current.voice, shadow: current.shadow, dictation: current.dictation };
      if (attempt.type === 'dictation') {
        const {correct, total, extra} = attempt;
        next.dictation = {correct, total, extra};
      } else {
        next[attempt.type]++;
      }
      state.attempts[index] = next;
      save();
      return summary();
    }

    restore();
    return {get index() { return state.index; }, go, record, summary};
  }

  return Object.freeze({create});
})();
