/* Caption import for Duo Replay. All media and subtitle files selected on this device stay local. */
(() => {
  'use strict';
  const MAX_BYTES = 4 * 1024 * 1024;
  function problem(code, message) { return Object.assign(new Error(message), {code}); }
  const english = code => /^en(?:[-_]|$)/i.test(code || '');
  const portuguese = code => /^pt(?:[-_]|$)/i.test(code || '');
  const timed = /^((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})(?:\s.*)?$/;
  function seconds(stamp) {
    const fields = stamp.replace(',','.').split(':').map(Number);
    if (fields.at(-1) >= 60 || (fields.length === 3 && fields[1] >= 60)) return NaN;
    return fields.reduce((n,f) => n*60+f, 0);
  }
  function clean(line) {
    return line.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (_,e) =>
      ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ','#39':"'"}[e])).replace(/\s+/g, ' ').trim();
  }
  function parseCaptions(source, expected = 'en') {
    const lines = String(source).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const blocks = lines.split(/\n[ \t]*\n/);
    const language = /^Language:\s*([\w-]+)/im.exec(blocks[0]);
    if (language && !(expected === 'en' ? english : portuguese)(language[1])) {
      throw problem('caption-language','O idioma declarado no arquivo de legenda não corresponde ao campo escolhido.');
    }
    const cues = [];
    for (const chunk of blocks) {
      const rows = chunk.trim().split('\n');
      if (/^(NOTE(?:\s|$)|STYLE$|REGION$)/.test(rows[0])) continue;
      const idx = rows.findIndex(row => timed.test(row.trim()));
      if (idx < 0) continue;
      const [,a,b] = timed.exec(rows[idx].trim());
      const start = seconds(a), end = seconds(b);
      const text = clean(rows.slice(idx+1).join(' '));
      if (Number.isFinite(start) && end > start && text) cues.push({start,end,text});
    }
    if (!cues.length) throw problem('invalid-captions','A legenda não tem falas com início e fim válidos. Use um arquivo SRT ou VTT.');
    return cues.sort((a,b) => a.start-b.start || a.end-b.end);
  }
  function pastedCaptions(raw) {
    const source=String(raw || '').trim().replace(/^\uFEFF/, '').replace(/\r\n?/g,'\n');
    const invalid=()=>problem('invalid-transcript','Cole uma transcrição com marcas de tempo crescentes e uma fala depois de cada marca, por exemplo 00:10 Hello.');
    if (!source) throw invalid();
    if (new TextEncoder().encode(source).length>MAX_BYTES) throw problem('size','A transcrição excede 4 MB.');
    if (source.includes('-->') || /^WEBVTT(?:\s|$)/.test(source)) {
      // Reject malformed or reversed cues instead of silently admitting a partial pasted transcript.
      let previous=-1;
      for (const block of source.split(/\n[ \t]*\n/)) {
        const rows=block.trim().split('\n');
        if (/^(NOTE(?:\s|$)|WEBVTT(?:\s|$)|STYLE$|REGION$)/.test(rows[0])) continue;
        const index=rows.findIndex(line=>line.includes('-->'));
        const match=index>=0 && timed.exec(rows[index].trim());
        if (!match || index>1 || !clean(rows.slice(index+1).join(' '))) throw invalid();
        const start=seconds(match[1]), end=seconds(match[2]);
        if (!Number.isFinite(start) || !(end>start) || start<previous) throw invalid();
        previous=start;
      }
      return parseCaptions(source);
    }
    const stamp=/^(?:\[((?:\d+:)?\d{1,3}:\d{2}(?:[.,]\d{1,3})?)\]|((?:\d+:)?\d{1,3}:\d{2}(?:[.,]\d{1,3})?)(?=\s|$))\s*(.*)$/;
    const cues=[];
    for (const line of source.split('\n').map(s=>s.trim()).filter(Boolean)) {
      const marker=stamp.exec(line), last=cues.at(-1);
      if (marker) {
        const start=seconds(marker[1] || marker[2]);
        if (!Number.isFinite(start) || (last && (!last.text || start<=last.start))) throw invalid();
        if (last) last.end=start;
        cues.push({start,end:Infinity,text:clean(marker[3])});
      } else {
        if (!last || /^\[?[+-]?\d+\s*[:;]/.test(line)) throw invalid();
        last.text=clean(last.text+' '+line);
      }
    }
    if (!cues.length || !cues.at(-1).text) throw invalid();
    cues.at(-1).endAtVideo=true;
    return cues;
  }
  function fitDuration(lesson,duration) {
    if (!Number.isFinite(duration) || duration<=0) return;
    const last=lesson?.cues?.at(-1);
    if (last?.endAtVideo) last.end=duration;
  }
  function textFor(cues, start, end) {
    if (!(end > start)) return '';
    const text = []; let prev;
    for (const cue of cues || []) {
      if (cue.start >= end) break;
      if (cue.end <= start) continue;
      if (prev && prev.end > cue.start && prev.text === cue.text) continue;
      if (prev && prev.end > cue.start && cue.text.startsWith(prev.text+' ')) text[text.length-1]=cue.text;
      else text.push(cue.text);
      prev=cue;
    }
    return text.join(' ');
  }
  function parseLink(raw) {
    const str = String(raw || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(str)) return {kind:'youtube',id:str};
    let url;
    try { url = new URL(/^[a-z]+:/i.test(str) ? str : 'https://'+str); } catch {}
    if (!url || !/^https?:$/.test(url.protocol) || url.username || url.password) throw problem('url','Cole o link de um vídeo do YouTube ou do PeerTube.');
    const host = url.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
    const parts = url.pathname.split('/').filter(Boolean);
    if (['youtube.com','youtube-nocookie.com','youtu.be'].includes(host)) {
      let id;
      if (host==='youtu.be') id=parts[0];
      else if(parts[0]==='watch') id=url.searchParams.get('v');
      else if(['embed','shorts','live'].includes(parts[0])) id=parts[1];
      if (/^[A-Za-z0-9_-]{11}$/.test(id || '')) return {kind:'youtube',id};
      throw problem('url','O endereço precisa apontar para um vídeo específico do YouTube.');
    }
    const pt = /^\/(?:w|videos\/(?:watch|embed))\/([A-Za-z0-9_-]{8,80})\/?$/.exec(url.pathname);
    if (pt && url.protocol==='https:') return {kind:'peertube',id:pt[1],origin:url.origin};
    throw problem('url','Este link não aponta para um vídeo compatível do YouTube ou do PeerTube.');
  }
  async function request(url, format='json') {
    const controller = new AbortController(), timer = setTimeout(()=>controller.abort(), 12000);
    try {
      const response = await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
      if (!response.ok) throw new Error('HTTP '+response.status);
      if (+response.headers.get('content-length') > MAX_BYTES) throw problem('size','O arquivo de legenda excede 4 MB.');
      const body=await response.text();
      if (body.length>MAX_BYTES) throw problem('size','O arquivo de legenda excede 4 MB.');
      return format==='json' ? JSON.parse(body) : body;
    } catch (error) {
      if (error.code==='size') throw error;
      throw problem('unavailable','Não foi possível consultar a fonte agora. Verifique a conexão ou tente outra vez.');
    } finally { clearTimeout(timer); }
  }

  // Each recording is paired explicitly with the same edition identified by its publisher.
  const commons = {
    ZaZf6h0Pus8: {file:'What is Wikipedia Zero?.webm',title:'What is Wikipedia Zero?',by:'Wikimedia Foundation, Victor Grigas'},
    inzX0j40g54: {file:'Videoonwikipedia.ogv',title:'Video on Wikipedia',by:'Gabrielm199 e WikiProject Lights Camera Wiki'}
  };
  async function commonsImport(id, item) {
    // Request both subtitle pages in one public CORS-enabled MediaWiki query. A missing Portuguese track is optional.
    const titles=['en','pt','pt-br'].map(l=>'TimedText:'+item.file+'.'+l+'.srt');
    const params=new URLSearchParams({action:'query',format:'json',formatversion:2,prop:'revisions',rvprop:'content',rvslots:'main',origin:'*',titles:titles.join('|')});
    const result=await request('https://commons.wikimedia.org/w/api.php?'+params);
    const pages=result?.query?.pages;
    if (!Array.isArray(pages)) throw problem('unavailable','O Wikimedia Commons não retornou a lista de legendas.');
    const body=title=>pages.find(p=>p.title.toLowerCase()===title.toLowerCase())?.revisions?.[0]?.slots?.main?.content;
    const en=body(titles[0]), pt=body(titles[2]) || body(titles[1]);
    if (!en) throw problem('no-english-captions','A fonte desta edição não disponibilizou uma legenda em inglês.');
    return {kind:'youtube',id,title:item.title,originalLanguage:'en',cues:parseCaptions(en),ptCues:pt?parseCaptions(pt,'pt'):[],
      credit:item.by+' · CC BY-SA 3.0 · Legendas do Wikimedia Commons',sourceUrl:'https://commons.wikimedia.org/wiki/'+encodeURIComponent('File:'+item.file)};
  }
  function safeURL(raw, base) {
    if (!raw) return '';
    try { const url=new URL(raw,base);return url.protocol==='https:' && !url.username && !url.password ? url.href:''; } catch {return '';}
  }
  async function peerImport(link) {
    const api=link.origin+'/api/v1/videos/'+encodeURIComponent(link.id);
    const video=await request(api);
    if (!video?.uuid || !video.name) throw problem('unavailable','O servidor não retornou os dados públicos de um vídeo PeerTube.');
    const lang=video.language?.id;
    if (!lang) throw problem('unknown-language','O canal não informou o idioma do vídeo. Não foi possível confirmar o áudio original em inglês.');
    if (!english(lang)) throw problem('non-english','Importação indisponível. O canal identifica o idioma do vídeo como '+(video.language.label||lang)+'. É preciso áudio original em inglês.');
    const tracks=await request(api+'/captions');
    if (!Array.isArray(tracks?.data)) throw problem('unavailable','Não foi possível verificar a lista de legendas do vídeo.');
    if (!tracks.data.length) throw problem('no-captions','Este vídeo não tem legendas disponíveis.');
    const findTrack=language=>tracks.data.filter(t=>language(t.language?.id)).sort((a,b)=>Number(!!a.automaticallyGenerated)-Number(!!b.automaticallyGenerated))[0];
    const en=findTrack(english),pt=findTrack(portuguese);
    if (!en) throw problem('no-english-captions','O vídeo tem legendas, mas nenhuma faixa está em inglês.');
    const getTrack=async (track,lang)=>{
      const url=safeURL(track.fileUrl||track.captionPath,link.origin);
      if(!url)throw problem('unavailable','O servidor não forneceu um arquivo legível para esta legenda.');
      return parseCaptions(await request(url,'text'),lang);
    };
    const lists=video.streamingPlaylists||[];
    const files=[...(video.files||[]),...lists.flatMap(p=>p.files||[])].filter(f=>f.hasVideo!==false && !f.metadata?.isAudioOnly && f.resolution?.id!==0 && f.fileUrl);
    files.sort((a,b)=>Math.abs((a.resolution?.id||360)-480)-Math.abs((b.resolution?.id||360)-480));
    let videoUrl=safeURL(files[0]?.fileUrl,link.origin);
    if (!videoUrl && document.createElement('video').canPlayType('application/vnd.apple.mpegurl')) videoUrl=safeURL(lists[0]?.playlistUrl,link.origin);
    if (!videoUrl) throw problem('media-format','O servidor não oferece um formato reproduzível neste navegador.');
    const [cues,ptCues]=await Promise.all([getTrack(en,'en'),pt?getTrack(pt,'pt').catch(()=>[]):Promise.resolve([])]);
    return {kind:'media',id:link.origin+'/'+video.uuid,title:video.name,videoUrl,originalLanguage:lang,cues,ptCues,
      credit:[video.channel?.displayName,video.licence?.label].filter(Boolean).join(' · '),sourceUrl:link.origin+'/w/'+link.id};
  }
  async function publicYoutubeCaptions(id) {
    const youtubeUrl = 'https://www.youtube.com/watch?v=' + id;
    const origin = 'https://amara.org';
    const query = new URLSearchParams({video_url:youtubeUrl});
    const data = await request(origin + '/api/videos/?' + query);
    const editions = (data?.objects || []).filter(item => /^[a-zA-Z0-9_-]+$/.test(item.id) &&
      item.all_urls?.some(url => {
        try { const source = parseLink(url); return source.kind === 'youtube' && source.id === id; }
        catch { return false; }
      }));
    const publishedTracks = item => (item.languages || []).filter(track => track.published === true);
    const verified = editions.filter(item => english(item.primary_audio_language_code));
    const edition = verified.find(item => publishedTracks(item).some(track => english(track.code)));
    if (!edition) {
      if (editions.length && editions.every(item => item.primary_audio_language_code &&
          item.primary_audio_language_code !== 'und' && !english(item.primary_audio_language_code))) {
        throw problem('non-english','A fonte identifica o áudio original deste vídeo em outro idioma. Escolha um vídeo em inglês.');
      }
      if (verified.length) throw problem('no-english-captions','A fonte não disponibilizou uma legenda pública em inglês para esta edição. Adicione a legenda ou cole a transcrição com os horários.');
      throw problem('unverified-youtube','Não encontramos uma faixa pública para este link. Se o áudio for em inglês, adicione a legenda ou cole a transcrição com os horários.');
    }
    const tracks = publishedTracks(edition);
    const en = tracks.find(t => t.code === 'en') || tracks.find(t => english(t.code));
    const pt = tracks.find(t => /^pt[-_]br$/i.test(t.code)) || tracks.find(t => portuguese(t.code));
    const fetchTrack = async (track, language) => {
      const url = origin + '/api/videos/' + edition.id + '/languages/' + encodeURIComponent(track.code) + '/subtitles/?format=vtt';
      return parseCaptions(await request(url,'text'),language);
    };
    const [cues,ptCues] = await Promise.all([fetchTrack(en,'en'), pt ? fetchTrack(pt,'pt').catch(() => []) : []]);
    return {kind:'youtube', id, title:edition.title || 'Vídeo do YouTube', knownDuration:Number(edition.duration) || undefined,
      originalLanguage:edition.primary_audio_language_code, cues, ptCues, publicCaptions:true,
      sourceUrl:origin + '/videos/' + edition.id + '/', credit:'Legendas públicas no Amara'};
  }
  async function fromUrl(raw) {
    const link=parseLink(raw);
    if (link.kind==='peertube') return peerImport(link);
    const curated = await window.DuoClipCatalog?.lessonFor(link.id);
    if (curated) return curated;
    if (Object.hasOwn(commons,link.id)) return commonsImport(link.id,commons[link.id]);
    return publicYoutubeCaptions(link.id);
  }

  async function subtitleFile(file, lang) {
    if (file.size>MAX_BYTES) throw problem('size','O arquivo de legenda excede 4 MB.');
    const bytes=await file.arrayBuffer(), head = new Uint8Array(bytes,0,Math.min(2,bytes.byteLength));
    const encoding = head[0]===255 && head[1]===254?'utf-16le':head[0]===254 && head[1]===255?'utf-16be':'utf-8';
    let source;
    try { source=new TextDecoder(encoding,{fatal:true}).decode(bytes); }
    catch { source=new TextDecoder('windows-1252').decode(bytes); }
    return validateTrackLanguage(parseCaptions(source,lang),lang);
  }
  async function validateTrackLanguage(cues,lang) {
    const detector=window.LanguageDetector;
    // Only use an already-installed detector. Short utterances and proper names are ambiguous.
    if (lang==='en' && detector) {
      const excerpt=cues.slice(0,40).map(c=>c.text).join(' ').slice(0,1800);
      if(excerpt.length>=70) {
        let result, model;
        try {
          if(await detector.availability()==='available') {
            model=await detector.create(); result=(await model.detect(excerpt))[0];
          }
        } catch { /* On unsupported devices the explicit language declaration is used. */ }
        finally {model?.destroy();}
        if(result?.confidence>=0.95 && result.detectedLanguage!=='und' && !english(result.detectedLanguage)) {
          throw problem('caption-language','O texto da legenda selecionada foi identificado em outro idioma. Escolha a faixa em inglês.');
        }
      }
    }
    return cues;
  }
  async function fromFiles({videoFile,youtubeUrl,englishFile,englishTranscript,portugueseFile,originalEnglish}={}) {
    if (originalEnglish!==true) throw problem('unknown-language','Confirme que o áudio original e a legenda fornecida estão em inglês.');
    if (!englishFile && !englishTranscript?.trim()) throw problem('no-captions','Escolha uma legenda em inglês ou cole a transcrição com os tempos das falas.');
    if (!videoFile && !youtubeUrl) throw problem('url','Escolha um vídeo ou cole o link do YouTube.');
    let link;
    if (!videoFile) {
      link=parseLink(youtubeUrl);
      if(link.kind!=='youtube')throw problem('url','Use um link do YouTube neste campo ou escolha um vídeo do aparelho.');
    }
    const [cues,ptCues]=await Promise.all([englishFile?subtitleFile(englishFile,'en'):validateTrackLanguage(pastedCaptions(englishTranscript),'en'),portugueseFile?subtitleFile(portugueseFile,'pt'):Promise.resolve([])]);
    return {kind:videoFile?'file':'youtube',id:videoFile?JSON.stringify([videoFile.name,videoFile.size,videoFile.lastModified]):link.id,
      title:videoFile?.name||'Vídeo do YouTube',videoFile,personalCaptions:true,cues,ptCues,originalLanguage:'en',credit:'Áudio original declarado pelo usuário · Legendas importadas'};
  }
  async function sample() {
    const data=await request('assets/sample/morning-meeting.json');
    if (!english(data?.originalLanguage) || !data.cues?.length || !data.ptCues?.length) throw problem('sample','A aula de demonstração está indisponível.');
    return data;
  }
  let translator;
  async function localTranslate(text) {
    const api=window.Translator;
    if(!api) return null;
    const languages={sourceLanguage:'en',targetLanguage:'pt'};
    if((await api.availability(languages))==='unavailable')return null;
    if (!translator) translator=api.create(languages).catch(e=>{translator=null;throw e;});
    return (await translator).translate(text);
  }
  const translations=new Map();
  function splitTranslation(text) {
    const enc=new TextEncoder(), parts=[]; let current='';
    for(const word of text.split(/\s+/)) {
      if(enc.encode(word).length>490) throw problem('translation','Selecione um trecho menor para traduzir.');
      if(current && enc.encode(current+' '+word).length>490){parts.push(current);current='';}
      current+=(current?' ':'')+word;
    }
    if(current)parts.push(current);
    return parts;
  }
  async function translate(text,{allowNetwork=false}={}) {
    text=String(text||'').trim();
    if(!text)return '';
    if(translations.has(text))return translations.get(text);
    let output;
    try {output=await localTranslate(text);} catch { /* Some browsers require a user gesture to download the translator. */ }
    if (!output && !allowNetwork) throw problem('consent','A tradução local está indisponível. Você pode autorizar o envio deste trecho ao MyMemory ou adicionar uma legenda em português.');
    if (!output) {
      const parts=splitTranslation(text), result=[];
      if(parts.length>10) throw problem('translation','Selecione um trecho menor para a tradução online.');
      for(const q of parts) {
        const answer=await request('https://api.mymemory.translated.net/get?'+new URLSearchParams({q,langpair:'en|pt-BR'}));
        if(Number(answer.responseStatus)!==200 || answer.quotaFinished || !answer.responseData?.translatedText) throw problem('translation','O serviço de tradução está indisponível ou atingiu o limite. Tente mais tarde ou importe a legenda em português.');
        result.push(clean(answer.responseData.translatedText));
      }
      output=result.join(' ');
    }
    if(translations.size>=100)translations.delete(translations.keys().next().value);
    translations.set(text,output);return output;
  }
  window.DuoImport={exampleUrl:'https://youtu.be/ZaZf6h0Pus8',fromUrl,fromFiles,sample,parseLink,parseCaptions,subtitleFile,textFor,fitDuration,translate};
})();
