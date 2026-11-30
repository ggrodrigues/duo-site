/* Timings come from the subtitle provider. A cue containing multiple sentences stays intact. */
(() => {
  'use strict';
  const indexes = new WeakMap();
  const ended = /[.!?…]["'’”»)]*$/u;
  const speaker = /^(?:[-–—]\s*\S|>>\s*\S|[\p{Lu}][\p{L}\w.'’ -]{0,30}:\s|\[[^\]]+\]|<v\s)/u;
  const backchannel = /^(?:yes|no|okay|ok|uh[- ]?huh|right|thanks|thank you|good morning|good night|sure|fine|yeah|sorry)[,;:\s]*$/i;

  function words(text) { return text.split(/\s+/); }

  // Rolling auto-captions can reissue the previous line with more words,
  // or carry its last several words into a new overlapping cue.
  function rollingText(previous, current) {
    if (current.start >= previous.end) return null;
    if (previous.text === current.text) return previous.text;
    if (speaker.test(current.text) || current.end - previous.start > 10) return null;
    const a = words(previous.text), b = words(current.text);
    const max = Math.min(a.length, b.length);
    for (let count = max; count > 0; count--) {
      if (count < 2 && !(count === a.length && !ended.test(previous.text))) break;
      const first = a.length - count;
      if (!b.slice(0,count).every((word,i) => word === a[first+i])) continue;
      if (count === b.length) return previous.text;
      // A repeated full sentence followed by a second sentence has one shared
      // cue boundary. Keep the second cue intact instead of guessing its split.
      if (ended.test(previous.text)) return null;
      const merged=a.concat(b.slice(count));
      return merged.length<=26 ? merged.join(' ') : null;
    }
    return null;
  }
  function continuation(previous, current) {
    const gap = current.start - previous.end;
    if (gap < -0.08 || gap > 0.42 || current.end - previous.start > 10) return false;
    if (ended.test(previous.text) || speaker.test(current.text) || backchannel.test(previous.text)) return false;
    if (!/^\p{Ll}/u.test(current.text)) return false;
    return words(previous.text).length + words(current.text).length <= 26;
  }
  function build(cues, duration) {
    const limit = Number.isFinite(duration) ? Math.max(0,duration) : Infinity;
    const rows = [];
    for (const cue of Array.isArray(cues) ? cues : []) {
      if (!cue || typeof cue.text !== 'string' || !Number.isFinite(cue.start) || typeof cue.end !== 'number') continue;
      const start = Math.max(0,cue.start), end = Math.min(limit,cue.end);
      const text = cue.text.replace(/\s+/g,' ').trim();
      if (text && Number.isFinite(end) && end > start) rows.push({start,end,text});
    }
    rows.sort((a,b) => a.start-b.start || a.end-b.end);
    const phrases = [];
    for (const row of rows) {
      const previous = phrases.at(-1);
      if (previous) {
        const combined = rollingText(previous,row);
        if (combined !== null || continuation(previous,row)) {
          previous.text = combined ?? previous.text+' '+row.text;
          previous.end = Math.max(previous.end,row.end);
          continue;
        }
      }
      phrases.push(row);
    }
    return phrases;
  }
  // Keep original boundaries even for overlapping speakers. At a given time,
  // the most recently started active phrase wins (the later list item wins a tie).
  // Once that phrase ends, a longer underlying phrase becomes active again.
  // A segment tree of maximum end times avoids scanning overlaps on every tick.
  function indexFor(phrases) {
    let data = indexes.get(phrases);
    if (data) return data;
    let capacity = 1;
    while (capacity < phrases.length) capacity *= 2;
    const ends = new Float64Array(capacity*2);
    phrases.forEach((p,i) => { ends[capacity+i] = p.end; });
    for (let i=capacity-1; i>0; i--) ends[i] = Math.max(ends[2*i],ends[2*i+1]);
    data = {ends,capacity};
    indexes.set(phrases,data); return data;
  }
  function at(phrases,time) {
    if (!Array.isArray(phrases) || !phrases.length || !Number.isFinite(time) || time<0) return -1;
    let lo=0, hi=phrases.length;
    while (lo<hi) {
      const mid=Math.floor((lo+hi)/2);
      if (phrases[mid].start<=time) lo=mid+1;
      else hi=mid;
    }
    const stop=lo-1;
    if (stop<0) return -1;
    if (phrases[stop].end>time) return stop;
    const {ends,capacity}=indexFor(phrases);
    function lastActive(node,left,right) {
      if (left>stop || ends[node]<=time) return -1;
      if (left===right) return left;
      const mid=Math.floor((left+right)/2);
      const recent=lastActive(2*node+1,mid+1,right);
      return recent>=0 ? recent : lastActive(2*node,left,mid);
    }
    return lastActive(1,0,capacity-1);
  }
  function hasSpeech(text) {
    if (typeof text !== 'string') return false;
    const spoken = text.replace(/\[[^\]]*\]|\((?:music|laughter|applause|footsteps|silence|inaudible|noise)\)/gi,' ').replace(/[♪♫]/g,' ').trim();
    return /[\p{L}\p{N}]/u.test(spoken) && !/^(?:music|applause|laughter|inaudible|silence)[.!…]*$/iu.test(spoken);
  }
  function forLesson(lesson, duration) {
    const spoken = lesson.cues.filter(c => hasSpeech(c.text));
    if (!lesson.recommendation || !lesson.suggestedCues?.length) return build(spoken,duration);
    const {a,b} = lesson.recommendation;
    const suggested = lesson.suggestedCues.filter(c => c.start < duration).map(c => ({
      start:c.start, end:Math.min(c.end,duration), text:c.text
    }));
    // Preserve the exact practice boundaries, even when an original subtitle spans two exercises.
    return [...build(spoken.filter(c => c.end <= a),duration), ...suggested,
      ...build(spoken.filter(c => c.start >= b),duration)];
  }
  window.DuoPhrases={build,forLesson,hasSpeech,at};
})();
