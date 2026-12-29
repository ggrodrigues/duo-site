(function(){
 const assunto=document.getElementById('assunto-contato');
 const message=document.querySelector('[name="mensagem"]');
 if(!assunto||!message)return;
 const topics=new Map([['flowstock','FlowStock'],['k-takt','K-TAKT'],['qore','QORE'],['sugestao','Sugestão de nova solução']]);
 let previous='';
 function fill(key){
   const topic=topics.get(key)||'';
   const prefix=topic?'Assunto: '+topic+'\n\n':'';
   let content=message.value;
   if(previous&&content.startsWith(previous))content=content.slice(previous.length);
   message.value=prefix+content;
   previous=prefix;
 }
 const selected=new URLSearchParams(location.search).get('assunto');
 if(topics.has(selected)){assunto.value=selected;fill(selected);}
 assunto.addEventListener('change',()=>fill(assunto.value));
})();
