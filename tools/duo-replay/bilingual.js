/* Match translations to spoken source cues. Personal translations stay in this lesson's memory. */
(() => {
  'use strict';
  const lessons = new WeakMap();
  const indexes = new WeakMap();
  const blankTrack = [];

  function stateFor(lesson) {
    let state = lessons.get(lesson);
    const portuguese = lesson.ptCues || blankTrack;
    if (!state) {
      state = {generated:new Map(), pending:new Map()};
      lessons.set(lesson,state);
    }
    if (state.portuguese !== portuguese || state.length !== portuguese.length ||
        state.lastEnd !== portuguese.at(-1)?.end) {
      state.portuguese = portuguese;
      state.length = portuguese.length;
      state.lastEnd = portuguese.at(-1)?.end;
      state.matches = new WeakMap();
    }
    return state;
  }

  // Prefix maxima let us find the first possible overlap even for nested speaker cues.
  function overlapping(track, a, b) {
    if (!track?.length || !(b > a)) return [];
    let index = indexes.get(track);
    const lastEnd = track.at(-1).end;
    if (!index || index.ends.length !== track.length || index.lastEnd !== lastEnd) {
      const ends = new Float64Array(track.length);
      let end = -Infinity;
      track.forEach((cue,i) => { ends[i] = end = Math.max(end,cue.end); });
      index = {ends,lastEnd}; indexes.set(track,index);
    }
    let lo = 0, hi = track.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (index.ends[mid] <= a) lo = mid+1;
      else hi = mid;
    }
    const rows = [];
    for (let i=lo; i<track.length && track[i].start<b; i++) {
      if (track[i].end>a) rows.push(track[i]);
    }
    return rows;
  }

  function usable(text) {
    return typeof text === 'string' && DuoPhrases.hasSpeech(text) &&
      !/^(?:m[úu]sica|aplausos|risos|sil[eê]ncio|inaud[íi]vel)[.!…]*$/iu.test(text.trim());
  }

  function authoredMatches(track, cue) {
    const candidates = overlapping(track,cue.start,cue.end).filter(pt => usable(pt.text));
    const exact = candidates.filter(pt => pt.start === cue.start && pt.end === cue.end);
    if (exact.length) return exact;

    const duration = cue.end - cue.start;
    if (!Number.isFinite(duration)) return [];
    let covered = 0, last = cue.start;
    const matched = [];
    for (const pt of candidates) {
      const from = Math.max(cue.start,pt.start), to = Math.min(cue.end,pt.end);
      const overlap = to-from, ptDuration = pt.end-pt.start;
      // Ignore incidental contact with the previous/next subtitle, including tiny
      // remnants around editorial cuts. A combined subtitle may span several cues.
      if (overlap < Math.min(duration,ptDuration) / 2 ||
          (overlap < 0.15 && Math.max(duration,ptDuration) > 0.3) ||
          ptDuration > Math.max(10, 4*duration)) continue;
      matched.push(pt);
      covered += Math.max(0,to-Math.max(from,last));
      last = Math.max(last,to);
    }
    return covered >= duration/2 ? matched : [];
  }

  function partsForCue(lesson, cue) {
    if (!cue || !(cue.end > cue.start) || !DuoPhrases.hasSpeech(cue.text)) return [];
    const state = stateFor(lesson);
    let entry = state.matches.get(cue);
    // fitDuration can change a pasted transcript's final end time in place.
    if (!entry || entry.start !== cue.start || entry.end !== cue.end) {
      entry = {start:cue.start,end:cue.end,rows:authoredMatches(state.portuguese,cue)};
      state.matches.set(cue,entry);
    }
    if (entry.rows.length) return entry.rows;
    const generated = state.generated.get(cue.text);
    return generated ? [{start:cue.start,end:cue.end,text:generated}] : [];
  }

  function combine(parts) {
    const ordered = [...new Set(parts)].sort((a,b) => a.start-b.start || a.end-b.end);
    return DuoImport.textFor(ordered,-Infinity,Infinity);
  }

  function textForCue(lesson,cue,activePortuguese) {
    if (!lesson) return '';
    const matches = partsForCue(lesson,cue);
    return activePortuguese && matches.includes(activePortuguese) ? activePortuguese.text : combine(matches);
  }

  function spokenIn(lesson,a,b) {
    return overlapping(lesson?.cues,a,b).filter(cue => DuoPhrases.hasSpeech(cue.text));
  }

  function textFor(lesson,a,b) {
    const parts = [];
    for (const cue of spokenIn(lesson,a,b)) {
      const match = partsForCue(lesson,cue);
      if (!match.length) return '';
      for (const part of match) parts.push(part);
    }
    return combine(parts);
  }

  function stillCurrent(isCurrent) {
    if (!isCurrent()) throw new DOMException('Preparação da tradução interrompida.','AbortError');
  }

  async function prepare(lesson,clip,{allowNetwork=false,isCurrent=()=>true}={}) {
    stillCurrent(isCurrent);
    const a = clip?.a ?? clip?.start, b = clip?.b ?? clip?.end;
    const spoken = spokenIn(lesson,a,b);
    if (!spoken.length) throw new Error('O trecho precisa conter uma fala legendada em inglês.');
    const state = stateFor(lesson);
    for (const cue of spoken) {
      stillCurrent(isCurrent);
      if (partsForCue(lesson,cue).length) continue;
      // An offline attempt must not block a separately authorized network retry.
      const key = (allowNetwork ? 'network:' : 'local:') + cue.text;
      let request = state.pending.get(key);
      if (!request) {
        request = DuoImport.translate(cue.text,{allowNetwork});
        state.pending.set(key,request);
      }
      try {
        const translation = await request;
        stillCurrent(isCurrent);
        if (!usable(translation)) throw new Error('Não foi possível traduzir esta fala.');
        state.generated.set(cue.text,translation.trim());
      } catch (error) {
        stillCurrent(isCurrent);
        throw error;
      } finally {
        if (state.pending.get(key) === request) state.pending.delete(key);
      }
    }
    const translation = textFor(lesson,a,b);
    if (!translation) throw new Error('Não foi possível preparar a tradução de todas as falas deste trecho.');
    return translation;
  }

  window.DuoBilingual = Object.freeze({textFor,textForCue,prepare});
})();
