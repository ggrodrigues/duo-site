/* =========================================================================
   PRECISE · UI de referência do produto final (R3, linguagem DUO, 26/10/2026)
   O motor abaixo tem os três algoritmos básicos de visão (intensidade média,
   binarização + contagem de pixels, contagem de blobs). As imagens de exemplo
   são sintéticas, geradas aqui; com a webcam, o quadro é real. Todo número
   exibido é calculado sobre a imagem; nenhum é escrito à mão.
   ========================================================================= */
const W = 480, H = 300;
const ICON = {
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>',
  save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/></svg>',
  lapis:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
  more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/></svg>',
  panelL:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg>',
  panelR:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 12l5 5L20 6"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>',
  wait:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  file:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/></svg>',
  hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  wrench:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.8-.7-.7-2.8z"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 15l6-6 6 6"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>',
  menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  folder:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h6l2 2h10v11H3z"/></svg>',
  fwd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  max:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  min:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.9 8.3 2 12 2 12s4 7 10 7c1.7 0 3.2-.5 4.5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
};
// ícones da iconografia PRECISE v3 (26/10): traço em currentColor, detalhe em --ico-acc (laranja por padrão)
const KIT={
  configuracoes:'<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><path class="m" d="M18.929 9.130 L19.277 10.186 L21.159 10.385 L21.159 13.615 L19.277 13.814 L18.929 14.870 L18.429 15.863 L19.618 17.334 L17.334 19.618 L15.863 18.429 L14.870 18.929 L13.814 19.277 L13.615 21.159 L10.385 21.159 L10.186 19.277 L9.130 18.929 L8.137 18.429 L6.666 19.618 L4.382 17.334 L5.571 15.863 L5.071 14.870 L4.723 13.814 L2.841 13.615 L2.841 10.385 L4.723 10.186 L5.071 9.130 L5.571 8.137 L4.382 6.666 L6.666 4.382 L8.137 5.571 L9.130 5.071 L10.186 4.723 L10.385 2.841 L13.615 2.841 L13.814 4.723 L14.870 5.071 L15.863 5.571 L17.334 4.382 L19.618 6.666 L18.429 8.137 Z"/> <circle class="a" cx="12" cy="12" r="3"/></svg>',
  dispositivos:'<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><rect class="m" x="3" y="5" width="18" height="15" rx="2"/><path class="m" d="M7 5V3h4v2"/><circle class="m" cx="12" cy="12.5" r="4"/> <circle class="af" cx="12" cy="12.5" r="1.4"/></svg>',
  engenharia:'<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><path class="m" d="M14.5 3.4a5.5 5.5 0 0 0-6.9 7.3L3.9 16a2.8 2.8 0 0 0 4 4l5.3-3.7a5.5 5.5 0 0 0 7.3-6.9L16 13.8 10.2 8Z"/> <circle class="af" cx="6.1" cy="17.8" r="1.1"/></svg>',
  historico:'<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><path class="m" d="M3 4v5h5M3.4 8.2a9 9 0 1 1 .2 8.2"/> <path class="a" d="M12 7v5l3 2"/></svg>',
  inicio:'<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><path class="m" d="M3 10.5 12 3l9 7.5M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/> <circle class="af" cx="12" cy="14.5" r="1.5"/></svg>',
  producao:'<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><path class="m" d="M7 3h10l4 4v10l-4 4H7l-4-4V7Z"/> <path class="af a" d="M10 8.5 16 12l-6 3.5Z" stroke-width="1.4"/></svg>',
  programas:'<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><path class="m" d="M3 8V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8h18"/> <path class="a" d="M14 15.5 16 17.5 19 14.5"/></svg>',
};
// Salvar não existe na v3: desenhado no mesmo padrão (traço 1,8, cantos arredondados, detalhe laranja)
KIT.salvar='<svg viewBox="0 0 24 24" class="kico" aria-hidden="true"><path class="m" d="M5 4h11.2L20 7.8V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path class="m" d="M8 4v4h7V4"/><path class="a" d="M8 20v-5.5h8V20"/></svg>';
Object.assign(ICON,{ folder:KIT.programas, save:KIT.salvar });
Object.assign(ICON,{ home:KIT.inicio, file:KIT.programas, producao:KIT.producao, wrench:KIT.engenharia, hist:KIT.historico, cam:KIT.dispositivos, gear:KIT.configuracoes });

/* ---------------- imagens sintéticas ---------------- */
const CENARIOS = {
  ok:        { rot:'Peça boa',              verdade:'GOOD' },
  sem_t2:    { rot:'Sem terminal 2',        verdade:'BAD'  },
  t3_desl:   { rot:'Terminal 3 deslocado',  verdade:'BAD'  },
  sem_marca: { rot:'Sem marcação',          verdade:'BAD'  },
  pouca_luz: { rot:'Peça boa, pouca luz',   verdade:'GOOD' },
};
function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const TX = [110,190,270,350]; // x do terminal; largura 30, y 110..200
// limites dos exemplos, medidos sobre as cenas sintéticas (ver testes/ferramentas_basicas.js)
const INT_T4_MIN=100, LIM_MARCA=150;
function sintetizar(cen, seed){
  const d = new Uint8ClampedArray(W*H*4), r = rng(seed);
  const L = cen==='pouca_luz' ? 0.6 : 1;
  const jit = (r()-.5)*4;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    let c=[60,66,72];
    if(x>=60&&x<420&&y>=50&&y<250) c=[38,40,44];
    for(let i=0;i<4;i++){
      const x0=TX[i];
      if(x>=x0-2&&x<x0+32&&y>=108&&y<202) c=[18,18,20];
      const dx = (cen==='t3_desl'&&i===2)?16:0;
      const falta = cen==='sem_t2'&&i===1;
      if(!falta && x>=x0+dx+jit&&x<x0+dx+30+jit&&y>=110&&y<200){ const g=232-(y-110)*0.45; c=[g,g-4,g-16]; }
    }
    if(cen!=='sem_marca'){ const ddx=x-392, ddy=y-80; if(ddx*ddx+ddy*ddy<=100) c=[240,110,40]; }
    const n=(r()-.5)*20, k=(y*W+x)*4;
    d[k]=c[0]*L+n; d[k+1]=c[1]*L+n; d[k+2]=c[2]*L+n; d[k+3]=255;
  }
  return { largura:W, altura:H, dados:d };
}
/* canvas em memória na CPU (willReadFrequently): com o canvas acelerado, cada putImageData custava ~150 ms nesta máquina
   (04/11) e o quadro ao vivo cria vários por ciclo, o que travava a tela */
function paraCanvas(img){ const cv=document.createElement('canvas'); cv.width=W; cv.height=H; cv.getContext('2d',{willReadFrequently:true}).putImageData(new ImageData(img.dados,W,H),0,0); return cv; }

/* ---------------- motor (cópia de packages/vision) ---------------- */
function px(roi){ return { x0:Math.max(0,Math.round(roi.x*W)), y0:Math.max(0,Math.round(roi.y*H)), x1:Math.min(W,Math.round((roi.x+roi.w)*W)), y1:Math.min(H,Math.round((roi.y+roi.h)*H)) }; }
/* Área de trabalho (03/11/2026): o retângulo do quadro onde o programa trabalha; o resto da imagem fica de fora.
   Funciona como o domínio do HALCON (reduce_domain): as ROIs continuam em coordenadas do quadro inteiro, então mudar a
   área não desloca nenhuma ferramenta. Ferramenta que sai da área fica NOT RUN. A Engenharia e a Produção mostram só a
   área; o Histórico grava só a área; o dataset grava o quadro inteiro. Na câmera industrial, a mesma área vira a janela
   do sensor (AOI do GenICam: OffsetX, OffsetY, Width, Height). Fica em job.camera.area, em frações do quadro, como a ROI. */
const QUADRO={ x0:0, y0:0, w:W, h:H };
function areaPx(job=S.job){ const a=job?.camera?.area; if(!a) return null; const R=px(a); return { x0:R.x0, y0:R.y0, w:R.x1-R.x0, h:R.y1-R.y0 }; }
const vistaDe=job=>areaPx(job)||QUADRO;
function foraDaArea(t,job=S.job){ const A=areaPx(job); if(!A||!t.roi) return false; const R=px(t.roi); return R.x0<A.x0||R.y0<A.y0||R.x1>A.x0+A.w||R.y1>A.y0+A.h; }
/* canvas com a proporção da vista, dentro de uma caixa de cw × ch pixels */
function dimensionar(cv,v,cw,ch){ const e=Math.min(cw/v.w,ch/v.h), w=Math.round(v.w*e), h=Math.round(v.h*e); if(cv.width!==w) cv.width=w; if(cv.height!==h) cv.height=h; }
/* Três algoritmos básicos de visão (decisão de 01/11/2026). Cada um em passos que dá para refazer à mão:
   1. Intensidade média        canal → média dos pixels da ROI (0 a 255) → aprova se min ≤ média ≤ max
   2. Binarização + contagem    canal → pixel > limiar vira branco → % branco = brancos ÷ pixels → aprova na faixa
   3. Contagem de blobs         binarização → junta brancos vizinhos (8 vizinhos) → descarta área < mínima → conta */
const CANAIS={ cinza:'Cinza', r:'Vermelho (R)', g:'Verde (G)', b:'Azul (B)', rg:'R − G', h:'Matiz (H)', s:'Saturação (S)', pers:'Personalizado (pesos de R, G e B)' };
const GRUPOS_CANAL=[['Básicos',['cinza','r','g','b']],['Avançados',['rg','h','s','pers']]];
const TIPOS={
  intensidade:{ nome:'Intensidade média', curto:'Intensidade', pergunta:'Quão clara está a região?', unidade:'nível de 0 a 255' },
  binarizacao:{ nome:'Binarização + contagem de pixels', curto:'Binarização', pergunta:'Quanto da região passa do limiar?', unidade:'% de pixels brancos' },
  blobs:{ nome:'Contagem de blobs', curto:'Blobs', pergunta:'Quantos objetos separados há na região?', unidade:'objetos' },
  modelo:{ nome:'Comparação com modelo', curto:'Modelo', pergunta:'A forma da peça boa está aqui, e onde?', unidade:'semelhança de 0 a 100% e deslocamento em px' },
  diferenca:{ nome:'Diferença com imagem de referência', curto:'Diferença', pergunta:'O que mudou em relação à peça boa?', unidade:'% de pixels diferentes' },
};
// cinza = 0,299·R + 0,587·G + 0,114·B (pesos do olho humano, padrão ITU-R BT.601)
/* canal personalizado: valor = pR·R + pG·G + pB·B + soma, limitado a 0…255 */
/* matiz (H): 0–360° levado para 0–255; vermelho fica nas duas pontas (0 e 255). Saturação (S) = (máx − mín) ÷ máx · 255 */
function matiz(r,g,b){ const mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn; if(!d) return 0; let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; h*=60; if(h<0) h+=360; return h*255/360; }
function valorRGB(r,g,b,canal){ if(typeof canal==='object') return Math.min(255,Math.max(0,canal.r*r+canal.g*g+canal.b*b+canal.k)); if(canal==='h') return matiz(r,g,b); if(canal==='s'){ const mx=Math.max(r,g,b); return mx?(mx-Math.min(r,g,b))/mx*255:0; } return canal==='r'?r:canal==='g'?g:canal==='b'?b:canal==='rg'?Math.max(0,r-g):0.299*r+0.587*g+0.114*b; }
function valorCanal(d,k,canal){ return valorRGB(d[k],d[k+1],d[k+2],canal); }
function canalDe(t){ return t.p.canal==='pers'?{ r:t.p.mixR??0.299, g:t.p.mixG??0.587, b:t.p.mixB??0.114, k:t.p.mixK??0 }:t.p.canal; }
/* ao escolher Personalizado pela primeira vez, os pesos partem do canal que estava escolhido */
const PESOS={ cinza:[0.299,0.587,0.114], r:[1,0,0], g:[0,1,0], b:[0,0,1], rg:[1,-1,0] };
const ehCinza=t=>t.p.mixR===PESOS.cinza[0]&&t.p.mixG===PESOS.cinza[1]&&t.p.mixB===PESOS.cinza[2]&&!t.p.mixK;
function iniciarMistura(t){ if(t.p.mixR!==undefined) return; const w=PESOS[t.p.canal]||PESOS.cinza; t.p.mixR=w[0]; t.p.mixG=w[1]; t.p.mixB=w[2]; t.p.mixK=0; }
/* Separação de cor (02/11/2026).
   Os pixels da ROI viram dois grupos pelo Otsu na projeção v = w·(R, G, B), sem o limite de 0 a 255.
   Separação = (m1 − m0) ÷ √((s0² + s1²) ÷ 2): distância entre os centros dos grupos, em desvios-padrão (σ).
   Com grupos em forma de sino, a fração de pixels do lado errado do corte é cerca de Φ(−sep ÷ 2):
   4 σ → 2,3%, 6 σ → 0,13%. Uma cor só, cortada ao meio, já mede de 2,7 a 3,5 σ (o corte divide o ruído): abaixo de 4 σ não há separação real. */
function amostraRGB(img,t,max=20000){ const {x0,y0,x1,y1}=px(t.roi), n=Math.max(0,x1-x0)*Math.max(0,y1-y0); if(!n) return null; const st=Math.max(1,Math.ceil(Math.sqrt(n/max))), d=img.dados, L=[];
  for(let y=y0;y<y1;y+=st) for(let x=x0;x<x1;x+=st){ const k=(y*W+x)*4; L.push(d[k],d[k+1],d[k+2]); } return Float64Array.from(L); }
function projetar(X,w){ const n=X.length/3, p=new Float64Array(n); for(let i=0;i<n;i++) p[i]=w[0]*X[3*i]+w[1]*X[3*i+1]+w[2]*X[3*i+2]; return p; }
function doisGrupos(p){ let mn=Infinity, mx=-Infinity; for(let i=0;i<p.length;i++){ if(p[i]<mn) mn=p[i]; if(p[i]>mx) mx=p[i]; } if(!(mx-mn>1e-6)) return null;
  const h=new Uint32Array(256), b=new Uint8Array(p.length); for(let i=0;i<p.length;i++){ b[i]=Math.min(255,Math.floor((p[i]-mn)/(mx-mn)*256)); h[b[i]]++; }
  const lim=otsu(h,p.length), g=new Uint8Array(p.length); let n1=0; for(let i=0;i<p.length;i++){ g[i]=b[i]>lim?1:0; n1+=g[i]; } return n1&&n1<p.length?g:null; }
function sepGrupos(p,g,piso=0){ const s=[0,0], q=[0,0], n=[0,0]; for(let i=0;i<p.length;i++){ const c=g[i]; s[c]+=p[i]; q[c]+=p[i]*p[i]; n[c]++; }
  const m0=s[0]/n[0], m1=s[1]/n[1], v0=Math.max(0,q[0]/n[0]-m0*m0), v1=Math.max(0,q[1]/n[1]-m1*m1); return { m0, m1, sep:Math.abs(m1-m0)/Math.sqrt(Math.max(1e-6,(v0+v1)/2+piso)) }; }
const pesosLin=t=>t.p.canal==='pers'?[t.p.mixR??0.299,t.p.mixG??0.587,t.p.mixB??0.114]:(PESOS[t.p.canal]||PESOS.cinza);
/* separação com o mesmo piso de ruído do Maximizar (25 por canal, escalado pelos pesos): assim o número que a tela mostra é o que o botão maximiza */
function separacao(img,t){ const X=amostraRGB(img,t); if(!X) return null; const w=pesosLin(t), p=projetar(X,w), g=doisGrupos(p); return g?sepGrupos(p,g,25*(w[0]*w[0]+w[1]*w[1]+w[2]*w[2])).sep:null; }
const fmtSep=v=>v==null?'—':v.toFixed(1).replace('.',',')+' σ';
const estSep=v=>v==null?'\u00a0':v<4?'fraca':v<=6?'boa':'ótima';
const sepHTML=v=>`<span class="v">${fmtSep(v)}</span><small>${estSep(v)}</small>`;
function inv3(m){ const [a,b,c,d,e,f,g,h,i]=m, A=e*i-f*h, B=c*h-b*i, C=b*f-c*e, D=f*g-d*i, E=a*i-c*g, F=c*d-a*f, G=d*h-e*g, Hh=b*g-a*h, I=a*e-b*d, det=a*A+b*D+c*G;
  return Math.abs(det)<1e-12?null:[A,B,C,D,E,F,G,Hh,I].map(v=>v/det); }
/* Fisher (LDA): a direção w = Sw⁻¹·(μ1 − μ0) é a que dá a maior razão (m1 − m0)² ÷ (s0² + s1²) entre os dois grupos.
   Piso de ruído: a variância de cada canal ganha 25 (5 níveis de desvio). Sem o piso, uma imagem com pouco ruído numa
   combinação de canais dava separação alta com pouco contraste real, que não aguenta mudança de luz (achado de 02/11). */
function fisher(X,g){ const n=X.length/3, mu=[[0,0,0],[0,0,0]], c=[0,0];
  for(let i=0;i<n;i++){ const k=g[i]; c[k]++; for(let j=0;j<3;j++) mu[k][j]+=X[3*i+j]; } mu.forEach((m,k)=>{ for(let j=0;j<3;j++) m[j]/=c[k]; });
  const S=new Array(9).fill(0); for(let i=0;i<n;i++){ const m=mu[g[i]], v=[X[3*i]-m[0],X[3*i+1]-m[1],X[3*i+2]-m[2]]; for(let r=0;r<3;r++) for(let q=0;q<3;q++) S[r*3+q]+=v[r]*v[q]; }
  for(let j=0;j<9;j++) S[j]/=n; S[0]+=25; S[4]+=25; S[8]+=25;
  const Si=inv3(S); if(!Si) return null; const dm=[mu[1][0]-mu[0][0],mu[1][1]-mu[0][1],mu[1][2]-mu[0][2]];
  const w=[0,1,2].map(r=>Si[r*3]*dm[0]+Si[r*3+1]*dm[1]+Si[r*3+2]*dm[2]), nw=Math.hypot(...w); return nw>1e-12?w.map(v=>v/nw):null; }
/* Maximizar separação: parte de vários canais (cinza, R, G, B, R − G, G − B, B − R, a mistura atual e a direção de maior variação),
   repete Otsu → Fisher até os grupos pararem de mudar e fica com a direção de maior separação.
   Depois estica: o centro de um grupo vai para 0 e o do outro para 255, dentro dos limites (pesos ±4, soma ±510).
   O grupo que já era claro no canal atual continua claro. */
/* fração dos pixels da ROI perto dos extremos (≤ 25 ou ≥ 230) no canal da ferramenta */
function extremos(img,t){ const {x0,y0,x1,y1}=px(t.roi), d=img.dados, cn=canalDe(t); let a=0, n=0; for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const v=valorCanal(d,(y*W+x)*4,cn); n++; if(v<=25||v>=230) a++; } return n?a/n:0; }
/* o que o Maximizar e o Restaurar cinza mudam fica guardado, e o Desfazer devolve (revisão do painel, 03/11) */
/* guarda o estado de antes da PRIMEIRA mudança (entrar no Personalizado, Maximizar, Restaurar cinza); as seguintes só trocam o nome da ação */
function guardarMix(t,acao){ S.mixAntes=S.mixAntes||{}; const a=S.mixAntes[t.id]; if(a){ a.acao=acao; return; } S.mixAntes[t.id]={ acao, p:{ canal:t.p.canal, mixR:t.p.mixR, mixG:t.p.mixG, mixB:t.p.mixB, mixK:t.p.mixK, limiar:t.p.limiar } }; }
function separacaoGuiada(t){ const A=t.p.amostras; if(!A?.b||!A?.p) return null; const b=deB64(A.b.rgb), q=deB64(A.p.rgb), X=new Float64Array(b.length+q.length), g=new Uint8Array((b.length+q.length)/3);
  X.set(b,0); X.set(q,b.length); for(let i=0;i<b.length/3;i++) g[i]=1;
  const w=fisher(X,g); if(!w) return null; let r=sepGrupos(projetar(X,w),g); const ww=r.m1<r.m0?w.map(v=>-v):w; r=sepGrupos(projetar(X,ww),g);
  return esticar(ww,r.m0,r.m1,sepGrupos(projetar(X,ww),g,25).sep); }
/* estica a projeção: o centro do grupo escuro vai para perto de 0 e o do claro para perto de 255, dentro dos limites */
function esticar(w,m0,m1,sep){ const lo=Math.min(m0,m1), hi=Math.max(m0,m1), pm=(lo+hi)/2, mw=Math.max(...w.map(Math.abs));
  let k=255/Math.max(1e-6,hi-lo); k=Math.min(k,4/mw); if(pm>0) k=Math.min(k,637.5/pm); else if(pm<0) k=Math.min(k,382.5/-pm);
  return { w:w.map(v=>Math.round(v*k*1000)/1000), k:Math.round(127.5-k*pm), sep }; }
function maximizarSeparacao(img,t){ const gu=separacaoGuiada(t); if(gu) return { ...gu, guiado:true }; const X=amostraRGB(img,t); if(!X||X.length<30) return null; const n=X.length/3;
  const m=[0,1,2].map(j=>{ let s=0; for(let i=0;i<n;i++) s+=X[3*i+j]; return s/n; }), C=new Array(9).fill(0);
  for(let i=0;i<n;i++){ const v=[X[3*i]-m[0],X[3*i+1]-m[1],X[3*i+2]-m[2]]; for(let r=0;r<3;r++) for(let q=0;q<3;q++) C[r*3+q]+=v[r]*v[q]; }
  let pc=[1,1,1]; for(let k=0;k<30;k++){ const v=[0,1,2].map(r=>C[r*3]*pc[0]+C[r*3+1]*pc[1]+C[r*3+2]*pc[2]), nv=Math.hypot(...v); if(nv<1e-12) break; pc=v.map(x=>x/nv); }
  const inicios=[[0.299,0.587,0.114],[1,0,0],[0,1,0],[0,0,1],[1,-1,0],[0,1,-1],[-1,0,1],pesosLin(t),pc];
  let melhor=null;
  for(const w0 of inicios){ const n0=Math.hypot(...w0); if(n0<1e-9) continue; let w=w0.map(v=>v/n0), g=doisGrupos(projetar(X,w)); if(!g) continue;
    for(let it=0;it<8;it++){ const wn=fisher(X,g); if(!wn) break; const gn=doisGrupos(projetar(X,wn)); if(!gn) break; let igual=true; for(let i=0;i<n;i++) if(gn[i]!==g[i]){ igual=false; break; } w=wn; g=gn; if(igual) break; }
    const r=sepGrupos(projetar(X,w),g,25); if(!melhor||r.sep>melhor.sep) melhor={ w, g, sep:r.sep }; }
  if(!melhor) return null;
  let w=melhor.w; const g=melhor.g, atual=projetar(X,pesosLin(t)); let a0=0,a1=0,c0=0,c1=0; for(let i=0;i<n;i++){ if(g[i]){ a1+=atual[i]; c1++; } else { a0+=atual[i]; c0++; } }
  let r=sepGrupos(projetar(X,w),g); if((r.m1-r.m0)*(a1/c1-a0/c0)<0){ w=w.map(v=>-v); r=sepGrupos(projetar(X,w),g); }
  const lo=Math.min(r.m0,r.m1), hi=Math.max(r.m0,r.m1), pm=(lo+hi)/2, mw=Math.max(...w.map(Math.abs));
  let k=255/Math.max(1e-6,hi-lo); k=Math.min(k,4/mw); if(pm>0) k=Math.min(k,637.5/pm); else if(pm<0) k=Math.min(k,382.5/-pm);
  return { w:w.map(v=>Math.round(v*k*1000)/1000), k:Math.round(127.5-k*pm), sep:melhor.sep }; }
/* referência ensinada (Modelo e Diferença): recorte RGB da ROI numa imagem da peça boa, em base64 no .pjob */
function paraB64(u8){ let s=''; for(let i=0;i<u8.length;i+=0x8000) s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000)); return btoa(s); }
function deB64(b64){ const s=atob(b64), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; }
function refDe(img,roi){ const {x0,y0,x1,y1}=px(roi), w=x1-x0, h=y1-y0; if(w<=0||h<=0) return null; const rgb=new Uint8Array(w*h*3), d=img.dados;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const k=((y0+y)*W+x0+x)*4, j=(y*w+x)*3; rgb[j]=d[k]; rgb[j+1]=d[k+1]; rgb[j+2]=d[k+2]; }
  const b64=paraB64(rgb); return { id:hash(b64+w+'x'+h), w, h, rgb:b64, quando:new Date().toLocaleDateString('pt-BR').slice(0,5)+' '+new Date().toLocaleTimeString('pt-BR').slice(0,5) }; }
const cacheRef=new Map();
function refRGB(ref){ if(!ref) return null; if(!cacheRef.has(ref.id)){ if(cacheRef.size>30) cacheRef.clear(); cacheRef.set(ref.id,deB64(ref.rgb)); } return cacheRef.get(ref.id); }
function refServe(t){ const r=t.p.ref; if(!r) return false; const {x0,y0,x1,y1}=px(t.roi); return x1-x0===r.w&&y1-y0===r.h; }
/* Comparação com modelo: correlação normalizada (NCC) entre o modelo e a imagem em cada posição da busca.
   NCC = Σ(a−ā)(b−b̄) ÷ √(Σ(a−ā)² · Σ(b−b̄)²), de −1 a 1; brilho e contraste diferentes não mudam o valor.
   Busca grossa de 2 em 2 px, depois refinamento de 1 em 1 px em volta do melhor ponto. */
const cacheModelo=new WeakMap();
function compararModelo(img,t){ const chave=JSON.stringify([t.p.ref.id,t.roi,canalDe(t),Math.round(t.p.margem)]); let porImg=cacheModelo.get(img); if(!porImg){ porImg=new Map(); cacheModelo.set(img,porImg); }
  if(!porImg.has(chave)){ if(porImg.size>20) porImg.clear(); porImg.set(chave,compararModeloSemCache(img,t)); } return porImg.get(chave); }
function compararModeloSemCache(img,t){ const ref=t.p.ref, rgb=refRGB(ref), tw=ref.w, th=ref.h, d=img.dados, canal=canalDe(t), m=Math.round(t.p.margem);
  const T=new Float32Array(tw*th); for(let i=0;i<tw*th;i++) T[i]=valorRGB(rgb[i*3],rgb[i*3+1],rgb[i*3+2],canal);
  const {x0,y0}=px(t.roi);
  const ncc=(ox,oy,st)=>{ if(ox<0||oy<0||ox+tw>W||oy+th>H) return -1; let n=0,sa=0,sb=0,saa=0,sbb=0,sab=0;
    for(let y=0;y<th;y+=st) for(let x=0;x<tw;x+=st){ const a=T[y*tw+x], b=valorCanal(d,((oy+y)*W+ox+x)*4,canal); n++; sa+=a; sb+=b; saa+=a*a; sbb+=b*b; sab+=a*b; }
    const va=saa-sa*sa/n, vb=sbb-sb*sb/n; if(va<1e-6||vb<1e-6) return 0; return (sab-sa*sb/n)/Math.sqrt(va*vb); };
  /* custo limitado: grade grossa de no máximo 21 × 21 posições, com amostra de cerca de 1.500 pixels do modelo;
     depois refina em volta do melhor ponto; o último estágio usa todos os pixels em ±1 px */
  const g=Math.max(1,Math.ceil(m/10)), st=Math.max(1,Math.ceil(Math.sqrt(tw*th/1500))), lado=[];
  for(let v=-m;v<=m;v+=g) lado.push(v); if(lado[lado.length-1]!==m) lado.push(m);
  const vals=new Float32Array(lado.length*lado.length); let bx=0, by=0, best=-2;
  lado.forEach((dy,j)=>lado.forEach((dx,i)=>{ const v=ncc(x0+dx,y0+dy,st); vals[j*lado.length+i]=v; if(v>best){ best=v; bx=dx; by=dy; } }));
  if(g>1){ let b2=-2, nx=bx, ny=by; for(let dy=by-g;dy<=by+g;dy++) for(let dx=bx-g;dx<=bx+g;dx++){ if(Math.abs(dx)>m||Math.abs(dy)>m) continue; const v=ncc(x0+dx,y0+dy,st); if(v>b2){ b2=v; nx=dx; ny=dy; } } bx=nx; by=ny; }
  let fx=bx, fy=by, fb=-2; for(let dy=by-1;dy<=by+1;dy++) for(let dx=bx-1;dx<=bx+1;dx++){ if(Math.abs(dx)>m||Math.abs(dy)>m) continue; const v=ncc(x0+dx,y0+dy,1); if(v>fb){ fb=v; fx=dx; fy=dy; } }
  return { sem:Math.max(0,fb)*100, dx:fx, dy:fy, desl:Math.hypot(fx,fy), tw, th, mapa:{ n:lado.length, lado, vals:Array.from(vals,v=>Math.round(v*1000)/1000) } }; }
/* Passos da ROI para Binarização e Blobs, na ordem:
   canal → (opcional) filtro de ruído (mediana ou média, 3×3 a 9×9) → limiar fixo ou (opcional) Otsu → (opcional) abertura 3×3 → (opcional) fechamento 3×3.
   O resultado fica guardado por imagem e por configuração: avaliar, histograma e o filtro da ROI usam a mesma conta. */
function mediana9(b){ for(let i=1;i<9;i++){ const v=b[i]; let j=i-1; while(j>=0&&b[j]>v){ b[j+1]=b[j]; j--; } b[j+1]=v; } return b[4]; }
/* filtro de ruído (Fase B, 04/11): Nenhum, Mediana ou Média, com janela de 3×3 a 9×9. A janela que passa da borda da ROI
   lê os pixels da imagem em volta (e repete a borda da imagem). Mediana por histograma deslizante: a janela anda um pixel,
   sai uma coluna e entra outra; a mediana é o valor onde a contagem passa da metade. Média pela imagem integral. */
const filtroDe=t=>({ tipo:t.p.filtro!==undefined?t.p.filtro:(t.p.mediana?'mediana':null), tam:t.p.filtroTam||3 });
function filtrarROI(img,t,f){ const {x0,y0,x1,y1}=px(t.roi), w=Math.max(0,x1-x0), h=Math.max(0,y1-y0), d=img.dados, cn=canalDe(t), r=(f.tam-1)>>1, pw=w+2*r, ph=h+2*r, P=new Float32Array(pw*ph), o=new Float32Array(w*h);
  for(let y=0;y<ph;y++){ const yy=Math.min(H-1,Math.max(0,y0+y-r)); for(let x=0;x<pw;x++){ const xx=Math.min(W-1,Math.max(0,x0+x-r)); P[y*pw+x]=valorCanal(d,(yy*W+xx)*4,cn); } }
  if(f.tipo==='media'){ const I=new Float64Array((pw+1)*(ph+1)); for(let y=0;y<ph;y++){ let a=0; for(let x=0;x<pw;x++){ a+=P[y*pw+x]; I[(y+1)*(pw+1)+x+1]=I[y*(pw+1)+x+1]+a; } }
    const n=f.tam*f.tam; for(let y=0;y<h;y++) for(let x=0;x<w;x++) o[y*w+x]=(I[(y+f.tam)*(pw+1)+x+f.tam]-I[y*(pw+1)+x+f.tam]-I[(y+f.tam)*(pw+1)+x]+I[y*(pw+1)+x])/n; return { v:o, w, h, x0, y0 }; }
  const q=new Uint8Array(pw*ph); for(let i=0;i<q.length;i++){ const v=Math.round(P[i]); q[i]=v<0?0:v>255?255:v; } const meio=(f.tam*f.tam+1)>>1, hist=new Uint16Array(256);
  for(let y=0;y<h;y++){ hist.fill(0); for(let j=0;j<f.tam;j++) for(let i=0;i<f.tam;i++) hist[q[(y+j)*pw+i]]++;
    for(let x=0;x<w;x++){ let c=0, m=0; while((c+=hist[m])<meio) m++; o[y*w+x]=m; if(x+1<w) for(let j=0;j<f.tam;j++){ hist[q[(y+j)*pw+x]]--; hist[q[(y+j)*pw+x+f.tam]]++; } } }
  return { v:o, w, h, x0, y0 }; }
function valoresROI(img,t,filtro){ const {x0,y0,x1,y1}=px(t.roi), w=Math.max(0,x1-x0), h=Math.max(0,y1-y0), d=img.dados, v=new Float32Array(w*h), cn=canalDe(t);
  const f=filtro===true?{ tipo:'mediana', tam:3 }:filtro||null; if(t.tipo!=='diferenca'&&f?.tipo) return filtrarROI(img,t,f);
  if(t.tipo==='diferenca'){ if(!refServe(t)) return { v, w, h, x0, y0 }; const rgb=refRGB(t.p.ref);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x, j=i*3; v[i]=Math.abs(valorCanal(d,((y0+y)*W+x0+x)*4,cn)-valorRGB(rgb[j],rgb[j+1],rgb[j+2],cn)); }
    return { v, w, h, x0, y0 }; }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) v[y*w+x]=valorCanal(d,((y0+y)*W+x0+x)*4,cn);
  return { v, w, h, x0, y0 }; }
function histDe(v){ const h=new Uint32Array(256); for(let i=0;i<v.length;i++) h[Math.min(255,Math.max(0,Math.round(v[i])))]++; return h; }
/* Otsu (1979): testa os 256 cortes e fica com o que deixa os dois grupos (≤ corte e > corte) mais separados,
   isto é, com a maior variância entre os grupos: wB·wF·(médiaB − médiaF)² */
function otsu(hist,total){ let soma=0; for(let i=0;i<256;i++) soma+=i*hist[i]; let sB=0, wB=0, melhor=-1, lim=128, fim=128;
  for(let i=0;i<256;i++){ wB+=hist[i]; if(!wB) continue; const wF=total-wB; if(!wF) break; sB+=i*hist[i]; const mB=sB/wB, mF=(soma-sB)/wF, entre=wB*wF*(mB-mF)*(mB-mF); if(entre>melhor*(1+1e-12)){ melhor=entre; lim=i; fim=i; } else if(entre>=melhor*(1-1e-12)) fim=i; }
  return Math.round((lim+fim)/2); } /* empate (nenhum pixel entre os grupos): fica no meio da faixa empatada, com a mesma folga para os dois lados */
/* morfologia 3×3: dilatação = branco se algum dos 9 é branco; erosão = branco só se os 9 são brancos (borda da ROI repete o pixel da borda) */
function morf(m,w,h,dilatar){ const o=new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let r=dilatar?0:1;
    for(let dy=-1;dy<=1&&(dilatar?!r:r);dy++) for(let dx=-1;dx<=1;dx++){ const val=m[Math.min(h-1,Math.max(0,y+dy))*w+Math.min(w-1,Math.max(0,x+dx))]; if(dilatar&&val){ r=1; break; } if(!dilatar&&!val){ r=0; break; } }
    o[y*w+x]=r; } return o; }
const cacheMasc=new WeakMap();
function mascaraROI(img,t){ const chave=JSON.stringify([t.tipo,t.p.ref?.id,t.roi,canalDe(t),filtroDe(t),!!t.p.otsu,t.p.limiar,!!t.p.inverter,!!t.p.abertura,!!t.p.fechamento]);
  let porImg=cacheMasc.get(img); if(!porImg){ porImg=new Map(); cacheMasc.set(img,porImg); } if(porImg.has(chave)) return porImg.get(chave);
  const r=valoresROI(img,t,filtroDe(t)), hist=histDe(r.v), limiar=t.p.otsu?otsu(hist,r.v.length):t.p.limiar, p={ ...t.p, limiar };
  let m=new Uint8Array(r.w*r.h); for(let i=0;i<m.length;i++) m[i]=ehBranco(Math.round(r.v[i]),p)?1:0;
  if(t.p.abertura) m=morf(morf(m,r.w,r.h,false),r.w,r.h,true);
  if(t.p.fechamento) m=morf(morf(m,r.w,r.h,true),r.w,r.h,false);
  const out={ ...r, hist, limiar, m }; if(porImg.size>40) porImg.clear(); porImg.set(chave,out); return out; }
function limiarAtual(t){ if(!t.p.otsu) return t.p.limiar; const it=imagemTrab(S.src); return it?mascaraROI(it.img,t).limiar:t.p.limiar; }
function ehBranco(v,p){ return p.inverter? v<=p.limiar : v>p.limiar; }
const milhar=n=>Math.round(n).toLocaleString('pt-BR');
function fmtMedida(t,v){ if(v===undefined||v===null) return '—'; if(t.tipo==='intensidade') return String(Math.round(v)); if(t.tipo==='binarizacao'||t.tipo==='diferenca'||t.tipo==='modelo') return v.toFixed(1).replace('.',',')+'%'; return String(v); }
function fmtFaixa(t){ return `${fmtMedida(t,t.p.min)} a ${fmtMedida(t,t.p.max)}`; }
/* rotulagem de blobs: varre a máscara binária; cada pixel branco ainda sem rótulo abre um blob novo,
   que cresce pelos 8 vizinhos brancos (pilha); guarda área (pixels) e retângulo de cada blob */
/* preencher furos: o preto que não se liga à borda da ROI (4 vizinhos) vira branco */
function preencherFuros(m,w,h){ const fora=new Uint8Array(w*h), pilha=new Int32Array(w*h); let topo=0; const pega=i=>{ if(!m[i]&&!fora[i]){ fora[i]=1; pilha[topo++]=i; } };
  for(let x=0;x<w;x++){ pega(x); pega((h-1)*w+x); } for(let y=0;y<h;y++){ pega(y*w); pega(y*w+w-1); }
  while(topo){ const j=pilha[--topo], x=j%w, y=(j/w)|0; if(x>0) pega(j-1); if(x<w-1) pega(j+1); if(y>0) pega(j-w); if(y<h-1) pega(j+w); }
  const o=new Uint8Array(w*h); for(let i=0;i<w*h;i++) o[i]=m[i]||!fora[i]?1:0; return o; }
function rotularBlobs(img,t){ const {x0,y0,x1,y1}=px(t.roi), w=x1-x0, h=y1-y0, d=img.dados; if(w<=0||h<=0) return { blobs:[], todos:[], rot:null, w:0, h:0 };
  let m=mascaraROI(img,t).m; if(t.p.furos) m=preencherFuros(m,w,h);
  const rot=new Int32Array(w*h), pilha=new Int32Array(w*h), todos=[]; let n=0;
  for(let i=0;i<w*h;i++){ if(!m[i]||rot[i]) continue; n++; let topo=0; pilha[topo++]=i; rot[i]=n; let area=0, bx0=w, by0=h, bx1=0, by1=0, toca=false;
    while(topo){ const j=pilha[--topo], x=j%w, y=(j/w)|0; area++; if(x===0||y===0||x===w-1||y===h-1) toca=true; if(x<bx0) bx0=x; if(y<by0) by0=y; if(x>bx1) bx1=x; if(y>by1) by1=y;
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=w||yy>=h) continue; const q=yy*w+xx; if(m[q]&&!rot[q]){ rot[q]=n; pilha[topo++]=q; } } }
    todos.push({ n, area, toca, x0:x0+bx0, y0:y0+by0, x1:x0+bx1+1, y1:y0+by1+1 }); }
  const blobs=todos.filter(b=>b.area>=t.p.areaMin&&!(t.p.areaMax>0&&b.area>t.p.areaMax)&&!(t.p.semBorda&&b.toca)).sort((a,b)=>a.x0-b.x0||a.y0-b.y0); return { blobs, todos, rot, w, h }; }
function histograma(img,t){ return t.tipo==='intensidade'?histDe(valoresROI(img,t,false).v):mascaraROI(img,t).hist; }
/* ---------------- Localizar (fixture) com rotação · 03/11/2026 ----------------
   Ensinar: recorte da ROI do modelo numa imagem de referência; a pose de referência é o pixel-âncora do modelo
   (centro inteiro da ROI) com ângulo 0.
   Achar: correlação normalizada (NCC) do modelo girado, em três passadas:
     1. imagem e modelo reduzidos 4× (média de 4 × 4 px): posições de 1 em 1 px reduzido, ângulos de 2 em 2°;
     2. escala cheia em volta do melhor: ±3 px e ±2° de 0,5 em 0,5°;
     3. escala cheia: ±1 px e ±0,5° de 0,25 em 0,25°.
   Tudo dentro de ±deslocamento máximo e ±ângulo máximo. Score = NCC × 100 (brilho e contraste não mudam o score).
   Alinhar: cada pixel p da imagem alinhada vem do ponto q = a + R(θ)·(p − a0) da imagem original (bilinear), como o
   affine_trans_image do HALCON depois do find_shape_model. As ferramentas trabalham sempre com a peça na posição de
   referência, e qualquer ferramenta nova ganha o alinhamento sem código próprio. */
const LOC_PADRAO=()=>({ ativo:false, roi:null, ref:null, scoreMin:70, deslMax:30, angMax:15 });
function locDe(job=S.job){ const L=job?.localizar; return L&&typeof L==='object'?L:LOC_PADRAO(); }
function locServe(L){ if(!L.ref||!L.roi) return false; const R=px(L.roi); return R.x1-R.x0===L.ref.w&&R.y1-R.y0===L.ref.h; }
const ancora=M=>({ x:Math.floor((M.w-1)/2), y:Math.floor((M.h-1)/2) });
function ancoraRef(L){ const R=px(L.roi), a=ancora(L.ref); return { x:R.x0+a.x, y:R.y0+a.y }; }
const cacheCinza=new WeakMap();
function cinzaDe(img){ let g=cacheCinza.get(img); if(g) return g; const d=img.dados; g=new Float32Array(W*H); for(let i=0;i<W*H;i++){ const k=i*4; g[i]=0.299*d[k]+0.587*d[k+1]+0.114*d[k+2]; } cacheCinza.set(img,g); return g; }
function reduzir4(g,w,h){ const w4=Math.floor(w/4), h4=Math.floor(h/4), o=new Float32Array(w4*h4); for(let y=0;y<h4;y++) for(let x=0;x<w4;x++){ let s=0; for(let j=0;j<4;j++) for(let i=0;i<4;i++) s+=g[(y*4+j)*w+x*4+i]; o[y*w4+x]=s/16; } return { g:o, w:w4, h:h4 }; }
const cacheModeloLoc=new Map(), cacheRed=new WeakMap();
function modeloLoc(ref){ if(cacheModeloLoc.has(ref.id)) return cacheModeloLoc.get(ref.id); const rgb=refRGB(ref), g=new Float32Array(ref.w*ref.h); for(let i=0;i<g.length;i++) g[i]=0.299*rgb[i*3]+0.587*rgb[i*3+1]+0.114*rgb[i*3+2];
  const m={ cheio:{ g, w:ref.w, h:ref.h }, red:reduzir4(g,ref.w,ref.h), giros:new Map() }; if(cacheModeloLoc.size>10) cacheModeloLoc.clear(); cacheModeloLoc.set(ref.id,m); return m; }
/* pontos do modelo girado em volta da âncora: deslocamento inteiro de cada pixel e o valor dele (até ~maxPts pontos) */
function pontosGirados(M,graus,maxPts,cache){ const ch=graus+':'+maxPts; if(cache&&cache.has(ch)) return cache.get(ch);
  const st=Math.max(1,Math.ceil(Math.sqrt(M.w*M.h/maxPts))), r=graus*Math.PI/180, c=Math.cos(r), s=Math.sin(r), a=ancora(M), ox=[], oy=[], v=[];
  const fx=[], fy=[];
  for(let y=0;y<M.h;y+=st) for(let x=0;x<M.w;x+=st){ const u=x-a.x, w=y-a.y; fx.push(c*u-s*w); fy.push(s*u+c*w); ox.push(Math.round(c*u-s*w)); oy.push(Math.round(s*u+c*w)); v.push(M.g[y*M.w+x]); }
  const P={ ox:Int16Array.from(ox), oy:Int16Array.from(oy), fx:Float32Array.from(fx), fy:Float32Array.from(fy), v:Float32Array.from(v) }; if(cache){ if(cache.size>400) cache.clear(); cache.set(ch,P); } return P; }
function nccEm(g,iw,ih,P,cx,cy){ let n=0, sa=0, saa=0, sb=0, sbb=0, sab=0; const N=P.v.length;
  for(let i=0;i<N;i++){ const x=cx+P.ox[i], y=cy+P.oy[i]; if(x<0||y<0||x>=iw||y>=ih) continue; const a=P.v[i], b=g[y*iw+x]; n++; sa+=a; saa+=a*a; sb+=b; sbb+=b*b; sab+=a*b; }
  if(n<N*0.8) return -1; const va=saa-sa*sa/n, vb=sbb-sb*sb/n; if(va<1e-6||vb<1e-6) return 0; return (sab-sa*sb/n)/Math.sqrt(va*vb); }
/* NCC com leitura bilinear da imagem: aceita posição fracionária e não arredonda o modelo girado (o arredondamento
   deixava o pico do ângulo achatado e a resposta pulava 1° com o ruído) */
function nccBil(g,iw,ih,P,cx,cy){ let n=0, sa=0, saa=0, sb=0, sbb=0, sab=0; const N=P.v.length;
  for(let i=0;i<N;i++){ const x=cx+P.fx[i], y=cy+P.fy[i]; if(x<0||y<0||x>=iw-1||y>=ih-1) continue; const x0=x|0, y0=y|0, ax=x-x0, ay=y-y0, k=y0*iw+x0;
    const b=(g[k]*(1-ax)+g[k+1]*ax)*(1-ay)+(g[k+iw]*(1-ax)+g[k+iw+1]*ax)*ay, a=P.v[i]; n++; sa+=a; saa+=a*a; sb+=b; sbb+=b*b; sab+=a*b; }
  if(n<N*0.8) return -1; const va=saa-sa*sa/n, vb=sbb-sb*sb/n; if(va<1e-6||vb<1e-6) return 0; return (sab-sa*sb/n)/Math.sqrt(va*vb); }
/* Localizar (04/11, versão 2): 1. escala reduzida guarda os melhores candidatos distantes entre si; 2. cada candidato é
   refinado na escala cheia; 3. o pico final é interpolado por parábola em x, y e ângulo (fração de pixel e de grau).
   Se um segundo candidato a mais de 4 px chega a 3 pontos do melhor, o modelo é ambíguo: a peça tem outra região parecida
   e a resposta pode pular entre as duas. */
/* unicidade do modelo, medida ao ensinar: o modelo procura a si mesmo na imagem de referência (sem girar) e mede até que
   distância ainda chega a 3 pontos do score da posição certa. Pico estreito = poucos px; modelo que pega o meio de uma
   barra comprida ou uma fileira de peças iguais = muitos px, e o Localizar pode pular dentro dessa faixa */
function unicidadeLoc(img,L){ const M=modeloLoc(L.ref), a0=ancoraRef(L), g=cinzaDe(img), P=pontosGirados(M.cheio,0,1500,M.giros), dM=Math.max(4,L.deslMax), s0=nccEm(g,W,H,P,a0.x,a0.y); let b={ d:0, dx:0, dy:0, s:s0 };
  for(let y=-dM;y<=dM;y++) for(let x=-dM;x<=dM;x++){ const d=Math.hypot(x,y); if(d<=b.d) continue; const v=nccEm(g,W,H,P,a0.x+x,a0.y+y); if(v>=s0-0.03) b={ d, dx:x, dy:y, s:v }; }
  return { dist:Math.round(b.d*10)/10, dx:b.dx, dy:b.dy, score:Math.max(0,b.s)*100 }; }
const cacheSuave=new WeakMap();
function suavizar3Reg(g,w,h,x0,y0,x1,y1){ const o=new Float32Array(w*h); x0=Math.max(0,x0); y0=Math.max(0,y0); x1=Math.min(w-1,x1); y1=Math.min(h-1,y1);
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ let s=0,n=0; for(let j=-1;j<=1;j++){ const yy=y+j; if(yy<0||yy>=h) continue; for(let i=-1;i<=1;i++){ const xx=x+i; if(xx<0||xx>=w) continue; s+=g[yy*w+xx]; n++; } } o[y*w+x]=s/n; } return o; }
/* rastreio ao vivo (04/11): a última pose achada num quadro ao vivo. O quadro seguinte procura só em volta dela
   (± 2 px e ± 1°) e só faz a busca inteira se o score cair mais de 5 pontos ou ficar abaixo do mínimo. Vale só para a
   imagem ao vivo: imagem recente, dataset e o disparo da Produção sempre fazem a busca inteira. */
let poseViva=null, falhaViva=null; /* ao vivo, depois de uma busca sem achar a peça, a próxima busca inteira espera 250 ms */
function suavizar3(g,w,h){ const o=new Float32Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let s=0,n=0; for(let j=-1;j<=1;j++){ const yy=y+j; if(yy<0||yy>=h) continue; for(let i=-1;i<=1;i++){ const xx=x+i; if(xx<0||xx>=w) continue; s+=g[yy*w+xx]; n++; } } o[y*w+x]=s/n; } return o; }
function acharPeca(img,L){ const t0=performance.now(), M=modeloLoc(L.ref), a0=ancoraRef(L), g=cinzaDe(img); let gr=cacheRed.get(img); if(!gr){ gr=reduzir4(g,W,H); cacheRed.set(img,gr); }
  const dM=Math.max(0,L.deslMax), aM=Math.max(0,L.angMax), dentro=(x,y,ang)=>Math.abs(x-a0.x)<=dM&&Math.abs(y-a0.y)<=dM&&Math.abs(ang)<=aM+1e-9;
  const angs=(c,raio,passo)=>{ const L2=[], n=Math.ceil(raio/passo-1e-9); for(let i=-n;i<=n;i++){ const v=Math.round((c+i*passo)*100)/100; if(Math.abs(v)<=aM+1e-9) L2.push(v); } if(!L2.length) L2.push(0); return L2; };
  let best={ s:-2, x:a0.x, y:a0.y, ang:0 };
  /* imagem e modelo suavizados (média 3×3) para a passada fina e a parábola: borda viva deixa o pico em bico e a
     parábola puxa para o lado; as duas contas usam a mesma superfície. Só a região que a busca lê é suavizada */
  const rB=Math.ceil(Math.hypot(M.cheio.w,M.cheio.h)/2)+dM+4, chS=`${a0.x},${a0.y},${rB}`; let gsC=cacheSuave.get(img); if(!gsC||gsC.ch!==chS){ gsC={ ch:chS, g:suavizar3Reg(g,W,H,a0.x-rB,a0.y-rB,a0.x+rB,a0.y+rB) }; cacheSuave.set(img,gsC); } const gs=gsC.g;
  if(!M.suave) M.suave={ g:suavizar3(M.cheio.g,M.cheio.w,M.cheio.h), w:M.cheio.w, h:M.cheio.h, giros:new Map() };
  const passada=(raio,passoA,raioA,pts,suave=false,pp=1)=>{ const b0={ ...best }; best.s=-2; const mod=suave?M.suave:M.cheio, gg=suave?gs:g, ncc=suave?nccBil:nccEm;
    for(const ang of angs(b0.ang,raioA,passoA)){ const P=pontosGirados(mod,ang,pts,suave?M.suave.giros:M.giros); for(let y=b0.y-raio;y<=b0.y+raio;y+=pp) for(let x=b0.x-raio;x<=b0.x+raio;x+=pp){ if(!dentro(x,y,ang)) continue; const v=ncc(gg,W,H,P,x,y); if(v>best.s+1e-9||(v>best.s-1e-9&&Math.abs(ang)<Math.abs(best.ang))) best={ s:v, x, y, ang }; } } /* empate: fica o menor ângulo */
    if(best.s<-1) best={ ...b0 }; return Math.abs(best.x-b0.x)===raio||Math.abs(best.y-b0.y)===raio||Math.abs(best.ang-b0.ang)>=raioA-1e-9; };
  /* pico por parábola nos três eixos: vértice = (s₋ − s₊) ÷ 2(s₋ − 2s₀ + s₊), limitado a meio passo */
  const fina=(x,y,a)=>nccBil(gs,W,H,pontosGirados(M.suave,a,4000,null),x,y);
  const vert=(m,z,p)=>{ const d=m-2*z+p; return d<0?Math.min(0.5,Math.max(-0.5,(m-p)/(2*d))):0; };
  const refinar=c=>{ const s0=fina(c.x,c.y,c.ang), ux=vert(fina(c.x-1,c.y,c.ang),s0,fina(c.x+1,c.y,c.ang)), uy=vert(fina(c.x,c.y-1,c.ang),s0,fina(c.x,c.y+1,c.ang)), ua=vert(fina(c.x,c.y,c.ang-0.25),s0,fina(c.x,c.y,c.ang+0.25))*0.25;
    return { x:c.x+ux, y:c.y+uy, ang:Math.max(-aM,Math.min(aM,c.ang+ua)), s:c.s }; };
  const r2=v=>Math.round(v*100)/100, chP=L.ref.id+'|'+JSON.stringify([L.roi,dM,aM]);
  const fim=(b,outro,rastreio)=>{ const score=Math.max(0,b.s)*100, amb=outro?{ dx:Math.round(outro.x-a0.x), dy:Math.round(outro.y-a0.y), ang:r2(outro.ang), score:Math.max(0,outro.s)*100 }:(rastreio?poseViva.amb:null);
    if(img.aoVivo){ poseViva=score>=L.scoreMin?{ ch:chP, x:b.x, y:b.y, ang:b.ang, s:b.s, amb, t:performance.now() }:null; falhaViva=score>=L.scoreMin?null:{ ch:chP, t:performance.now(), r:{ ok:false, score, dx:r2(b.x-a0.x), dy:r2(b.y-a0.y), ang:r2(b.ang), ax:b.x, ay:b.y, amb:null } }; }
    return { ok:score>=L.scoreMin, score, dx:r2(b.x-a0.x), dy:r2(b.y-a0.y), ang:r2(b.ang), ax:b.x, ay:b.y, ms:performance.now()-t0, amb, rastreio:!!rastreio }; };
  /* 0. ao vivo: rastreio a partir da pose do quadro anterior */
  if(img.aoVivo&&poseViva&&poseViva.ch===chP&&performance.now()-poseViva.t<1500){ best={ s:-2, x:Math.round(poseViva.x), y:Math.round(poseViva.y), ang:Math.round(poseViva.ang*2)/2 };
    passada(2,0.5,1,1500); for(let i=0;i<6&&passada(1,0.25,0.5,4000,true);i++); const f=refinar(best); if(f.s>=Math.max(L.scoreMin/100,poseViva.s-0.05)) return fim(f,null,true); }
  if(img.aoVivo&&!poseViva&&falhaViva?.ch===chP&&performance.now()-falhaViva.t<250) return { ...falhaViva.r, ms:performance.now()-t0, rastreio:false };
  /* 1. escala reduzida: todos os pontos, depois os melhores distantes entre si (até 3, a no máximo 0,08 do primeiro) */
  const rx=Math.round(a0.x/4), ry=Math.round(a0.y/4), dR=Math.ceil(dM/4), grossos=[];
  for(const ang of angs(0,aM,2)){ const P=pontosGirados(M.red,ang,400,M.giros); for(let y=ry-dR;y<=ry+dR;y++) for(let x=rx-dR;x<=rx+dR;x++){ const v=nccEm(gr.g,gr.w,gr.h,P,x,y); if(v>-1) grossos.push({ s:v, x:Math.round(x*4+a0.x-rx*4), y:Math.round(y*4+a0.y-ry*4), ang }); } }
  grossos.sort((a,b)=>b.s-a.s); const cand=[];
  for(const c of grossos){ if(cand.length>=3||c.s<(grossos[0]?.s??0)-0.08) break; if(cand.every(o=>Math.abs(o.x-c.x)>6||Math.abs(o.y-c.y)>6||Math.abs(o.ang-c.ang)>4)) cand.push(c); }
  if(!cand.length) cand.push({ ...best });
  /* 2. e 3. escala cheia. A passada 2 cobre ±5 px (a escala reduzida erra até 4 px reais). A passada 3 se repete
     enquanto o melhor ponto cair na borda da busca (subida até o pico, no máximo 6 vezes) */
  const fins=cand.map(c=>{ best={ ...c }; passada(4,0.5,2.5,1500,false,2); passada(1,0.5,0.5,1500); for(let i=0;i<8&&passada(1,0.25,0.5,4000,true);i++); return refinar(best); }).sort((a,b)=>b.s-a.s);
  best=fins[0]; const outro=fins.find(f=>f!==best&&Math.hypot(f.x-best.x,f.y-best.y)>4&&f.s>=best.s-0.03); /* só posição: o mesmo pico com outro ângulo é a mesma peça */
  return fim(best,outro,false); }
/* imagem alinhada: a peça volta para a pose de referência; o que fica fora da imagem original sai preto */
function alinharImg(img,L,loc){ const d=img.dados, o=new Uint8ClampedArray(W*H*4), a0=ancoraRef(L), r=loc.ang*Math.PI/180, c=Math.cos(r), s=Math.sin(r);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const k=(y*W+x)*4, u=x-a0.x, v=y-a0.y, qx=loc.ax+c*u-s*v, qy=loc.ay+s*u+c*v; o[k+3]=255; if(qx<0||qy<0||qx>W-1||qy>H-1) continue;
    const x0=Math.floor(qx), y0=Math.floor(qy), x1=Math.min(W-1,x0+1), y1=Math.min(H-1,y0+1), fx=qx-x0, fy=qy-y0, k00=(y0*W+x0)*4, k10=(y0*W+x1)*4, k01=(y1*W+x0)*4, k11=(y1*W+x1)*4;
    for(let j=0;j<3;j++) o[k+j]=(d[k00+j]*(1-fx)+d[k10+j]*fx)*(1-fy)+(d[k01+j]*(1-fx)+d[k11+j]*fx)*fy; }
  return { largura:W, altura:H, dados:o }; }
const chaveLoc=job=>{ const L=locDe(job); return L.ativo?JSON.stringify([L.ref?.id||null,L.roi,L.scoreMin,L.deslMax,L.angMax]):'off'; };
const cacheAlinha=new WeakMap();
/* localiza a peça numa imagem (guardado por imagem e configuração); null quando o Localizar está desativado */
function localizarImg(img,job=S.job){ const L=locDe(job); if(!L.ativo) return null; const ch=chaveLoc(job); let c=cacheAlinha.get(img); if(c&&c.ch===ch) return c;
  let loc; if(!L.ref||!L.roi) loc={ ok:false, motivo:'Localizar sem referência ensinada' }; else if(!locServe(L)) loc={ ok:false, motivo:'A região do modelo mudou: ensine a referência de novo' };
  else { loc=acharPeca(img,L); if(!loc.ok) loc.motivo=`Peça não localizada: score ${Math.round(loc.score)} (mínimo ${L.scoreMin})`; }
  c={ ch, loc, img:loc.ok?alinharImg(img,L,loc):null, cv:null }; cacheAlinha.set(img,c); return c; }
/* correção de lente (04/11): modelo radial de um coeficiente, o mesmo de HALCON e OpenCV (k1). Cada pixel da imagem
   corrigida lê a imagem da câmera no raio r·(1 − c·r²), com r medido do centro e 1 no canto. c > 0 corrige barril
   (fisheye: linha reta curvada para fora); c < 0 corrige almofada. Com c < 0 a imagem é reduzida para os cantos não
   ficarem pretos. Vem antes de tudo: área, Localizar e ferramentas trabalham na imagem corrigida. Dataset guarda a
   imagem da câmera; o Histórico guarda a imagem corrigida. */
const lenteC=(job=S.job)=>+job?.camera?.lente?.c||0;
const cacheMapaLente=new Map(), cacheLente=new WeakMap();
function mapaLente(c){ const ch=c.toFixed(3); let m=cacheMapaLente.get(ch); if(m) return m; const kd=-c, cx=(W-1)/2, cy=(H-1)/2, R2=cx*cx+cy*cy, e=kd>0?1/(1+kd):1, sx=new Float32Array(W*H), sy=new Float32Array(W*H);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const u=(x-cx)*e, v=(y-cy)*e, f=1+kd*(u*u+v*v)/R2; sx[y*W+x]=cx+u*f; sy[y*W+x]=cy+v*f; }
  if(cacheMapaLente.size>8) cacheMapaLente.clear(); m={ sx, sy }; cacheMapaLente.set(ch,m); return m; }
function corrigidaIt(it,job=S.job){ const c=lenteC(job); if(!it||!c) return it; const k0=cacheLente.get(it.img); if(k0&&k0.c===c) return k0.it;
  const m=mapaLente(c), d=it.img.dados, o=new Uint8ClampedArray(W*H*4);
  for(let i=0;i<W*H;i++){ const qx=m.sx[i], qy=m.sy[i], k=i*4; o[k+3]=255; if(qx<0||qy<0||qx>W-1||qy>H-1) continue; const x0=qx|0, y0=qy|0, x1=Math.min(W-1,x0+1), y1=Math.min(H-1,y0+1), fx=qx-x0, fy=qy-y0, a=(y0*W+x0)*4, b=(y0*W+x1)*4, cc=(y1*W+x0)*4, dd=(y1*W+x1)*4;
    for(let j=0;j<3;j++) o[k+j]=(d[a+j]*(1-fx)+d[b+j]*fx)*(1-fy)+(d[cc+j]*(1-fx)+d[dd+j]*fx)*fy; }
  const img={ largura:W, altura:H, dados:o, aoVivo:it.img.aoVivo }, r={ img, cen:it.cen, seed:it.seed, _cv:null, get cv(){ return this._cv||(this._cv=paraCanvas(this.img)); } }; cacheLente.set(it.img,{ c, it:r }); return r; }
const imagemBase=src=>corrigidaIt(imagemDe(src));
/* imagem que as ferramentas e a tela usam: a alinhada quando o Localizar acha a peça; a original nos outros casos */
function alinhado(it,job=S.job){ if(!it) return it; it=corrigidaIt(it,job); const al=localizarImg(it.img,job); if(!al) return it; if(!al.loc.ok) return { img:it.img, cv:it.cv, loc:al.loc, bruto:true };
  if(!al.cv) al.cv=paraCanvas(al.img); return { img:al.img, cv:al.cv, loc:al.loc }; }
const imagemTrab=src=>alinhado(imagemDe(src));
/* vista da imagem na Engenharia (pedido de 04/11). Área de trabalho (padrão) e Quadro inteiro mostram a câmera parada,
   com as ROIs levadas para a peça achada pelo Localizar; Seguir peça mostra a imagem alinhada (a peça fica parada).
   As ferramentas continuam medindo na imagem alinhada nas três vistas. */
const modoVista=()=>{ const m=S.vistaModo||'area'; return m==='peca'&&!locDe(S.job).ativo?'area':m; };
const vistaTela=()=>modoVista()==='quadro'?QUADRO:vistaDe(S.job);
function poseTela(){ if(modoVista()==='peca') return null; const it=imagemTrab(S.src); if(!it?.loc?.ok) return null; const a0=ancoraRef(locDe(S.job)); return { a0, ax:it.loc.ax, ay:it.loc.ay, ang:it.loc.ang*Math.PI/180 }; }
/* coordenada da peça de referência → tela, sobre a imagem parada da câmera: q = a + R(θ)(p − a0) */
function aplicarPose(g,v,k,ps){ g.translate((ps.ax-v.x0)*k,(ps.ay-v.y0)*k); g.rotate(ps.ang); g.translate(-(ps.a0.x-v.x0)*k,-(ps.a0.y-v.y0)*k); }
function refDoPonto(q,ps){ const c=Math.cos(ps.ang), s=Math.sin(ps.ang), u=q.x-ps.ax, w=q.y-ps.ay; return { x:ps.a0.x+c*u+s*w, y:ps.a0.y-s*u+c*w }; }
const fmtAng=a=>(a<0?'−':a>0?'+':'')+Math.abs(a).toFixed(2).replace('.',',')+'°';
const fmtPx=v=>(Math.round(v*10)/10).toFixed(1).replace('.',',').replace('-','−');
const fmtLoc=l=>l.ok?`dx ${fmtPx(l.dx)} · dy ${fmtPx(l.dy)} px · ${fmtAng(l.ang)} · score ${Math.round(l.score)}`:(l.motivo||'não localizada');
function configDe(t){
  if(!TIPOS[t.tipo]) return { estado:'erro', motivo:'Ferramenta desconhecida' };
  if(foraDaArea(t)) return { estado:'incompleta', motivo:'A ROI sai da área de trabalho' };
  if(t.p.min > t.p.max) return { estado:'erro', motivo:'Mínimo maior que o máximo' };
  if((t.tipo==='modelo'||t.tipo==='diferenca')&&!t.p.ref) return { estado:'incompleta', motivo:t.tipo==='modelo'?'Modelo não ensinado':'Referência não ensinada' };
  if((t.tipo==='modelo'||t.tipo==='diferenca')&&!refServe(t)) return { estado:'incompleta', motivo:'A ROI mudou de tamanho: ensine de novo' };
  return { estado:'completa' };
}
function avaliar(img, t){
  const cfg = configDe(t);
  if(!t.ativa) return { decisao:'NOT RUN', motivo:'Desligada' };
  if(cfg.estado!=='completa') return { decisao:'NOT RUN', motivo:cfg.motivo };
  const t0=performance.now(), {x0,y0,x1,y1}=px(t.roi), d=img.dados; const total=Math.max(0,x1-x0)*Math.max(0,y1-y0);
  if(!total) return { decisao:'NOT RUN', motivo:'Região fora do quadro' };
  let medida=0, det={};
  if(t.tipo==='intensidade'){ let soma=0; const cn=canalDe(t); for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++) soma+=valorCanal(d,(y*W+x)*4,cn); medida=soma/total; det={ soma:Math.round(soma), total }; }
  else if(t.tipo==='binarizacao'){ const M=mascaraROI(img,t); let brancos=0; for(let i=0;i<M.m.length;i++) brancos+=M.m[i]; medida=brancos/total*100; det={ brancos, total, limiar:M.limiar }; }
  else if(t.tipo==='blobs'){ const r=rotularBlobs(img,t); medida=r.blobs.length; det={ limiar:mascaraROI(img,t).limiar, blobs:r.blobs.slice(0,40).map(b=>({ x0:b.x0, y0:b.y0, x1:b.x1, y1:b.y1, area:b.area })), descartados:r.todos.length-r.blobs.length, total }; }
  else if(t.tipo==='diferenca'){ const M=mascaraROI(img,t); let dif=0; for(let i=0;i<M.m.length;i++) dif+=M.m[i]; medida=dif/total*100; det={ diferentes:dif, total }; }
  else if(t.tipo==='modelo'){ const c=compararModelo(img,t); medida=c.sem; det={ dx:c.dx, dy:c.dy, desl:c.desl, tw:c.tw, th:c.th, margem:Math.round(t.p.margem), mapa:c.mapa }; }
  const ms=performance.now()-t0;
  const ok=medida>=t.p.min && medida<=t.p.max && (t.tipo!=='modelo'||det.desl<=t.p.dMax);
  return { decisao: ok?'PASS':'FAIL', medida, ms, ...det };
}
function decidir(job, resultados){
  if(job.saida.monitor) return { g:'MONITORAMENTO', txt:'Modo monitoramento: registra sem aprovar peça' };
  const obrig = job.tools.filter(t=>t.obrigatoria);
  if(!obrig.length) return { g:'SEM DECISÃO', txt:'Nenhuma inspeção obrigatória' };
  const err = obrig.filter(t=>resultados[t.id]?.decisao==='NOT RUN');
  if(err.length) return { g:'ERROR', txt:`Sem resultado: ${err.map(t=>t.nome).join(', ')}` };
  const f = obrig.filter(t=>resultados[t.id].decisao==='FAIL');
  if(f.length) return { g:'FAIL', txt:`${f.length} de ${obrig.length} obrigatórias reprovaram: ${f.map(t=>t.nome).join(', ')}` };
  return { g:'PASS', txt:`${obrig.length} de ${obrig.length} obrigatórias aprovaram` };
}
function rodarJob(job, img){ img=corrigidaIt({ img },job).img; const al=localizarImg(img,job), res={}; let ms=al?.loc.ms||0;
  if(al&&!al.loc.ok){ job.tools.forEach(t=>{ res[t.id]={ decisao:'NOT RUN', motivo:al.loc.motivo }; }); const g=decidir(job,res); return { res, glob:g.g==='ERROR'?{ g:'ERROR', txt:al.loc.motivo }:g, ms, loc:al.loc }; }
  const im=al?al.img:img; job.tools.forEach(t=>{ res[t.id]=avaliar(im,t); ms+=res[t.id].ms||0; }); return { res, glob:decidir(job,res), ms, loc:al?.loc||null }; }
function fp(job){ return JSON.stringify(job.tools.slice().sort((a,b)=>a.id<b.id?-1:1).map(t=>[t.id,t.tipo,t.ativa,t.obrigatoria,t.roi,(({ amostras, ...q })=>q.ref?{ ...q, ref:q.ref.id }:q)(t.p)]).concat([job.saida.monitor, job.camera?.area||null, chaveLoc(job), lenteC(job)])); }
function hash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(16).padStart(8,'0').slice(0,7); }

/* ---------------- estado ---------------- */
let uid=100; const novoId=p=>p+(++uid);
const PADRAO={
  intensidade:()=>({ canal:'cinza', min:100, max:255 }),
  binarizacao:()=>({ canal:'cinza', mediana:false, otsu:false, limiar:128, inverter:false, abertura:false, fechamento:false, min:40, max:100 }),
  blobs:()=>({ canal:'cinza', mediana:false, otsu:false, limiar:128, inverter:false, abertura:false, fechamento:false, areaMin:50, areaMax:0, semBorda:true, furos:false, min:1, max:1 }),
  modelo:()=>({ canal:'cinza', ref:null, margem:20, min:80, max:100, dMax:5 }),
  diferenca:()=>({ canal:'cinza', ref:null, limiar:40, inverter:false, abertura:false, fechamento:false, min:0, max:5 }),
};
function novaFerramenta(tipo,{id,nome,roi,p={}}={}){ return { id:id||novoId('t'), nome:nome||TIPOS[tipo].nome, tipo, intencao:TIPOS[tipo].curto, obrigatoria:true, ativa:true, roi:roi||{x:.42,y:.05,w:.12,h:.1}, p:{ ...PADRAO[tipo](), ...p } }; }
function roiTerminal(i){ const x0=TX[i]; return {x:(x0-4)/W,y:106/H,w:38/W,h:98/H}; }
function ferramentaTerminal(i){ return novaFerramenta('binarizacao',{ id:'t'+(i+1), nome:`Terminal ${i+1}`, roi:roiTerminal(i) }); }
/* programa de exemplo BASE-4T: uma ferramenta de cada algoritmo */
function ferramentasBase4T(){ return [
  novaFerramenta('blobs',{ id:'t1', nome:'Terminais (contagem)', roi:{x:100/W,y:104/H,w:290/W,h:102/H}, p:{ limiar:128, areaMin:300, min:4, max:4 } }),
  novaFerramenta('binarizacao',{ id:'t2', nome:'Terminal 2', roi:roiTerminal(1), p:{ limiar:128, min:40, max:100 } }),
  novaFerramenta('binarizacao',{ id:'t3', nome:'Terminal 3', roi:roiTerminal(2), p:{ limiar:128, min:40, max:100 } }),
  novaFerramenta('intensidade',{ id:'t4', nome:'Terminal 4 (brilho)', roi:roiTerminal(3), p:{ min:INT_T4_MIN, max:255 } }),
  novaFerramenta('binarizacao',{ id:'t5', nome:'Marcação de inspeção', roi:{x:377/W,y:65/H,w:30/W,h:30/H}, p:{ canal:'r', limiar:LIM_MARCA, min:15, max:100 } }),
]; }
/* .pjob antigo (Presença e Cor) abre convertido para Binarização */
function migrarFerramenta(t){ if(TIPOS[t.tipo]) return t;
  if(t.tipo==='presenca') return novaFerramenta('binarizacao',{ id:t.id, nome:t.nome, roi:t.roi, p:{ limiar:Math.round((t.p?.limiar??.5)*255), inverter:t.p?.modo==='escuro', min:Math.round((t.p?.min??.4)*100), max:Math.round((t.p?.max??1)*100) } });
  return novaFerramenta('binarizacao',{ id:t.id, nome:t.nome+' (era Cor: revise o canal)', roi:t.roi, p:{ canal:'r', limiar:150, min:Math.round((t.p?.min??.15)*100), max:Math.round((t.p?.max??1)*100) } }); }
/* ---------------- utilitários ---------------- */
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pct=v=>(v*100).toFixed(1).replace('.',',')+'%';
const ms=v=>v<0.01?'< 0,01 ms':v<1?v.toFixed(2).replace('.',',')+' ms':v.toFixed(1).replace('.',',')+' ms';
const og=(k,t)=>{ const m={hoje:['HOJE','Existe no código atual'],novo:['NOVO','Construir; o motor atual basta'],futuro:['FUTURO','Exige motor, hardware ou integração que não existem'],dec:['DECISÃO','Conflita com o que existe; precisa de decisão']}[k]; return `<span class="og og-${k}" title="${esc(t||m[1])}">${m[0]}</span>`; };
const chipG=g=>({PASS:'<span class="chip c-ok">PASS</span>',FAIL:'<span class="chip c-err">FAIL</span>',ERROR:'<span class="chip c-sys">ERROR</span>','NOT RUN':'<span class="chip c-neu">NOT RUN</span>','SEM DECISÃO':'<span class="chip c-sys">SEM DECISÃO</span>',MONITORAMENTO:'<span class="chip c-info">MONITOR</span>'}[g]||'');
const tool=id=>S.job.tools.find(t=>t.id===id);
function btn(label,{act,arg='',cls='',icon='',dis='',tip='',id='',pressed=null,busy=false,disVisivel=false}={}){
  const ico=cls.includes('icon'); const t=dis&&!disVisivel?dis:(tip||(ico?label:''));
  return `<button type="button" class="btn ${cls}" ${id?`id="${id}"`:''} data-key="${esc(act+':'+arg)}" data-act="${act}" data-arg="${esc(arg)}" ${dis?'aria-disabled="true"':''} ${busy?'aria-busy="true"':''} ${t?`data-tip="${esc(t)}"`:''} ${pressed!==null?`aria-pressed="${pressed}"`:''} ${ico?`aria-label="${esc(label)}"`:''}>${icon?ICON[icon]:''}${ico?'':esc(label)}${dis?`<span class="sr-only"> (indisponível: ${esc(dis)})</span>`:''}</button>`;
}
const VEREDITO={
  PASS:['v-pass','vc-pass','check','APROVADA','Peça aprovada'],
  FAIL:['v-fail','vc-fail','x','REPROVADA','Peça reprovada'],
  ERROR:['v-error','vc-sys','alert','ERRO','Sistema não decidiu · peça não julgada'],
  'SEM DECISÃO':['v-error','vc-sys','alert','SEM DECISÃO','O job não tem inspeção obrigatória'],
  MONITORAMENTO:['v-mon','','eye','MONITOR','Registrado sem aprovar peça'],
};
const pedeSerie=()=>(S.job.saida.serie||'nao')!=='nao';
function vSerie(est){ if(!pedeSerie()) return ''; const P=S.prod, obrig=S.job.saida.serie==='obrigatorio', v=est==='ARMED'?(P.sn||''):(P.ultimo?.sn||'');
  return `<label class="field sn-field"><span>Número de série${obrig?' (obrigatório)':''}</span><input id="prod-sn" type="text" data-f="prod.sn" data-key="prodSn:" value="${esc(v)}" autocomplete="off" spellcheck="false" placeholder="Leia o código ou digite" ${est==='ARMED'?'':'disabled'}></label>`; }
function vProd(){
  const P=S.prod, est=P.estado;
  let v, vc='';
  if(est==='FAULT'){ v=`<div class="verdict v-fault" role="status" aria-live="polite"><div class="word">${ICON.alert}FALHA</div><div class="sub">Falha do sistema: ${esc(P.falha)}</div><div class="sub2">A peça não foi julgada.</div></div>`; vc='vc-sys'; }
  else if(est==='PAUSED') v=`<div class="verdict v-paused" role="status" aria-live="polite"><div class="word">${ICON.pause}PAUSADO</div><div class="sub">Nenhum ciclo novo até retomar.</div></div>`;
  else if(est==='INSPECTING') v=`<div class="verdict v-wait" role="status" aria-live="polite"><div class="word">${ICON.wait}INSPECIONANDO</div><div class="sub">Aguarde. Ainda não é resultado.</div></div>`;
  else if(P.ultimo && ['RESULT','WAIT REMOVE'].includes(est)){ const g=P.ultimo.glob.g, m=VEREDITO[g]; vc=m[1]; v=`<div class="verdict ${m[0]}" role="status" aria-live="polite"><div class="word">${ICON[m[2]]}${m[3]}</div><div class="sub">${esc(g==='PASS'?m[4]:P.ultimo.glob.txt)}</div><div class="sub2 mono">${g} · ${P.ultimo.id} · ${P.ultimo.hora}</div></div>`; }
  else v=`<div class="verdict v-wait" role="status" aria-live="polite"><div class="word">${ICON.wait}AGUARDANDO</div><div class="sub">Coloque a peça e dispare.</div><div class="sub2">Aguardar não é aprovação.</div></div>`;
  const trocaDis=est==='FAULT'?'Recupere a falha antes':est==='INSPECTING'?'Aguarde o ciclo terminar':est==='WAIT REMOVE'?'Retire a peça antes':'';
  let acao='';
  if(est==='ARMED') acao=btn('Disparar',{act:'disparar',icon:'play',cls:'primary disp',id:'btn-disp',dis:S.camConectada?'':'Câmera ausente'});
  else if(est==='INSPECTING') acao=btn('Inspecionando…',{act:'x',cls:'disp',busy:true,dis:'Aguarde o ciclo terminar',disVisivel:true});
  else if(est==='WAIT REMOVE'||est==='RESULT') acao=btn('Peça retirada · próxima',{act:'proxima',icon:'fwd',cls:'primary disp',id:'btn-prox'});
  else if(est==='PAUSED') acao=btn('Retomar',{act:'retomar',icon:'play',cls:'primary disp',id:'btn-ret'});
  const cont=g=>P.fila.filter(c=>c.glob.g===g).length;
  return `<div class="ws"><header class="ws-head">${btn('Início',{act:'sairProd',icon:'back',cls:'ghost'})}<span class="ws-mode mode-prod">Produção</span><div class="job"><strong>${esc(S.job.nome)}</strong><span class="mono muted">${esc(S.job.camera.id)}</span></div>${S.camConectada?'<span class="chip c-ok">câmera conectada</span>':'<span class="chip c-err">câmera ausente</span>'}<span class="chip c-neu" title="Estado do posto: ${est}">${{ARMED:'PRONTO',INSPECTING:'INSPECIONANDO','WAIT REMOVE':'RETIRE A PEÇA',RESULT:'RESULTADO',PAUSED:'PAUSADO',FAULT:'FALHA'}[est]||est}</span><span class="space"></span>
    ${est==='PAUSED'||est==='FAULT'?'':btn(P.pausaPendente?'Pausa no fim do ciclo':'Pausar',{act:'pausar',icon:'pause',dis:P.pausaPendente?'Pausa já pedida':''})}
    ${btn('Trocar programa',{act:'trocarProg',cls:'ghost',dis:trocaDis})}</header>
  <div class="prod-grid"><section class="cam ${vc}"><div class="stage-wrap"><canvas id="cv-prod" width="960" height="600" aria-label="Imagem do último ciclo"></canvas><div class="frame-meta">${P.ultimo?`ÚLTIMO CICLO ${P.ultimo.id}`:'SEM CICLO'} ${og('hoje')}</div></div></section>
  <div class="side-p">${v}
    ${est==='FAULT'?`<section class="panel"><header><h3>Recuperar a falha</h3>${og('novo')}</header><div class="body" style="display:flex;flex-direction:column;gap:12px"><ul class="recover"><li><span class="ck ${S.camConectada?'done':''}">${S.camConectada?'✓':'1'}</span>Câmera restaurada${S.camConectada?'':' <span class="reason">— reconecte a câmera</span>'}</li><li><label class="check"><input type="checkbox" id="vazio" data-pv="vazio" ${P.vazioConfirmado?'checked':''}> Confirmo que o gabarito está vazio</label></li><li><span class="ck">3</span>Reconhecer a falha e rearmar</li></ul>${btn('Reconhecer e rearmar',{act:'rearmar',cls:'primary disp',dis:!S.camConectada?'Restaure a câmera primeiro':!P.vazioConfirmado?'Confirme que o gabarito está vazio':'',disVisivel:true})}<span class="reason">${!S.camConectada?'Restaure a câmera primeiro.':!P.vazioConfirmado?'Confirme que o gabarito está vazio.':'Pronto para rearmar.'}</span></div></section>`:`${vSerie(est)}<div>${acao}</div>`}
    <section class="panel"><header><h3 style="flex:1">Últimos ciclos</h3><span class="reason">PASS ${cont('PASS')} · FAIL ${cont('FAIL')} · ERROR ${cont('ERROR')}</span></header>
      <ul class="queue">${P.fila.length?P.fila.slice(0,8).map(c=>`<li><button type="button" data-act="verCiclo" data-arg="${c.id}" data-key="verCiclo:${c.id}"><span class="mono">${c.id}${c.sn?' · '+esc(c.sn):''}</span><span>${esc(c.glob.txt)}</span>${chipG(c.glob.g)}</button></li>`).join(''):'<li class="muted" style="padding:12px">Nenhum ciclo nesta sessão.</li>'}</ul></section>
  </div></div></div>`;
}
function encaixar(cv){ const wrap=cv.parentElement; const cs=getComputedStyle(wrap); const bw=wrap.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), bh=wrap.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom); const s=Math.max(.1,Math.min(bw/cv.width,bh/cv.height)); cv.style.width=Math.floor(cv.width*s)+'px'; cv.style.height=Math.floor(cv.height*s)+'px'; }
const curto=n=>/^Terminal \d+/.test(n)?n.replace(/^Terminal (\d+).*/,'T$1'):n.split(' ')[0].slice(0,10);
// cor do traço = decisão; seleção = halo branco; FAIL também muda a forma (tracejado)
/* ver filtro: Intensidade mostra o canal em cinza; Binarização mostra branco e preto; Blobs pinta cada blob de uma cor
   (cinza escuro = blob descartado pela área mínima). Mesmas contas do avaliar. */
const COR_BLOB=[[242,98,45],[61,169,252],[63,185,80],[227,179,65],[188,140,255],[255,123,114],[86,212,221],[219,97,162]];
const corBlob=i=>{ const c=COR_BLOB[i%COR_BLOB.length]; return `rgb(${c[0]},${c[1]},${c[2]})`; };
/* vistaDoFiltro monta só as ferramentas que vão aparecer (so) e monta a selecionada por último:
   onde duas ROIs se sobrepõem, a imagem mostra o filtro da ferramenta selecionada.
   canal=true: ferramenta com canal Personalizado mostra o canal em cinza, antes do limiar. */
function vistaDoFiltro(it,so=null,{selId=null,canal=false}={}){ const off=document.createElement('canvas'); off.width=W; off.height=H; const og2=off.getContext('2d',{willReadFrequently:true}); const im=og2.createImageData(W,H), o=im.data, d=it.img.dados; o.set(d);
  const ordem=S.job.tools.filter(t=>t.ativa&&TIPOS[t.tipo]&&(!so||so(t))); ordem.sort((a,b)=>(a.id===selId)-(b.id===selId));
  ordem.forEach(t=>{ const {x0,y0,x1,y1}=px(t.roi);
    if(canal&&t.p.canal==='pers'&&!S.mixFechada.has(t.id)){ const cn=canalDe(t); for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const kk=(y*W+x)*4, c=valorCanal(d,kk,cn); o[kk]=c; o[kk+1]=c; o[kk+2]=c; o[kk+3]=255; } return; }
    if(t.tipo==='blobs'){ const r=rotularBlobs(it.img,t); if(!r.rot) return; const idx=new Map(); r.blobs.forEach((b,i)=>idx.set(b.n,i));
      for(let y=0;y<r.h;y++) for(let x=0;x<r.w;x++){ const kk=((y0+y)*W+x0+x)*4, n=r.rot[y*r.w+x]; let c=[0,0,0]; if(n){ const i=idx.get(n); c=i===undefined?[70,70,70]:COR_BLOB[i%COR_BLOB.length]; } o[kk]=c[0]; o[kk+1]=c[1]; o[kk+2]=c[2]; o[kk+3]=255; }
      return; }
    if(t.tipo==='modelo') return;
    const M=t.tipo==='intensidade'?null:mascaraROI(it.img,t);
    if(t.tipo==='diferenca'){ for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ if(!M.m[(y-y0)*M.w+(x-x0)]) continue; const kk=(y*W+x)*4; o[kk]=255; o[kk+1]=45; o[kk+2]=45; o[kk+3]=255; } return; }
    for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const kk=(y*W+x)*4; const c=M?(M.m[(y-y0)*M.w+(x-x0)]?255:0):valorCanal(d,kk,canalDe(t)); o[kk]=c; o[kk+1]=c; o[kk+2]=c; o[kk+3]=255; } });
  og2.putImageData(im,0,0); return off; }
function desenharCena(cv, it, res, {selId=null, desat=false, filtro=false, camadas=false, tools=null, canal=false, vista=null, fundo=null, pose=null}={}){
  const oculta=t=>camadas&&S.ocultas.has(t.id)&&t.id!==S.desenhar;
  const v=vista||QUADRO, ox=v.x0, oy=v.y0; const g=cv.getContext('2d'), k=cv.width/v.w, u=Math.max(cv.width/W,cv.height/H); /* k: pixel da imagem → tela (segue o zoom da área); u: traço e letra, pelo tamanho da caixa da tela (não segue o zoom) */ g.imageSmoothingEnabled=true; g.drawImage(fundo||it.cv,v.x0,v.y0,v.w,v.h,0,0,cv.width,cv.height);
  if(pose){ g.save(); aplicarPose(g,v,k,pose); }
  if(filtro){ const so=typeof filtro==='function'?filtro:null, vis=t=>!oculta(t)&&(!so||so(t)), off=vistaDoFiltro(it,vis,{selId,canal}); g.imageSmoothingEnabled=false; S.job.tools.forEach(t=>{ if(!t.ativa||!TIPOS[t.tipo]||!vis(t)) return; const R=px(t.roi), w=R.x1-R.x0, h=R.y1-R.y0; if(w>0&&h>0) g.drawImage(off,R.x0,R.y0,w,h,(R.x0-ox)*k,(R.y0-oy)*k,w*k,h*k); }); g.imageSmoothingEnabled=true; }
  const esc2=(cv.clientWidth||cv.width)/cv.width; const fs=Math.max(12/esc2, 11*u);
  g.font=`700 ${Math.round(fs)}px "Source Sans 3", sans-serif`; g.textBaseline='middle';
  (tools||S.job.tools).forEach(t=>{ if(!t.ativa||oculta(t)||!t.roi) return; const R=px(t.roi), x=(R.x0-ox)*k, y=(R.y0-oy)*k, w=(R.x1-R.x0)*k, h=(R.y1-R.y0)*k; const r=desat?null:res?.[t.id]; const sel=t.id===selId;
    const soCanal=filtro&&canal&&t.p.canal==='pers'&&!S.mixFechada.has(t.id);
    if(t.tipo==='modelo'&&r?.dx!==undefined&&(filtro||sel)&&!soCanal){ const mg=r.margem*k; g.setLineDash([3*u,3*u]); g.strokeStyle='rgba(159,176,192,.8)'; g.lineWidth=1*u; g.strokeRect(x-mg,y-mg,w+2*mg,h+2*mg);
      const fx=(R.x0+r.dx-ox)*k, fy=(R.y0+r.dy-oy)*k; g.setLineDash([6*u,3*u]); g.strokeStyle='#5aa9e6'; g.lineWidth=2*u; g.strokeRect(fx,fy,r.tw*k,r.th*k); g.setLineDash([]);
      g.beginPath(); g.moveTo(x+w/2,y+h/2); g.lineTo(fx+r.tw*k/2,fy+r.th*k/2); g.stroke(); }
    if(t.tipo==='blobs'&&r?.blobs&&(filtro||sel)&&!soCanal){ g.lineWidth=1.5*u; r.blobs.forEach((b,i)=>{ g.strokeStyle=corBlob(i); g.strokeRect((b.x0-ox)*k,(b.y0-oy)*k,(b.x1-b.x0)*k,(b.y1-b.y0)*k); const tx=String(i+1), tw2=g.measureText(tx).width+6/esc2, th2=fs+4/esc2; g.fillStyle=corBlob(i); g.fillRect((b.x0-ox)*k,(b.y1-oy)*k-th2,tw2,th2); g.fillStyle='#0a1017'; g.fillText(tx,(b.x0-ox)*k+3/esc2,(b.y1-oy)*k-th2/2+1); }); }
    const d=r?.decisao; const cor=d==='PASS'?'#3fb950':d==='FAIL'?'#ff5a4e':'#9fb0c0';
    if(sel){ g.strokeStyle='#ffffff'; g.lineWidth=2*u; g.setLineDash([]); g.strokeRect(x-4*u,y-4*u,w+8*u,h+8*u); }
    g.strokeStyle=cor; g.lineWidth=(d==='FAIL'?3:2)*u; g.setLineDash(desat?[6*u,4*u]:d==='FAIL'?[5*u,3*u]:[]); g.strokeRect(x,y,w,h); g.setLineDash([]);
    const glifo=d==='PASS'?' ✓':d==='FAIL'?' ✕':d==='NOT RUN'?' —':'';
    const lab=curto(t.nome)+glifo+(sel&&r?.medida!==undefined?' '+fmtMedida(t,r.medida):'');
    const tw=g.measureText(lab).width+10/esc2, th=fs+6/esc2; let lx=Math.min(Math.max(0,x), cv.width-tw), ly=y-th-2*u; if(ly<0) ly=y+h+2*u;
    g.fillStyle=sel?'#ffffff':'rgba(17,22,28,.88)'; g.fillRect(lx,ly,tw,th); g.fillStyle=sel?'#0b2a4a':'#ffffff'; g.fillText(lab,lx+5/esc2,ly+th/2+1);
    if(sel){ g.fillStyle='#ffffff'; g.strokeStyle='#0b2a4a'; g.lineWidth=1.5*u; [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([a,b])=>{ g.fillRect(a-4*u,b-4*u,8*u,8*u); g.strokeRect(a-4*u,b-4*u,8*u,8*u); }); }
  });
  if(pose) g.restore();
}
/* faixa vermelha no topo quando o Localizar não acha a peça */
function faixaLoc(cv,it){ if(!it?.loc||it.loc.ok) return; const g=cv.getContext('2d'), u=Math.max(cv.width/W,cv.height/H), h=22*u; g.fillStyle='rgba(176,32,24,.92)'; g.fillRect(0,0,cv.width,h); g.fillStyle='#fff'; g.font=`700 ${Math.round(12*u)}px "Source Sans 3", sans-serif`; g.textBaseline='middle'; g.fillText('PEÇA NÃO LOCALIZADA · '+(it.loc.motivo||''),8*u,h/2+1); }
function semImagem(cv,txt){ const g=cv.getContext('2d'); g.fillStyle='#0a1017'; g.fillRect(0,0,cv.width,cv.height); g.fillStyle='#8fa0b0'; g.font='700 28px Montserrat, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,cv.width/2,cv.height/2); g.textAlign='start'; }

const S={view:'prod',job:{nome:'BASE-4T.pjob', camera:{id:'amostra sintética'},localizar:'fixo',disparo:'manual',tools:ferramentasBase4T(),saida:{monitor:false,evid:'fail',evidErro:true}},camConectada:true,prod:{estado:'ARMED',cen:'ok',sn:'',ultimo:null,fila:[],ciclo:1040,falha:null,tok:0,pausaPendente:false,vazioConfirmado:false},ocultas:new Set(),mixFechada:new Set()};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function render(){
 const app=document.getElementById('app'), p=S.prod;
 app.className='prod-mode';
 app.innerHTML='<div class="view">'+vProd().replace('câmera conectada','amostra simulada').replace('Trocar programa','Programa de exemplo')+'</div><div class="revbar" role="region" aria-label="Bancada de demonstração"><span class="tag">DEMONSTRAÇÃO</span><label>Peça na câmera <select id="rv-cen" '+(p.estado==='ARMED'?'':'disabled')+'><option value="ok" '+(p.cen==='ok'?'selected':'')+'>Peça boa</option><option value="sem_t2" '+(p.cen==='sem_t2'?'selected':'')+'>Sem terminal 2</option></select></label><span class="hint">Dados sintéticos · sem câmera ou acesso a arquivos</span><span class="sp"></span><a class="btn ghost" href="/precise/">Voltar ao site</a></div>';
 const cv=document.getElementById('cv-prod'); if(cv){dimensionar(cv,QUADRO,960,600);encaixar(cv);const it=p.ultimo?.it||sample(p.cen,7);desenharCena(cv,it,p.ultimo?.res,{vista:QUADRO});}
 app.querySelectorAll('[data-act="trocarProg"],[data-act="verCiclo"]').forEach(el=>{el.setAttribute('aria-disabled','true');el.title='Disponível na versão completa';});
}
function sample(cen,seed){const img=sintetizar(cen,seed);return {img,cv:paraCanvas(img),cen,seed};}
function cycle(){
 const P=S.prod;if(P.estado!=='ARMED')return;P.estado='INSPECTING';render();
 setTimeout(()=>{ const it=sample(P.cen,1000+P.ciclo), r=rodarJob(S.job,it.img);
 const c={id:'C-'+(++P.ciclo),hora:new Date().toLocaleTimeString('pt-BR'),sn:null,it,res:r.res,glob:r.glob,ms:r.ms};
 P.ultimo=c;P.fila.unshift(c);P.estado='WAIT REMOVE';render();},100);
}
function action(a){const P=S.prod;switch(a){
case 'disparar':cycle();return;
case 'proxima':if(P.estado==='WAIT REMOVE'){P.estado='ARMED';P.ultimo=null;render();}break;
case 'pausar':if(P.estado==='ARMED'||P.estado==='WAIT REMOVE'){P.anterior=P.estado;P.estado='PAUSED';render();}break;
case 'retomar':if(P.estado==='PAUSED'){P.estado=P.anterior||'ARMED';render();}break;
case 'sairProd':location.href='/precise/'+location.search;break;
}}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-act]');if(el&&el.getAttribute('aria-disabled')!=='true')action(el.dataset.act);});
document.addEventListener('change',e=>{if(e.target.id==='rv-cen'&&S.prod.estado==='ARMED'){S.prod.cen=e.target.value;render();}});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();cycle();}});
window.addEventListener('resize',render);render();
