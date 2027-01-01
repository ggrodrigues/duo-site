/* Share only a public lesson reference, segment names and playback times.
   Reading an incoming link performs no navigation, fetch or storage writes. */
(() => {
  'use strict';
  const library = new Set(['morning-meeting','interview','everyday']);
  const youtube = new Set(['ZaZf6h0Pus8','inzX0j40g54']);
  const maxClips=64, maxName=60, maxTitle=100, maxHash=12000, maxTimeMs=14*24*60*60*1000;
  const intro='#pratica=';
  const invalid=()=>new Error('Este link de prática está incompleto ou contém dados inválidos.');
  function label(text,limit) {
    if (typeof text!=='string') return '';
    const normalized=text.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
    return Array.from(normalized).slice(0,limit).join('');
  }
  function peerUrl(raw) {
    if (typeof raw!=='string' || raw.length>650) return null;
    let u;
    try {u=new URL(raw);} catch {return null;}
    // Shared public sources must be HTTPS web addresses, never local device URLs.
    if (u.protocol!=='https:' || u.username || u.password || u.search || u.hash || u.port) return null;
    const host=u.hostname.toLowerCase();
    if (!host.includes('.') || /[^a-z\d.-]/.test(host) || !/[a-z]/.test(host.split('.').at(-1)) ||
        /\.(localhost|local|internal|lan|test|invalid|example|home\.arpa)$/i.test(host)) return null;
    const match=/^\/w\/([A-Za-z0-9_-]{8,80})\/?$/.exec(u.pathname);
    return match ? u.origin+'/w/'+match[1] : null;
  }
  function sourceFor(lesson) {
    if (!lesson || lesson.videoFile) return null;
    if (lesson.kind==='media' && library.has(lesson.libraryKey)) return ['l',lesson.libraryKey];
    if (lesson.kind==='media' && lesson.id==='duo-morning-meeting' && lesson.videoUrl==='assets/sample/morning-meeting.mp4') return ['l','morning-meeting'];
    if (lesson.kind==='youtube' && lesson.publicCaptions && /^[A-Za-z0-9_-]{11}$/.test(lesson.id)) return ['y',lesson.id];
    if (lesson.kind==='youtube' && lesson.recommendation && window.DuoClipCatalog?.has(lesson.id)) return ['y',lesson.id];
    if (lesson.kind==='youtube' && youtube.has(lesson.id) && (lesson.sourceUrl || '').startsWith('https://commons.wikimedia.org/wiki/')) return ['y',lesson.id];
    const peer=lesson.kind==='media' && peerUrl(lesson.sourceUrl);
    return peer ? ['p',peer] : null;
  }
  function eligible(lesson) {return Boolean(sourceFor(lesson));}
  function bounds(a,b) {
    return Number.isSafeInteger(a) && Number.isSafeInteger(b) && a>=0 && b>a && b<=maxTimeMs;
  }
  function clipName(clip,index) {
    const n=Number.isSafeInteger(clip.number) && clip.number>0 ? clip.number : index+1;
    return label(clip.name,maxName) || 'Trecho '+n;
  }
  function encode(value) {
    const bytes=new TextEncoder().encode(JSON.stringify(value));
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function link(lesson,clips,base=location.href) {
    const source=sourceFor(lesson);
    if(!source) throw new Error('Este vídeo usa um arquivo local ou uma legenda pessoal. Para compartilhar por link, use um vídeo com legenda pública verificada.');
    if(!Array.isArray(clips) || !clips.length) throw new Error('Adicione pelo menos um trecho antes de compartilhar.');
    if(clips.length>maxClips) throw new Error('Um link pode incluir até '+maxClips+' trechos.');
    const rows=clips.map((clip,i)=>{
      const a=Math.round(clip.a*1000), b=Math.round(clip.b*1000);
      if (!bounds(a,b)) throw new Error('Há um trecho com tempos inválidos na sua prática.');
      return [a,b,clipName(clip,i)];
    });
    const hash=intro+encode({v:1,s:source,t:label(lesson.title,maxTitle),c:rows});
    if (hash.length>maxHash) throw new Error('O link ficou longo demais. Encurte os nomes dos trechos ou compartilhe menos trechos.');
    const url=new URL(base);
    url.username='';url.password='';url.search='';url.hash=hash;
    return url.href;
  }
  function read(raw=location.href) {
    const url=new URL(raw,location.href);
    if (!url.hash.startsWith(intro)) return null;
    const token=url.hash.slice(intro.length);
    if(url.hash.length>maxHash || !/^[A-Za-z0-9_-]+$/.test(token)) throw invalid();
    let data;
    try {
      const bin=atob(token.replace(/-/g,'+').replace(/_/g,'/'));
      const decoded=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bin,ch=>ch.charCodeAt(0)));
      data=JSON.parse(decoded);
    } catch {throw invalid();}
    if (!data || data.v!==1 || !Array.isArray(data.s) || data.s.length!==2 || !Array.isArray(data.c) ||
        !data.c.length || data.c.length>maxClips || typeof data.t!=='string' || Array.from(data.t).length>maxTitle) throw invalid();
    const [type,ref]=data.s;
    let kind,source;
    if (type==='l' && library.has(ref)) {kind='library';source=ref;}
    else if(type==='y' && typeof ref==='string' && /^[A-Za-z0-9_-]{11}$/.test(ref)) {kind='url';source='https://youtu.be/'+ref;}
    else if(type==='p' && peerUrl(ref)) {kind='url';source=peerUrl(ref);}
    else throw invalid();
    const clips=data.c.map((row,i)=>{
      if (!Array.isArray(row) || row.length!==3 || !bounds(row[0],row[1]) || typeof row[2]!=='string' || Array.from(row[2]).length>maxName) throw invalid();
      return {id:'shared-'+(i+1),number:i+1,name:label(row[2],maxName)||'Trecho '+(i+1),a:row[0]/1000,b:row[1]/1000};
    });
    return {kind,source,title:label(data.t,maxTitle),clips};
  }
  function create(tag,text,className) {
    const el=document.createElement(tag); if (text) el.textContent=text; if (className) el.className=className;return el;
  }
  function dialog(title,trigger) {
    const el=create('dialog',null,'share-dialog');
    const heading=create('h2',title); heading.id='practice-dialog-title';
    el.setAttribute('aria-labelledby',heading.id);
    el.append(heading); document.body.append(el);
    el.addEventListener('close',()=>{el.remove(); if(trigger?.isConnected) trigger.focus();},{once:true});
    return el;
  }
  function act(text,fn,style='secondary') {
    const btn=create('button',text,'button '+style);btn.type='button';btn.onclick=fn;return btn;
  }
  function rename(current,onSave,trigger=document.activeElement) {
    const el=dialog('Nome do trecho',trigger), form=create('form'), input=create('input'), buttons=create('div',null,'share-actions');
    const field=create('label','Nome');field.htmlFor='practice-clip-name';input.id=field.htmlFor;input.type='text';
    input.value=label(current,maxName);input.maxLength=maxName;input.autocomplete='off';input.placeholder='Ex.: Apresentação pessoal';
    const submit=create('button','Salvar nome','button primary');submit.type='submit';
    buttons.append(act('Cancelar',()=>el.close()),submit);
    form.onsubmit=e=>{e.preventDefault();const value=label(input.value,maxName);el.close();onSave(value);};
    form.append(field,input,buttons);el.append(form);el.showModal();input.focus();input.select();
  }
  function present(lesson,clips,trigger=document.activeElement) {
    if (!eligible(lesson) || !Array.isArray(clips) || !clips.length) link(lesson,clips);
    // Reordering and selection affect only this share dialog.
    const items=clips.map((clip,i)=>({clip:{...clip,name:clipName(clip,i)},selected:true}));
    const el=dialog('Compartilhar prática',trigger);
    const summary=create('p','Escolha os trechos e a ordem em que o aluno vai ouvi-los.');
    const controls=create('div',null,'share-choose');
    const clipRows=create('div',null,'share-clip-rows');clipRows.setAttribute('aria-label','Trechos da prática');
    const field=create('label','Link para abrir esta prática');field.htmlFor='practice-link';
    const input=create('input');input.type='text';input.readOnly=true;input.id=field.htmlFor;input.dir='ltr';
    const status=create('p',null,'share-status');status.setAttribute('role','status');
    const buttons=create('div',null,'share-actions');
    let url='',native;
    const revise=()=>{
      try {url=link(lesson,items.filter(x=>x.selected).map(x=>x.clip));status.textContent='';}
      catch(error){url='';status.textContent=error.message;}
      input.value=url;copy.disabled=!url;if(native)native.disabled=!url;
    };
    function rows(focusIndex,delta) {
      clipRows.replaceChildren();
      items.forEach((item,i)=>{
        const row=create('div',null,'share-row'), choose=create('label'), check=create('input');
        check.type='checkbox';check.checked=item.selected;
        check.onchange=()=>{item.selected=check.checked;revise();};
        choose.append(check,create('span',item.clip.name));
        row.append(choose);
        [-1,1].forEach(step=>{
          const target=i+step;
          const move=act(step<0?'↑':'↓',()=>{
            [items[i],items[target]]=[items[target],items[i]];rows(target,step);revise();
          });
          move.setAttribute('aria-label',(step<0?'Subir ':'Descer ')+item.clip.name);
          move.disabled=target<0 || target>=items.length;
          row.append(move);
        });
        clipRows.append(row);
      });
      if (focusIndex!=null) {
        const moves=clipRows.children[focusIndex].querySelectorAll('button');
        const preferred=delta<0?moves[0]:moves[1];
        (preferred.disabled ? Array.from(moves).find(b=>!b.disabled) : preferred)?.focus();
      }
    }
    const setAll=value=>{items.forEach(x=>{x.selected=value;});rows();revise();};
    controls.append(act('Marcar todos',()=>setAll(true)),act('Desmarcar todos',()=>setAll(false)));
    const copy=act('Copiar link',async()=>{
      try {
        if (!navigator.clipboard?.writeText) throw new Error();
        await navigator.clipboard.writeText(url);status.textContent='Link copiado.';
      } catch {
        input.focus();input.select();input.setSelectionRange(0,input.value.length);
        let copied=false;try {copied=document.execCommand('copy');} catch {}
        status.textContent=copied?'Link copiado.':'O link está selecionado. Use a opção Copiar do aparelho.';
      }
    },'primary');
    if (navigator.share) {
      native=act('Compartilhar…',async()=>{
        try {await navigator.share({title:'Prática do Duo Replay',url});}
        catch (error) {if(error?.name!=='AbortError')status.textContent='O compartilhamento não abriu. Use Copiar link.';}
      });buttons.append(native);
    }
    buttons.append(copy,act('Fechar',()=>el.close()));
    el.append(summary,controls,clipRows,field,input,buttons,status);rows();revise();el.showModal();(copy.disabled?controls.firstElementChild:copy).focus();
    return url;
  }
  window.DuoShare={eligible,link,read,present,rename};
})();
