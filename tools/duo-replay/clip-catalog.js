'use strict';

window.DuoClipCatalog = (() => {
  let pending;
  const publishedIds = new Set();
  function list() {
    if (!pending) {
      pending = fetch('assets/youtube/clips.json', {credentials:'same-origin'}).then(async response => {
        if (!response.ok) throw new Error('Não foi possível carregar os clipes recomendados.');
        const items = await response.json();
        if (!Array.isArray(items)) throw new Error('Catálogo de clipes inválido.');
        items.forEach(item => publishedIds.add(item.id));
        return items;
      }).catch(error => { pending = null; throw error; });
    }
    return pending;
  }
  function validCues(cues) {
    return Array.isArray(cues) && cues.length > 0 && cues.every((cue,i) =>
      Number.isFinite(cue?.start) && Number.isFinite(cue.end) && cue.start >= 0 && cue.end > cue.start &&
      typeof cue.text === 'string' && cue.text.trim() && (!i || cue.start >= cues[i-1].start));
  }
  async function fullTrack(id) {
    const fail = () => new Error('Não foi possível carregar a legenda deste vídeo. Tente abri-lo novamente.');
    const response = await fetch('assets/youtube/tracks/' + id + '.json',{credentials:'same-origin'}).catch(() => { throw fail(); });
    if (!response.ok) throw fail();
    const track = await response.json().catch(() => { throw fail(); });
    if (track.videoId !== id || track.language !== 'en' || !validCues(track.cues) ||
        (track.ptCues && !validCues(track.ptCues))) throw fail();
    return track;
  }
  function addPracticeCues(track, prepared, start, end) {
    const other = [];
    for (const cue of track || []) {
      if (cue.start < start) other.push({...cue,end:Math.min(cue.end,start)});
      if (cue.end > end) other.push({...cue,start:Math.max(cue.start,end)});
    }
    return [...other,...prepared].sort((a,b) => a.start-b.start || a.end-b.end);
  }
  async function lessonFor(id) {
    // A failed local download must not block imports from the other verified sources.
    const items = await list().catch(() => []);
    const item = items.find(entry => entry.id === id);
    if (!item) return null;
    if (!validCues(item.cues) || !item.cues.every(cue => cue.pt?.trim()) ||
        !item.cues.every(cue => cue.start >= item.start && cue.end <= item.end)) {
      throw new Error('As legendas deste clipe estão indisponíveis.');
    }
    const track = item.captionCoverage === 'full' ? await fullTrack(id) : null;
    const suggestedCues = item.cues.map(({start,end,text}) => ({start,end,text}));
    const translated = item.cues.map(({start,end,pt}) => ({start,end,text:pt}));
    const cues = addPracticeCues(track?.cues,suggestedCues,item.start,item.end);
    const ptCues = addPracticeCues(track?.ptCues,translated,item.start,item.end);
    return {
      kind:'youtube', id:item.id, title:item.title, knownDuration:item.duration, originalLanguage:'en',
      cues, ptCues, suggestedCues,
      captionCoverage:track ? 'full' : 'excerpt',
      credit:item.publisher, sourceUrl:item.sourceUrl, licenseUrl:item.licenseUrl || item.termsUrl,
      creditDetail:item.attribution, captionLicenseUrl:item.captionLicenseUrl,
      captionUrl:item.captionUrl, originalTitle:item.originalTitle,
      recommendation:{a:item.start,b:item.end}, why:item.why, burnedIn:!!item.burnedIn
    };
  }
  return Object.freeze({list, lessonFor, has:id => publishedIds.has(id)});
})();
