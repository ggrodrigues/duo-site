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
  async function lessonFor(id) {
    // A failed local download must not block imports from the other verified sources.
    const items = await list().catch(() => []);
    const item = items.find(entry => entry.id === id);
    if (!item) return null;
    if (!item.cues?.length || !item.cues.every(cue =>
      Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.end > cue.start &&
      cue.text?.trim() && cue.pt?.trim()
    )) throw new Error('As legendas deste clipe estão indisponíveis.');
    return {
      kind:'youtube', id:item.id, title:item.title, knownDuration:item.duration, originalLanguage:'en',
      cues:item.cues.map(({start,end,text}) => ({start,end,text})),
      ptCues:item.cues.map(({start,end,pt}) => ({start,end,text:pt})),
      credit:item.publisher, sourceUrl:item.sourceUrl, licenseUrl:item.licenseUrl || item.termsUrl,
      creditDetail:item.attribution, captionLicenseUrl:item.captionLicenseUrl,
      captionUrl:item.captionUrl, originalTitle:item.originalTitle,
      recommendation:{a:item.start,b:item.end}, why:item.why, burnedIn:!!item.burnedIn
    };
  }
  return Object.freeze({list, lessonFor, has:id => publishedIds.has(id)});
})();
