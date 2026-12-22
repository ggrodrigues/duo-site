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
const S = {
  view:'inicio', stage:'inspecoes', showOg:false, drawer:false, modal:null, pop:null, toast:null,
  hideL:false, hideR:false, nivel:'basico',
  job:{ nome:'BASE-4T.pjob', pasta:'Demonstração / programas',
    camera:{ esperada:'Câmera simulada', id:'demo:synthetic' },
    localizar:'fixo', disparo:'manual',
    tools:ferramentasBase4T(),
    saida:{ monitor:false, evid:'fail', evidErro:true } },
  sel:'t1', desenhar:null, ocultas:new Set(), verFiltro:true, mixFechada:new Set(), maxImg:false, filmFechado:false, revFechada:false, help:null,
  camConectada:true,
  live:{ cen:'ok', seed:7 },
  src:{ kind:'live' },
  frames:[], frameSeq:0, frameSel:null, multi:new Set(), undo:null,
  datasets:[], dsAtivo:'DS1', dsSel:null, dsTab:'resultado', dsSeq:0,
  debug:{ escopo:'job', modo:'todas', run:null, rodando:null, live:null, liveModo:'uma', liveAtivo:false },
  voltarDebug:null,
  prod:{ estado:'ARMED', cen:'ok', sn:'', ultimo:null, fila:[], ciclo:1040, falha:null, tok:0, pausaPendente:false, vazioConfirmado:false },
  hist:[], histSel:null, histFiltro:'todos', histProg:'todos', histBusca:'', progBusca:'',
  cfg:{ pasta:'Demonstração / programas', hist:'Demonstração / histórico', retencao:'90', limite:'40', idioma:'pt-BR' },

};
const imgCache = new Map();
function imagemDe(src){
  if(src.kind==='live'){ if((S.view==='eng'||S.view==='prod')&&S.job.demoSource==='pcb')return pcbFrame();if(S.view==='eng'&&S.loop?.frame)return S.loop.frame; const k=`live:${S.live.cen}:${S.live.seed}`; if(!S.camConectada) return null;  if(!imgCache.has(k)){ imgCache.clear(); const img=sintetizar(S.live.cen,S.live.seed); img.aoVivo=true; imgCache.set(k,{img,cv:paraCanvas(img)}); } return imgCache.get(k); }
  if(src.kind==='frame') return S.frames.find(f=>f.id===src.id);
  if(src.kind==='ds') return dsImgs().find(f=>f.id===src.id);
}
function criarImagem(cen, seed){ const img=sintetizar(cen,seed); return { img, cv:paraCanvas(img), cen, seed }; }
/* câmera real (versão local): a webcam do posto entra no quadro 480×300; sem câmera ou sem permissão, a cena simulada continua */
const CAM={ ok:false, video:null, cv:null, ultimo:null, t:0, rot:'', id:null, stream:null, lista:[], laco:false };
function uidDe(j){ if(!j.uid) j.uid='arq-'+hash(j.nome); return j.uid; }
const novoUid=()=>'job-'+hash(String(Date.now())+Math.random())+hash(String(Math.random()));
function jobPorUid(uid){ return [S.job,...Object.values(S.arquivos)].find(j=>j&&uidDe(j)===uid)||null; }
function dsDoJob(job=S.job){ const u=uidDe(job); return S.datasets.filter(d=>d.job===u); }
function dsAtual(){ const L=dsDoJob(); return L.find(d=>d.id===S.dsAtivo)||L[0]||null; }
function garantirDs(job=S.job){ const L=dsDoJob(job); if(L.length) return job===S.job?dsAtual():L[0]; const d={ id:'DS'+(++S.dsSeq), nome:'Dataset 1', job:uidDe(job), imagens:[], seq:0 }; S.datasets.push(d); if(job===S.job) S.dsAtivo=d.id; return d; }
/* cópia de dataset entre programas: o rótulo da peça vai junto; o rótulo de ferramenta só vai quando o destino tem a mesma ferramenta (id, tipo e nome) */
function dsImgs(){ return dsAtual()?.imagens||[]; }
const POLITICA={todas:'Salvar todas',fail:'Somente FAIL',nao:'Não salvar imagens'};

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
// NÃO SALVO é calculado: o job atual comparado com o último salvo
function marcarSujo(){}
function sujo(){ return JSON.stringify(S.job)!==JSON.stringify(S.jobSalvo); }
function runStale(r){ return !!r && (r.fp!==fp(S.job) || (r.lrev!==undefined && r.lrev!==labelRev())); }
function runCompleto(r){ return !!r && r.escopo==='job' && r.modo==='todas' && r.n===r.total && !r.cancelado; }
const HELP={
  ordem:['Ordem do motor','As etapas seguem a ordem de configuração. Em cada ciclo o motor roda: aguardar → disparo → captura → localizar → ferramentas → decidir → registrar → aguardar retirada.',''],
  area:['Área de trabalho','Parte do quadro da câmera onde o programa trabalha. O resto da imagem só aparece na vista Quadro inteiro da Engenharia, e nenhuma ferramenta pode ficar fora dela: a que sai fica NOT RUN. Mudar a área não move as ferramentas. O Histórico grava só a área; o dataset grava o quadro inteiro, para a área poder mudar depois.','Arraste na imagem para desenhar a área, ou digite X, Y, largura e altura. Quadro inteiro desfaz.'],
  localizar:['Localizar a peça','No alinhamento por referência, o PRECISE acha o modelo ensinado em cada imagem, mede o deslocamento e a rotação da peça e alinha a imagem antes das ferramentas. As regiões ficam sempre no mesmo lugar da peça. Score = semelhança com o modelo, de 0 a 100; abaixo do mínimo, a peça dá ERROR. Com gabarito firme, coordenadas fixas bastam.','Ensine a referência antes de desenhar as ferramentas, com a peça boa na posição normal. Peça solta na esteira precisa de alinhamento.'],
  locModelo:['Modelo do Localizar','Desenhe o modelo numa parte da peça com cantos e bordas que não mudam de uma peça para outra. A região de busca (tracejado) é o modelo mais o deslocamento máximo. O retângulo azul é onde o PRECISE achou a peça; a linha sai do centro na direção do ângulo. Unicidade: ao ensinar, o modelo procura a si mesmo na imagem e mede até quantos px da posição certa o score fica a 3 pontos do melhor (dúvida); acima de 4 px marca POUCO ÚNICO. MODELO AMBÍGUO: na imagem atual, outra posição chegou a 3 pontos do melhor score.','Bom modelo: um canto da carcaça, um furo de fixação. Modelo ruim: uma fileira de terminais iguais (o PRECISE pode achar o terminal vizinho) ou uma área lisa.'],
  canal:['Canal','Qual número de cada pixel entra na conta. Básicos: Cinza = 0,299·R + 0,587·G + 0,114·B; R, G e B usam só uma cor, de 0 a 255. Avançados: R − G deixa clara a cor laranja ou vermelha; Matiz (H) diz qual é a cor, sem o brilho, e quase não muda com sombra (o vermelho fica nas duas pontas, em 0 e em 255); Saturação (S) diz quão viva é a cor (cinza, branco e preto ficam perto de 0); Personalizado mistura R, G e B com pesos.','Peça vermelha em fundo azul: canal R. Marcação laranja em peça cinza: R − G. Etiqueta colorida em peça cinza com sombra: Saturação. Peça verde e peça azul do mesmo brilho: Matiz.'],
  ensinarModelo:['Ensinar modelo','Guarda o recorte da ROI na imagem atual como o modelo da peça boa. Use uma imagem com a peça boa no lugar certo. A posição ensinada é o centro da busca.','Capture a peça boa, escolha a imagem e clique Ensinar modelo.'],
  ensinarRef:['Ensinar referência','Guarda o recorte da ROI na imagem atual como a referência da peça boa. A diferença compara pixel a pixel com esse recorte, na mesma posição.','Fixe a peça no gabarito, capture a peça boa e clique Ensinar referência.'],
  margem:['Margem de busca','Quantos pixels o modelo anda para cada lado procurando a peça. Busca maior acha peça mais deslocada e gasta mais tempo.','Gabarito que deixa a peça mexer até 10 px: margem de 15 px.'],
  semelhanca:['Semelhança mínima','Correlação normalizada entre o modelo e a imagem, de 0 a 100%. 100% é igual; brilho e contraste diferentes não mudam o valor. Abaixo do mínimo, reprova.','Peça boa dá 97%; peça sem terminal dá 60%: mínimo de 80%.'],
  desl:['Deslocamento máximo','Distância entre a posição ensinada e a encontrada: √(dx² + dy²), em pixels. Acima do máximo, reprova mesmo com a forma certa.','Terminal 3 px fora do lugar com máximo de 2 px: reprova.'],
  tolerancia:['Limiar da diferença','Para cada pixel, diferença = |atual − referência|, de 0 a 255. Acima da tolerância, o pixel conta como diferente. Tolerância baixa acusa ruído e mudança de luz.','Ruído da webcam dá diferença de até 20: tolerância de 40.'],
  mediana:['Mediana 3×3 (opcional)','Antes do limiar, cada pixel vira a mediana dos 9 pixels em volta dele: os 9 valores em fila, do menor para o maior, e fica o 5º. Ponto isolado de ruído some; a borda da peça fica no lugar.','Webcam com chuvisco: ligue a mediana e veja no filtro da ROI os pontos soltos sumirem.'],
  otsu:['Limiar automático (Otsu, opcional)','Em cada imagem o PRECISE testa os 256 cortes e fica com o que separa o histograma em dois grupos mais distantes entre si (método de Otsu, 1979). O pino do Limiar mostra o valor escolhido e fica travado.','Luz que muda durante o dia: o limiar acompanha. Funciona quando o histograma tem dois morros, detalhe e fundo.'],
  amostras:['Amostras de branco e preto','Clique em Branco e depois na imagem, no que deve ficar branco; faça o mesmo com Preto. Cada amostra é um quadrado de 9 × 9 px. Com as duas amostras, Maximizar separação usa só elas para achar os pesos (método de Fisher com os grupos conhecidos). Sem amostras, ele separa a ROI em dois grupos sozinho.','Marcação laranja em peça cinza: Branco na marcação, Preto na peça. Use a peça boa e evite reflexo dentro do quadrado.'],
  mistura:['Mistura de cores (avançado)','valor = pR·R + pG·G + pB·B + deslocamento, limitado a 0…255. Cada peso vai de −4 a 4 e o deslocamento de −510 a 510; peso negativo subtrai a cor. Com o bloco aberto, a imagem processada mostra a mistura em cinza; recolhido, mostra a da ferramenta. No histograma de cores, cada linha é a parcela de uma cor depois do peso e as barras são a mistura final; a faixa clara marca 0 a 255 e a linha laranja é o limiar. Restaurar cinza volta aos pesos 0,299, 0,587 e 0,114.','Marcação azul em peça amarela: pB = 1, pR = −0,5, pG = −0,5. Reflexo branco atrapalha: diminua os três pesos juntos.'],
  maxSep:['Maximizar separação','Calcula os pesos que mais afastam os dois grupos de cor (método de Fisher) e estica a mistura: o centro de um grupo vai para perto de 0 e o do outro para perto de 255. Com as amostras de branco e preto, os grupos são as amostras; sem elas, o PRECISE separa a ROI em dois grupos sozinho. O cálculo considera um ruído mínimo de 5 níveis por canal, e o número de Separação na tela usa o mesmo critério. Na Binarização e nos Blobs, o limiar vai para o meio. Desfazer devolve o canal, os pesos e o limiar de antes. Separação = distância entre os centros dos grupos, em desvios-padrão (σ): fraca abaixo de 4 σ, boa de 4 a 6 σ, ótima acima de 6 σ. Com dois grupos de verdade, 4 σ deixa cerca de 2% dos pixels do lado errado do corte e 6 σ cerca de 0,1%.','Use a imagem de uma peça boa típica. Se a ROI tiver três cores (fundo, peça e marcação), use as amostras ou diminua a ROI. Confira no Debug, com o dataset.'],
  abertura:['Abertura 3×3 (opcional)','Depois do limiar: primeiro encolhe o branco 1 pixel em volta (erosão), depois cresce 1 pixel (dilatação). Mancha branca mais fina que 3 pixels some; o resto volta ao tamanho.','Reflexo pequeno que conta como blob ou soma pixels: a abertura apaga.'],
  fechamento:['Fechamento 3×3 (opcional)','Depois do limiar: primeiro cresce o branco 1 pixel (dilatação), depois encolhe 1 pixel (erosão). Furo preto mais fino que 3 pixels dentro do branco some; o contorno volta ao lugar.','Terminal com um ponto escuro que divide o blob em dois: o fechamento junta.'],
  histograma:['Histograma','Cada barra conta quantos pixels da ROI têm aquele nível, de 0 a 255. Intensidade: a área laranja é a faixa aceita e a linha branca é a média. Binarização e Blobs: a barra clara vira branco e a linha laranja é o limiar. Diferença: a barra vermelha é pixel diferente e a linha laranja é o limiar da diferença.','Dois morros separados: o limiar no vale entre eles separa bem; o Limiar automático (Otsu) acha esse vale sozinho.'],
  mapa:['Mapa da busca','Cada quadrado é uma posição testada (dx, dy). Mais claro = mais parecido com o modelo. O anel laranja é a melhor posição; o centro é a posição ensinada. Semelhança = correlação normalizada × 100; deslocamento = √(dx² + dy²).','Um pico claro e isolado: o modelo é bom. Vários pontos claros: o modelo se parece com outras partes da peça.'],
  contar:['Contar brancos ou pretos','Brancos: conta o pixel com valor acima do limiar. Pretos: conta o pixel com valor igual ou abaixo do limiar. É o mesmo corte, olhando para o outro lado.','Terminal claro em fundo escuro: Brancos. Furo escuro em peça clara: Pretos.'],
  limiar:['Limiar','Corte de 0 a 255. Pixel com valor acima do limiar vira branco; o resto vira preto. Inverter troca os dois lados.','Com o filtro visível (tecla B), mexa no limiar até o detalhe ficar branco e o fundo preto.'],
  faixa:['Faixa aceita','A ferramenta aprova quando a medida fica entre o mínimo e o máximo, inclusive.','Meça a peça boa e a ruim e ponha o limite no meio das duas medidas.'],
  histMix:['Histograma da mistura','Valor: o valor final da mistura, com o limiar. RGB: as parcelas pR·R, pG·G e pB·B depois dos pesos; onde as colunas se sobrepõem, as cores somam. Matiz: quanto de cada cor existe na ROI depois dos pesos (pR·R, pG·G, pB·B, antes da soma que vira cinza): mostra qual cor a mistura ressalta; cada coluna tem a cor que representa (0 = vermelho, 85 = verde, 170 = azul, 255 = vermelho de novo); pixel quase cinza fica de fora e aparece como "sem cor". Saturação: de cinza (0) a cor pura (255), também depois dos pesos. Cor alvo: quanto cada pixel, depois dos pesos, está perto da matiz escolhida, de 0 (longe ou cinza) a 255 (a própria cor). Pegar na imagem lê a cor do ponto depois dos pesos.','Os histogramas só mostram a imagem; quem decide é a mistura (pesos e limiar). Use Matiz ou Cor alvo para ver se a cor do defeito existe na ROI e onde ela fica; depois ajuste os pesos ou use Maximizar separação.'],
  mediaQuadros:['Média de quadros','Cada disparo e cada Capturar leem N quadros seguidos da câmera e usam a média de cada pixel. O ruído da câmera cai: com 4 quadros, cai pela metade. O ciclo fica cerca de 40 ms mais longo por quadro. A peça precisa ficar parada durante a captura.','Use 2 ou 4 quando a medida varia de uma foto para outra com a mesma peça parada.'],
  lente:['Correção de lente','Corrige a curvatura da lente: lente grande-angular (fisheye) deixa a linha reta curvada para fora, como um barril. Valor positivo corrige barril; negativo corrige almofada (linha curvada para dentro). A grade é de linhas retas: ajuste até a borda reta da peça ou do gabarito ficar paralela à grade, principalmente perto dos cantos. A correção vem antes da área, do Localizar e das ferramentas.','Mude a correção antes de ensinar o Localizar e as referências: depois de mudar, ensine de novo. Valor típico de webcam grande-angular: +0,05 a +0,25.'],
  vista:['Vista da imagem','Área de trabalho (padrão): a câmera parada, cortada na área. Quadro inteiro: a câmera parada, com a parte fora da área escurecida. Seguir peça: a imagem alinhada pelo Localizar, com a peça sempre no mesmo lugar. Com o Localizar ligado, nas vistas paradas as ROIs acompanham a peça. A vista muda só a tela: as ferramentas medem igual nas três.','Para centralizar a peça no gabarito, use Área de trabalho ou Quadro inteiro. Para ajustar uma ROI sobre um detalhe da peça, use Seguir peça.'],
  ajusteCam:['Ajuste da câmera','Ajustar e travar deixa exposição, balanço de branco e foco no automático por 2 segundos e mede o brilho e a cor da imagem. Depois trava a câmera e confere a imagem: se o brilho ou a cor mudou, procura a exposição e o balanço que devolvem a imagem do automático. O programa guarda os valores e trava de novo ao ligar a câmera. Com a câmera no automático, a imagem muda com a luz do ambiente e a medida muda junto.','Ajuste a luz e a posição da peça antes de travar. Item "sem controle pelo navegador": a câmera ou o driver não deixam o Chrome travar esse ajuste. Se a imagem travada não ficar boa, use o Ajuste à mão: o valor arrastado fica guardado no programa.'],
  areaMax:['Área máxima','Blob com mais pixels que este valor é descartado. 0 = sem limite.','Duas peças grudadas ou uma mancha grande de sujeira viram um blob grande demais: a área máxima tira ele da contagem.'],
  semBorda:['Descartar blob que toca a borda','Blob que encosta na borda da ROI não é contado. É o padrão do mercado: um objeto cortado pela borda não está inteiro dentro da região.','A peça anda e metade do terminal vizinho entra pela borda: sem esta opção ele vira +1 na contagem.'],
  furos:['Preencher furos','Antes de contar, o preto cercado de branco vira branco. O furo passa a fazer parte da área do blob.','Arruela ou terminal com furo: com a opção, cada um vira um blob cheio, e a área não muda com o tamanho do furo.'],
  areaMin:['Área mínima','Blob com menos pixels que este valor é descartado. Serve para ignorar ruído e reflexo pequeno.','Terminal com 2.700 px e sujeira com 20 px: área mínima de 300 px conta só os terminais.'],
  filme:['Imagens recentes','Capturas temporárias desta sessão. Ctrl+clique seleciona várias. Adicionar ao Dataset faz uma cópia; excluir aqui não apaga a cópia.',''],
  dataset:['Dataset','Conjunto persistente de imagens de engenharia. O resultado esperado (GOOD ou BAD) é marcado por uma pessoa. O PRECISE nunca preenche esse campo.','Importe fotos OK e NG da peça real e rode o Dataset depois de cada ajuste.'],
  prontidao:['Prontidão do job','Checagem estrutural e desta máquina. CONFIGURADO, TESTADO e QUALIFICADO são estados diferentes. Erro bloqueia a Produção; aviso não bloqueia.',''],
  saida:['Decisão da peça','A peça é aprovada só quando todas as obrigatórias aprovam. Obrigatória sem resultado gera ERROR, nunca PASS. Opcionais informam e não liberam a peça.',''],
  disparo:['Disparo automático','O detector olha uma região própria e espera a peça ficar estável. Depois do resultado, só rearma quando o gabarito fica vazio e estável. A mesma peça nunca dispara duas vezes.',''],
};
function helpBtn(k){ return `<button type="button" class="help" data-act="help" data-arg="${k}" data-key="help:${k}" aria-label="Ajuda: ${esc(HELP[k][0])}" aria-expanded="${S.help===k}">?</button>`; }

const CAM_LOCAL='demo:synthetic';
S.arquivos={};
S.recentes=[];
function gravarArquivo(job, data){ uidDe(job); const k=job.pasta+'\\'+job.nome; S.arquivos[k]=JSON.parse(JSON.stringify(job)); S.recentes=S.recentes.filter(r=>r.k!==k); S.recentes.unshift({k, nome:job.nome, pasta:job.pasta, data:data||agora(), cam:job.camera.id, camRot:job.camera.esperada.split(' · ')[0]}); }
function agora(){ const d=new Date(); return d.toLocaleDateString('pt-BR').slice(0,5)+' '+d.toLocaleTimeString('pt-BR').slice(0,5); }
function camIdDe(c){ const m=/\(([0-9a-f]{4}):([0-9a-f]{4})\)\s*$/i.exec(c.rot); return m?`usb:${m[1].toLowerCase()}:${m[2].toLowerCase()}`:'usb:'+c.id.slice(0,8); }
function camNomeDe(c){ return c.rot.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i,'')||c.rot; }
function camReal(){return false;}
function camerasPosto(){
  if(!camReal()) return [{ nome:'Câmera simulada', id:CAM_LOCAL, dev:null, ativa:S.camConectada, est:S.camConectada?(S.buscando?'CONECTANDO':'CONECTADA'):'AUSENTE', res:'1280×720 · 30 fps' }];
  return CAM.lista.map(c=>{ const ativa=CAM.ok&&c.id===CAM.id; return { nome:camNomeDe(c), id:camIdDe(c), dev:c.id, ativa, est:ativa?'CONECTADA':'DETECTADA', res:ativa&&CAM.video?`${CAM.video.videoWidth}×${CAM.video.videoHeight}`:'—' }; }); }
function camDoJob(job=S.job){ return camerasPosto().find(c=>c.id===job.camera.id)||null; }
function camCompat(job){ if(!camReal()) return job.camera.id===CAM_LOCAL && S.camConectada; return !!camDoJob(job)&&CAM.ok; }
/* o job diz qual câmera usa: se ela está no posto e não é a ativa, o PRECISE abre a câmera do job */
const semAcento=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filtrarProgramas(q){ const ts=semAcento(q).split(/[\s\-_.\\]+/).filter(Boolean); if(!ts.length) return S.recentes;
  return S.recentes.map(r=>{ const nome=semAcento(r.nome), tudo=nome+' '+semAcento(r.pasta+' '+r.cam+' '+r.camRot); if(!ts.every(t=>tudo.includes(t))) return null; let p=0; ts.forEach(t=>{ if(nome.startsWith(t)) p+=3; else if(nome.includes(t)) p+=2; }); return {r,p}; }).filter(Boolean).sort((a,b)=>b.p-a.p).map(x=>x.r); }
function marcar(txt,q){ let h=esc(txt); const ts=semAcento(q||'').split(/[\s\-_.\\]+/).filter(t=>t.length>0); if(!ts.length) return h;
  const base=semAcento(txt); const marcas=new Array(txt.length).fill(false); ts.forEach(t=>{ let i=base.indexOf(t); while(i>=0){ for(let k=i;k<i+t.length;k++) marcas[k]=true; i=base.indexOf(t,i+1); } });
  let out='',dentro=false; [...String(txt)].forEach((c,i)=>{ if(marcas[i]&&!dentro){ out+='<mark>'; dentro=true; } if(!marcas[i]&&dentro){ out+='</mark>'; dentro=false; } out+=esc(c); }); return out+(dentro?'</mark>':''); }
function carregarJob(k){ const j=JSON.parse(JSON.stringify(S.arquivos[k])); S.job=j; S.ocultas=new Set(); S.jobSalvo=JSON.parse(JSON.stringify(j)); S.sel=j.tools[0]?.id||null; S.debug.run=null; S.debug.live=null; S.voltarDebug=null; S.src=(!CAM.ok&&S.frames.length)?{kind:'frame',id:S.frames.at(-1).id}:{kind:'live'}; garantirCameraDoJob(); }

/* ---------------- readiness ---------------- */
function readiness(job=S.job, camOk=camCompat(job)){
  const L=[];
  L.push(camOk?{s:'ok',t:'Fonte simulada disponível',d:job.camera.esperada}:{s:'err',t:'Câmera esperada AUSENTE',d:`${job.camera.id} não foi encontrada nesta máquina`,fix:'conectar'});
  L.push({s:'ok',t:'Área de trabalho',d:(A=>A?`${A.w} × ${A.h} px de ${W} × ${H}`:'Quadro inteiro')(areaPx(job)),fix:'conectar'});
  { const LZ=locDe(job); L.push(!LZ.ativo?{s:'opt',t:'Localizar desativado',d:'Coordenadas fixas · OPCIONAL',fix:'localizar'}:!LZ.ref?{s:'err',t:'Localizar sem referência',d:'Ensine a referência na etapa 2',fix:'localizar'}:!locServe(LZ)?{s:'err',t:'Localizar: a região do modelo mudou',d:'Ensine a referência de novo',fix:'localizar'}:{s:'ok',t:'Localizar por referência',d:`Score ≥ ${LZ.scoreMin} · ±${LZ.deslMax} px · ±${LZ.angMax}°`}); }
  L.push({s:'ok',t:'Disparo manual configurado',d:'Espaço ou botão Disparar'});
  const obrig=job.tools.filter(t=>t.obrigatoria);
  if(job.saida.monitor) L.push({s:'warn',t:'Modo monitoramento ligado',d:'O job registra e não aprova peça',fix:'saida'});
  if(!obrig.length) L.push(job.saida.monitor?{s:'opt',t:'Sem inspeção obrigatória',d:'Permitido só no modo monitoramento'}:{s:'err',t:'Nenhuma inspeção obrigatória',d:'O job não pode declarar PASS',fix:'inspecoes'});
  else L.push({s:'ok',t:`${obrig.length} ${obrig.length>1?'inspeções obrigatórias':'inspeção obrigatória'}`,d:obrig.map(t=>t.nome).join(' · ')});
  job.tools.filter(t=>t.obrigatoria&&!t.ativa).forEach(t=>L.push({s:'err',t:`${t.nome}: obrigatória desligada`,d:'Ligue a ferramenta ou marque como opcional',fix:'inspecoes',sel:t.id}));
  job.tools.filter(t=>t.ativa&&configDe(t).estado!=='completa').forEach(t=>L.push({s:'err',t:`${t.nome}: configuração ${configDe(t).estado==='erro'?'com erro':'incompleta'}`,d:configDe(t).motivo,fix:'inspecoes',sel:t.id}));
  L.push({s:'na',t:'Calibração mm/px',d:'Nenhuma medição em mm neste job'});
  L.push({s:'ok',t:'Saída: AND das obrigatórias',d:'Evidência: '+POLITICA[job.saida.evid]});
  L.push({s:'ok',t:'Histórico temporário',d:S.cfg.hist});
  const run=job===S.job?S.debug.run:null;
  if(!run) L.push({s:'warn',t:'Dataset NÃO TESTADO',d:'Informação; não bloqueia a Produção',fix:'debug'});
  else if(runStale(run)) L.push({s:'warn',t:'Teste de dataset DESATUALIZADO',d:`${run.id} usou outra configuração ou outros rótulos`,fix:'debug'});
  else if(!runCompleto(run)) L.push({s:'warn',t:'Teste de dataset PARCIAL',d:`${run.id} · ${run.n} de ${run.total} · ${run.escopoRot} · ${run.modoRot}`,fix:'debug'});
  else L.push({s:'ok',t:'Dataset TESTADO',d:`${run.id} · ${run.n} imagens · testado não quer dizer qualificado`});
  // cada item pertence a uma etapa do trilho; o que não tem etapa própria entra na mais próxima
  L.forEach(x=>{ x.e=/^Câmera/.test(x.t)?'conectar':/^Localizar/.test(x.t)?'localizar':/^Disparo/.test(x.t)?'disparo':/[Dd]ataset/.test(x.t)?'debug':/^Saída|histórico|[Mm]onitoramento/.test(x.t)?'saida':'inspecoes'; });
  const e=L.filter(x=>x.s==='err').length, w=L.filter(x=>x.s==='warn').length;
  return { L, e, w };
}
function chipReady(r){ return r.e?`<span class="chip c-err">${r.e} erro${r.e>1?'s':''}</span>`:(r.w?`<span class="chip c-warn">${r.w} aviso${r.w>1?'s':''}</span>`:'<span class="chip c-ok">sem erros</span>'); }

/* ---------------- estados das etapas ---------------- */
function estadoEtapa(id){
  switch(id){
    case 'conectar': return camCompat(S.job)?['CONECTADA','ok']:['AUSENTE','err'];
    case 'localizar': return !locDe().ativo?['OPCIONAL','neu']:locDe().ref?['CONFIGURADO','ok']:['SEM REFERÊNCIA','warn'];
    case 'disparo': return ['CONFIGURADO','ok'];
    case 'inspecoes': { const ts=S.job.tools; if(ts.some(t=>t.ativa&&configDe(t).estado==='erro')||ts.some(t=>t.obrigatoria&&!t.ativa)) return ['ERROR','err']; if(ts.some(t=>t.ativa&&configDe(t).estado==='incompleta')) return ['INCOMPLETO','warn']; return ts.some(t=>t.obrigatoria)?['CONFIGURADO','ok']:['INCOMPLETO','warn']; }
    case 'debug': { const r=S.debug.run; return !r?['NÃO TESTADO','neu']:runStale(r)?['DESATUALIZADO','warn']:!runCompleto(r)?['PARCIAL','warn']:['TESTADO','ok']; }
    case 'saida': return S.job.saida.monitor?['MONITOR','warn']:['CONFIGURADO','ok'];
  }
}
const ETAPAS=[['conectar','Conectar'],['localizar','Localizar'],['disparo','Disparo'],['inspecoes','Inspeções'],['debug','Debug'],['saida','Saída']];
function vHelp(){ const [t,d,ex]=HELP[S.help]; return `<div class="helpop" role="dialog" aria-label="${esc(t)}" id="helpop"><b>${esc(t)}</b><span>${esc(d)}</span>${ex?`<span class="ex">${esc(ex)}</span>`:''}</div>`; }
function posHelp(){ const p=document.getElementById('helpop'); if(!p) return; const b=document.querySelector(`[data-key="help:${S.help}"]`); if(!b){ p.remove(); S.help=null; return; } const r=b.getBoundingClientRect(); const w=p.offsetWidth, h=p.offsetHeight; let x=Math.min(window.innerWidth-w-16, Math.max(16, r.left-w/2+r.width/2)); let y=r.bottom+8; if(y+h>window.innerHeight-16) y=Math.max(16,r.top-h-8); p.style.left=x+'px'; p.style.top=y+'px'; }

/* ---------------- shell administrativo ---------------- */
// shell administrativo, desenho de referência do ChatGPT (26/10): logo reversa sobre o marinho, barra de estado no rodapé
function vAdmin(){
  const nav=[['inicio','Início','home','go'],['programas','Programas','file','go'],['prod','Produção','producao','abrirProducao'],['eng','Engenharia','wrench','abrirEngenharia'],null,['historico','Histórico','hist','go'],['dispositivos','Dispositivos','cam','go'],['config','Configurações','gear','go']];
  const corpo={inicio:vInicio,programas:vProgramas,historico:vHist,dispositivos:vDispositivos,config:vConfig}[S.view]();
  return `<div class="admin-shell"><div class="admin-row"><aside class="side" aria-label="Navegação principal">
    <div class="brand"><img src="assets/precise-logo-reversa.png" alt="PRECISE"><span>Inspeção visual industrial</span></div>
    <nav>${nav.map(n=>n?`<button type="button" data-act="${n[3]}" data-arg="${n[3]==='go'?n[0]:''}" data-key="nav:${n[0]}" data-ico="${n[2]}" ${S.view===n[0]?'aria-current="page"':''}>${ICON[n[2]].replace('<svg','<svg width="22" height="22"')}${n[1]}</button>`:'<hr>').join('')}</nav>
    <div class="foot"><span>DUO Soluções</span><span>v0.9.1 · DEMO</span></div>
  </aside>
  <main class="admin-main"><div class="inner">${corpo}</div></main></div>${vStatusBar()}</div>`;
}
function vStatusBar(){ const c=S.camConectada; return `<footer class="statusbar" role="status"><span class="sb-st ${c?'ok':'err'}">${c?ICON.check:ICON.alert}${c?'Pronto para inspeção':'Câmera ausente'}</span><span class="sp"></span><span>${ICON.cam}Câmera: ${camReal()?`${CAM.lista.length} conectada${CAM.lista.length>1?'s':''}${CAM.ok?' · em uso: '+esc(camNomeDe({rot:CAM.rot})):''}`:(c?'fonte simulada':'nenhuma')}</span><span>${ICON.file}Programa: ${S.view==='prod'?esc(S.job.nome):'nenhum carregado'}</span><span class="mono">${new Date().toLocaleDateString('pt-BR')} ${hora()}</span></footer>`; }
function camPill(){ const c=S.camConectada; return `<button type="button" class="cam-pill" data-act="go" data-arg="dispositivos" data-key="campill:">${ICON.cam}<i class="${c?'ok':'err'}"></i>${camReal()?`${CAM.lista.length} câmera${CAM.lista.length>1?'s':''} conectada${CAM.lista.length>1?'s':''}`:(c?'Fonte simulada':'Câmera ausente')}</button>`; }
function cabecalho(t,sub,extra=''){ return `<div class="page-head"><div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div><span class="sp"></span>${extra}${camPill()}</div>`; }
function tabelaProgramas(lista){
  return `<div class="scroll-x"><table class="tb-prog"><thead><tr><th>Nome</th><th>Última utilização</th><th>Câmera / dispositivo</th><th>Estado</th><th><span class="sr-only">Ações</span></th></tr></thead><tbody>
    ${lista.length?lista.map(r=>{ const j=S.arquivos[r.k]; const ok=camCompat(j); const q=S.progBusca; return `<tr><td><span class="tp-nome">${ICON.file}<b>${marcar(r.nome,q)}</b></span><span class="tp-pasta mono">${marcar(r.pasta,q)}</span></td><td class="mono"><span class="tp-data">${ICON.wait}${r.data}</span></td><td><span class="tp-cam">${ICON.cam}<span>${marcar(r.camRot,q)}<small class="mono">${esc(r.cam)}</small></span></span></td><td>${ok?'<span class="chip c-ok">compatível</span>':'<span class="chip c-err" title="Dispositivo não encontrado. Conecte a câmera ou verifique a configuração do programa.">câmera ausente</span>'}</td><td><div class="tp-acoes">${btn('Produção',{act:'iniciarProd',arg:r.k,icon:'play',cls:'sm prod-out',dis:ok?'':'Dispositivo não encontrado. Conecte a câmera ou verifique a configuração do programa.'})}${btn('Engenharia',{act:'abrirEngenhariaJob',arg:r.k,icon:'wrench',cls:'sm'})}<div class="popwrap">${btn('Mais ações de '+r.nome,{act:'pop',arg:'rp:'+r.k,icon:'more',cls:'icon sm'})}${S.pop==='rp:'+r.k?`<div class="pop menu" role="menu" style="width:220px;padding:6px"><button type="button" role="menuitem" data-act="copiarCaminho" data-arg="${esc(r.k)}">Copiar caminho do arquivo</button><button type="button" role="menuitem" data-act="removerRecente" data-arg="${esc(r.k)}">Remover dos recentes</button></div>`:''}</div></div></td></tr>`; }).join(''):`<tr><td colspan="5" class="muted" style="text-align:center;padding:20px">Nenhum programa com “${esc(S.progBusca)}”.</td></tr>`}
    </tbody></table></div>`;
}
function buscaProg(){ return `<label class="search-in">${ICON.search}<input id="prog-busca" type="text" data-f="progBusca" value="${esc(S.progBusca)}" placeholder="Buscar programas…" aria-label="Buscar programas" autocomplete="off"></label>`; }
function vProgramas(){
  const L=filtrarProgramas(S.progBusca);
  return `${cabecalho('Programas','Todos os programas .pjob deste posto.')}
  <section class="panel"><header>${buscaProg()}<span class="reason">${L.length} de ${S.recentes.length}</span><span class="sp"></span>${btn('Abrir arquivo .pjob…',{act:'importarPjob',icon:'folder',cls:'sm'})}</header>${tabelaProgramas(L)}</section>`;
}
function vDispositivos(){
  const c=S.camConectada;
  return `${cabecalho('Dispositivos','Fonte sintética disponível nesta demonstração.',btn('Procurar de novo',{act:'procurarCam',cls:'sm',busy:!!S.buscando,dis:S.buscando?'Procurando…':''}))}
  <section class="panel"><div class="scroll-x"><table><thead><tr><th>Dispositivo</th><th>Identificador</th><th>Estado</th><th>Resolução</th><th>Programas que usam</th></tr></thead><tbody>
    ${camerasPosto().map(x=>`<tr><td><b>${esc(x.nome)}</b>${x.ativa&&x.dev?' <span class="muted">· em uso</span>':''} ${og('hoje')}</td><td class="mono">${esc(x.id)}</td><td>${x.est==='AUSENTE'?'<span class="chip c-err">ausente</span>':x.est==='DETECTADA'?'<span class="chip c-info">detectada</span>':'<span class="chip c-ok">conectada</span>'}</td><td class="mono">${x.res}</td><td>${S.recentes.filter(r=>r.cam===x.id).length}</td></tr>`).join('')}
    <tr><td><b>Hikrobot MV-CS050-60GC</b> ${og('futuro','Exige SDK MVS do fabricante')}</td><td class="mono">gige:MV-CS050-60GC</td><td><span class="chip c-neu">incompatível</span></td><td class="muted">requer driver GigE · versão futura</td><td>${S.recentes.filter(r=>r.cam==='gige:MV-CS050-60GC').length}</td></tr>
  </tbody></table></div></section>`;
}
function vInicio(){
  const L=filtrarProgramas(S.progBusca), vis=L.slice(0,6);
  return `${cabecalho('Início','Posto de inspeção visual')}
  <div class="heros">
    <section class="hero h-prod"><div class="h-txt"><span class="h-ey"><span class="h-ico">${ICON.producao}</span>Produção</span><h2>Executar em produção</h2><p>Abrir e executar um programa de inspeção (.pjob). Sem login.</p>${btn('Abrir programa…',{act:'abrirProducao',icon:'folder',cls:'primary h-cta laranja'})}</div><div class="h-img" style="background-image:url(assets/banner-producao.jpg)" aria-hidden="true"></div></section>
    <section class="hero h-eng"><div class="h-txt"><span class="h-ey"><span class="h-ico">${ICON.wrench}</span>Engenharia</span><h2>Entrar na engenharia</h2><p>Criar e editar programas de inspeção. Prévia de leitura sem senha.</p>${btn('Acessar engenharia…',{act:'abrirEngenharia',icon:'wrench',cls:'primary h-cta'})}</div><div class="h-img" style="background-image:url(assets/banner-engenharia.jpg)" aria-hidden="true"></div></section>
  </div>
  <section class="panel"><header><span class="ph-ico">${ICON.hist}</span><div><h2>Programas recentes</h2><p class="reason" style="margin:0">Últimos programas abertos neste posto de inspeção.</p></div><span class="sp"></span>${buscaProg()}${btn('Abrir arquivo .pjob…',{act:'importarPjob',icon:'folder',cls:'sm'})}</header>
    ${tabelaProgramas(vis)}
    <div class="tb-foot"><span class="reason">Mostrando ${vis.length} ${S.progBusca?'de '+L.length+' encontrados':'mais recentes de '+S.recentes.length+' programas'}.</span><button type="button" class="linkbtn" data-act="go" data-arg="programas" data-key="go:programas">Ver todos os programas →</button></div></section>`;
}
function histLinhas(){ const b=S.histBusca.trim().toLowerCase(); return S.hist.slice().reverse().filter(h=>(S.histFiltro==='todos'||h.g===S.histFiltro)&&(S.histProg==='todos'||h.job===S.histProg)&&(!b||(h.id+' '+h.motivo+' '+(h.sn||'')).toLowerCase().includes(b))); }
function vHist(){
  const rows=histLinhas();
  const sel=S.hist.find(h=>h.id===S.histSel);
  const progs=[...new Set(S.hist.map(h=>h.job))];
  const filtrado=S.histFiltro!=='todos'||S.histProg!=='todos'||S.histBusca;
  return `${cabecalho(`Histórico ${og('hoje','Existe hoje; evidência por política é nova')}`,'Ciclos registrados neste posto.')}
  <div class="row" style="gap:12px;align-items:flex-end">
    <label class="field"><span>Buscar</span><input id="hist-busca" type="text" data-f="histBusca" value="${esc(S.histBusca)}" placeholder="Ciclo, nº de série ou motivo"></label>
    <label class="field"><span>Resultado</span><select id="hist-filtro" data-f="histFiltro"><option value="todos">Todos</option>${['PASS','FAIL','ERROR'].map(g=>`<option ${S.histFiltro===g?'selected':''}>${g}</option>`).join('')}</select></label>
    <label class="field"><span>Programa</span><select id="hist-prog" data-f="histProg"><option value="todos">Todos</option>${progs.map(p=>`<option ${S.histProg===p?'selected':''}>${esc(p)}</option>`).join('')}</select></label>
    ${filtrado?btn('Limpar filtros',{act:'limparFiltros',cls:'ghost sm'}):''}
    <span style="flex:1"></span><span class="reason">${rows.length} de ${S.hist.length} ciclos</span></div>
  <div class="stage-split">
    <section class="panel"><div class="scroll-x"><table><thead><tr><th>Ciclo</th><th>Data</th><th>Nº de série</th><th>Programa</th><th>Resultado</th><th>Motivo</th></tr></thead><tbody>
    ${rows.length?rows.map(h=>`<tr class="click ${h.id===S.histSel?'sel':''}" data-act="histSel" data-arg="${h.id}" data-key="histSel:${h.id}" tabindex="0"><td class="mono">${h.id}</td><td class="mono">${h.hora}</td><td class="mono">${esc(h.sn||'—')}</td><td>${esc(h.job)}</td><td>${chipG(h.g)}</td><td>${esc(h.motivo)}</td></tr>`).join(''):'<tr><td colspan="6" class="muted">Nenhum ciclo com esses filtros.</td></tr>'}
    </tbody></table></div></section>
    <section class="panel"><header><h2>Detalhe do ciclo</h2></header><div class="body" id="hist-det" style="display:flex;flex-direction:column;gap:12px">${sel?vCicloDet(sel,'hist-cv'):'<p class="muted" style="margin:0">Selecione um ciclo na tabela.</p>'}</div></section>
  </div>`;
}
function jobDoCiclo(c){ return (c.jobUid&&jobPorUid(c.jobUid))||Object.values(S.arquivos).find(j=>j.nome===c.job)||null; }
function vHistParaDs(c){ const job=jobDoCiclo(c); if(!job) return '<div class="note fut">O programa deste ciclo não está na pasta de programas. A imagem não pode ir para um dataset.</div>';
  const L=dsDoJob(job), ja=L.find(d=>d.imagens.some(i=>i.deFrame==='hist:'+c.id));
  if(ja) return `<div class="note">Esta imagem já está no dataset “${esc(ja.nome)}” de ${esc(job.nome)}.</div>`;
  return `<div class="row hist-ds" style="gap:8px;align-items:flex-end;flex-wrap:wrap"><label class="field"><span>Dataset de ${esc(job.nome)}</span><select id="hist-ds">${L.map(d=>`<option value="${d.id}">${esc(d.nome)} (${d.imagens.length})</option>`).join('')||'<option value="">Dataset 1 (novo)</option>'}</select></label>
    <label class="field"><span>Esperado</span><select id="hist-gt"><option value="">sem rótulo</option><option>GOOD</option><option>BAD</option></select></label>${btn('Adicionar ao dataset',{act:'histParaDs',arg:c.id,icon:'plus',cls:'sm'})}</div>`; }
// detalhe de ciclo: só mostra o que foi gravado no momento do ciclo
function vCicloDet(c,cvId){
  const ferr=c.ferr||[];
  return `<dl class="res-box"><dt>Ciclo</dt><dd class="mono">${c.id}</dd><dt>Horário</dt><dd>${c.hora}</dd><dt>Programa</dt><dd>${esc(c.job)}</dd>${c.sn?`<dt>Nº de série</dt><dd class="mono">${esc(c.sn)}</dd>`:''}<dt>Câmera</dt><dd class="mono">${esc(c.cam)}</dd><dt>Resultado</dt><dd>${chipG(c.g)}</dd><dt>Motivo</dt><dd>${esc(c.motivo)}</dd>${c.loc?`<dt>Localizar</dt><dd class="mono">${esc(fmtLoc(c.loc))}</dd>`:''}${c.ms!=null?`<dt>Tempo</dt><dd class="mono">${ms(c.ms)}</dd>`:''}</dl>
  ${c.res?`<div class="scroll-x"><table><thead><tr><th>Ferramenta</th><th>Medida</th><th>Decisão</th><th>Tempo</th></tr></thead><tbody>${ferr.map(t=>{ const r=c.res[t.id]; return `<tr><td>${esc(t.nome)}</td><td class="mono">${r?.medida!==undefined?fmtMedida(t.tipo?t:{tipo:r.blobs?'blobs':r.dx!==undefined?'modelo':r.diferentes!==undefined?'diferenca':r.brancos!==undefined?'binarizacao':'intensidade'},r.medida):'—'}</td><td>${r?chipG(r.decisao):''}${r?.motivo?` <span class="reason">${esc(r.motivo)}</span>`:''}</td><td class="mono">${r?.ms!==undefined?ms(r.ms):'—'}</td></tr>`; }).join('')}</tbody></table></div>`:'<div class="note fut">Sem resultado de ferramenta: o sistema não concluiu o ciclo.</div>'}
  <div><span class="eyebrow">Evidência ${og('novo','A versão 1.0 não guarda imagem (pendência 5)')}</span></div>
  ${c.evidFalhou?`<div class="note err">A imagem deste ciclo não está em ${esc(S.cfg.hist)}\\${esc(c.dia||'')}.</div>`:c.evid?`<canvas id="${cvId}" width="480" height="300" style="width:100%;border-radius:8px;background:var(--stage)"></canvas>${cvId==='hist-cv'?vHistParaDs(c):''}`:`<div class="note fut">Imagem não armazenada. ${c.g==='ERROR'&&!c.res?'A captura falhou.':`Política do ciclo: <b>${POLITICA[c.politica]||'—'}</b>.`}</div>`}`;
}
function vConfig(){
  const e=S.cfgErro||{}, ec=S.cfgCampoErro||{};
  return `${cabecalho('Configurações','Pastas, dados e senha deste posto.')}
  <div class="two">
    <section class="panel"><header><h2>Arquivos e dados</h2></header><div class="body" style="display:flex;flex-direction:column;gap:12px">
      <label class="field"><span>Pasta padrão dos .pjob</span><input id="cfg-pasta" type="text" data-f="cfg.pasta" value="${esc(S.cfg.pasta)}" ${MODO_LOCAL?'readonly':''}></label>
      <label class="field"><span>Pasta do histórico e das evidências</span><input id="cfg-hist" type="text" data-f="cfg.hist" value="${esc(S.cfg.hist)}" ${MODO_LOCAL?'readonly':''}></label>
      <label class="field"><span>Guardar histórico por (dias)</span><input id="cfg-ret" type="number" min="1" step="1" data-f="cfg.retencao" value="${esc(S.cfg.retencao)}" ${ec.retencao?'aria-invalid="true" aria-describedby="err-ret"':''}>${ec.retencao?`<span class="err" id="err-ret">${ec.retencao}</span>`:''}</label>
      <label class="field"><span>Limite de imagens recentes por sessão</span><input id="cfg-lim" type="number" min="5" max="200" step="1" data-f="cfg.limite" value="${esc(S.cfg.limite)}" ${ec.limite?'aria-invalid="true" aria-describedby="err-lim"':''}>${ec.limite?`<span class="err" id="err-lim">${ec.limite}</span>`:''}</label>
      <label class="field"><span>Idioma</span><select id="cfg-lang"><option>Português (Brasil)</option></select></label>
      <div class="row">${btn('Quick Setup',{act:'x',dis:'Disponível em versão futura',disVisivel:true})}<span class="reason">Disponível em versão futura.</span></div>
    </div></section>
    <section class="panel"><header><h2>Senha da engenharia</h2></header><form class="body" style="display:flex;flex-direction:column;gap:12px" data-form="senha">
      <label class="field"><span>Senha atual</span><input id="s-atual" type="password" autocomplete="current-password" ${e.atual?'aria-invalid="true" aria-describedby="err-sa"':''}>${e.atual?`<span class="err" id="err-sa">${e.atual}</span>`:''}</label>
      <label class="field"><span>Nova senha</span><input id="s-nova" type="password" autocomplete="new-password" ${e.nova?'aria-invalid="true" aria-describedby="err-sn"':''}>${e.nova?`<span class="err" id="err-sn">${e.nova}</span>`:''}</label>
      <label class="field"><span>Confirmação</span><input id="s-conf" type="password" autocomplete="new-password" ${e.conf?'aria-invalid="true" aria-describedby="err-sc"':''}>${e.conf?`<span class="err" id="err-sc">${e.conf}</span>`:''}</label>
      <div class="row end"><button type="submit" class="btn primary">Trocar senha</button></div>
      <span class="reason">Senha única da equipe de engenharia. Ela não identifica a pessoa.</span>
    </form></section>
  </div>`;
}

/* ---------------- engenharia ---------------- */
function vEngHead(){
  const r=readiness(), d=sujo();
  // menu Arquivo à esquerda, como nos programas de Windows (referência: Creality Print)
  const mi=(t,act,{arg='',atalho='',dis=false,icon=''}={})=>`<button role="menuitem" type="button" data-act="${act}" data-arg="${esc(arg)}" data-key="${esc(act+':'+arg)}" ${dis?'aria-disabled="true"':''}><span class="mi-ico">${icon?ICON[icon]:''}</span><span class="mi-t">${t}</span><span class="mi-k mono">${atalho}</span></button>`;
  const rec=S.recentes.filter(x=>x.k!==S.job.pasta+'\\'+S.job.nome).slice(0,6);
  const menu=`<div class="pop menu arquivo" role="menu" aria-label="Arquivo">
      ${mi('Novo programa','novoPrograma',{atalho:'Ctrl+N'})}
      ${mi('Abrir programa…','abrirOutro',{atalho:'Ctrl+O',icon:'folder'})}
      <div class="mi-sub" role="none"><button role="menuitem" type="button" aria-haspopup="menu" data-act="x" data-key="recentes:"><span class="mi-ico"></span><span class="mi-t">Programas recentes</span><span class="mi-k">›</span></button>
        <div class="pop menu sub" role="menu" aria-label="Programas recentes">${rec.map(x=>mi(esc(x.nome),'abrirRecente',{arg:x.k})).join('')||'<span class="reason" style="padding:8px 12px;display:block">Nenhum outro programa</span>'}</div></div>
      <hr>
      ${mi('Salvar','salvar',{atalho:'Ctrl+S',dis:!d&&!S.novo,icon:'save'})}
      ${mi('Salvar como…','salvarComo',{atalho:'Ctrl+Shift+S'})}
      <hr>
      ${mi('Importar imagens…','importarImg',{arg:'frame'})}
      ${mi('Atalhos de teclado','modal',{arg:'atalhos'})}
      <hr>
      ${mi('Sair da engenharia','sairEng',{icon:'back'})}
    </div>`;
  return `<header class="ws-head">
    <div class="popwrap"><button type="button" class="btn sm arq" id="btn-arquivo" data-act="pop" data-arg="arquivo" data-key="pop:arquivo" aria-haspopup="menu" aria-expanded="${S.pop==='arquivo'}">${ICON.menu}Arquivo${ICON.down}</button>${S.pop==='arquivo'?menu:''}</div>
    ${btn('Abrir programa (Ctrl+O)',{act:'abrirOutro',icon:'folder',cls:'icon ghost sm'})}
    ${btn('Salvar (Ctrl+S)',{act:'salvar',icon:'save',cls:'icon sm '+(d||S.novo?'primary':'ghost'),id:'btn-salvar'})}
    <span class="hsep" aria-hidden="true"></span>
    <div class="job">${S.renomear?`<label class="sr-only" for="nome-prog">Nome do programa</label><input id="nome-prog" class="nome-prog" type="text" value="${esc(S.job.nome.replace(/\.pjob$/i,''))}" data-key="nomeProg:" autocomplete="off" spellcheck="false">`:`<button type="button" class="nome-prog" data-act="renomear" data-key="renomear:" title="Renomear o programa">${esc(S.job.nome)}${d?' *':''}${ICON.lapis}</button>`}${d?'<span class="chip c-warn">NÃO SALVO</span>':''}${S.renomear?'':`<span class="mono muted">${esc(S.job.pasta)}</span>`}</div>
    <span class="space"></span>
  </header>`;
}
function vReadyPop(r){
  const ic={ok:'<span class="chip c-ok">OK</span>',err:'<span class="chip c-err">ERRO</span>',warn:'<span class="chip c-warn">AVISO</span>',opt:'<span class="chip c-neu">OPCIONAL</span>',na:'<span class="chip c-neu">N/A</span>'};
  return `<div class="pop" role="dialog" aria-label="Prontidão do job"><header class="row"><b style="flex:1">Prontidão do job</b>${helpBtn('prontidao')}</header>
  <ul>${r.L.map(x=>`<li>${ic[x.s]}<span>${esc(x.t)}${x.fix?` <button type="button" class="btn ghost sm" data-act="corrigir" data-arg="${x.fix}:${x.sel||''}" data-key="corrigir:${x.fix}:${x.sel||''}">Corrigir</button>`:''}</span><small>${esc(x.d)}</small></li>`).join('')}</ul></div>`;
}
function vStages(){
  // trilho centralizado; Início na ponta esquerda e a ajuda da ordem do motor na direita
  // a prontidão do job mora nas etapas: cada uma mostra os itens dela no hover e no foco, com contador visível
  const r=readiness(), ic={ok:'<span class="chip c-ok">OK</span>',err:'<span class="chip c-err">ERRO</span>',warn:'<span class="chip c-warn">AVISO</span>',opt:'<span class="chip c-neu">OPCIONAL</span>',na:'<span class="chip c-neu">N/A</span>'};
  return `<div class="stages-bar"><div class="sb-l">${btn('Início',{act:'sairEng',icon:'home',cls:'ghost sm'})}</div><nav class="stages" aria-label="Etapas do programa">${ETAPAS.map(([id,t],i)=>{ const [s,c]=estadoEtapa(id); const its=r.L.filter(x=>x.e===id), ne=its.filter(x=>x.s==='err').length, nw=its.filter(x=>x.s==='warn').length;
    const badge=ne?`<span class="sbadge err" aria-label="${ne} erro${ne>1?'s':''}">${ne}</span>`:nw?`<span class="sbadge warn" aria-label="${nw} aviso${nw>1?'s':''}">${nw}</span>`:'';
    const pop=`<div class="stage-pop" role="tooltip" id="sp-${id}"><b>${t} · <span class="st-${c}">${s}</span></b><ul>${its.map(x=>`<li>${ic[x.s]}<span>${esc(x.t)}<small>${esc(x.d)}</small></span>${x.fix&&(x.fix!==S.stage||x.sel)?`<button type="button" class="btn ghost sm" data-act="corrigir" data-arg="${x.fix}:${x.sel||''}" data-key="corrigir:${x.fix}:${x.sel||''}">Corrigir</button>`:''}</li>`).join('')}</ul></div>`;
    return `${i?'<span class="stage-sep" aria-hidden="true">›</span>':''}<div class="stage-item"><button type="button" class="stage-btn sk-${c}" data-act="stage" data-arg="${id}" data-key="stage:${id}" aria-describedby="sp-${id}" ${S.stage===id?'aria-current="step"':''}><span class="n">${i+1}</span><span class="t"><b>${t}</b></span>${badge}</button>${pop}</div>`; }).join('')}
  </nav><div class="sb-r"></div></div>`;
}
function vEng(){
  let body='';
  if(S.stage==='inspecoes') body=vInspecoes();
  else body=`<div class="stage-page"><div class="inner">${({conectar:vConectar,localizar:vLocalizar,disparo:vDisparo,debug:vDebug,saida:vSaida})[S.stage]()}</div></div>`;
  return `<div class="ws ws-eng">${vEngHead()}${vStages()}${body}</div>`;
}

/* --- Inspeções: três colunas --- */
let memoVivo={ img:null, fp:null, val:null };
function resultadoAtual(){
  const it=imagemDe(S.src); if(!it) return null;
  if(S.src.kind==='live'){ const f=fp(S.job); if(memoVivo.img===it.img&&memoVivo.fp===f) return memoVivo.val;
    const val={ ...rodarJob(S.job,it.img), fp:f, vivo:true }; memoVivo={ img:it.img, fp:f, val }; return val; }
  /* imagem recente ou do dataset: roda o programa de novo quando ele mudou (revisão do painel, 03/11: cada ajuste
     apagava a medida até clicar em testar). O job inteiro leva poucos milissegundos. */
  const f=fp(S.job); if(!it.testado||it.testado.fp!==f||it.testado.parcial) testarImagem(it);
  return it.testado;
}
function vInspecoes(){
  const t=tool(S.sel), mx=S.maxImg;
  return `<div class="ed ${S.hideL||mx?'hide-left':''} ${S.hideR||mx?'hide-right':''}">
    <aside class="col left" aria-label="O que inspecionar">${vListaFerr()}</aside>
    <section class="center" aria-label="Onde inspecionar">${vCanvasBar()}<div class="stage-wrap" id="stage-wrap"><canvas id="cv-main" width="960" height="600" aria-label="Imagem da peça com as regiões de inspeção" class="${S.desenhar?'drawing':''}"></canvas>${vGlob()}${vFrameMeta()}${S.desenhar?`<div class="draw-hint">Arraste na imagem para desenhar a região de ${esc(tool(S.desenhar)?.nome||'')} ${btn('Cancelar',{act:'cancelarDesenho',cls:'sm'})}</div>`:''}${S.voltarDebug?`<div class="back-debug">${btn('Voltar ao Debug',{act:'voltarDebug',icon:'back',cls:'navy sm'})}</div>`:''}${vLegenda()}</div>${mx?'':vFilm()}</section>
    <aside class="col right" aria-label="Como inspecionar">${t?vInspector(t):'<div class="sec muted">Nenhuma ferramenta. Use Adicionar inspeção.</div>'}</aside>
  </div>`;
}
function vLegenda(){ return `<div class="legend" aria-hidden="true"><span><i class="lg-pass"></i>PASS</span><span><i class="lg-fail"></i>FAIL</span><span><i class="lg-na"></i>sem resultado</span><span><i class="lg-sel"></i>selecionada</span></div>`; }
function vListaFerr(){
  const res=resultadoAtual(); const n=S.job.tools.length;
  const algumaVisivel=S.job.tools.some(t=>!S.ocultas.has(t.id));
  return `<div class="colhead"><h3>Ferramentas</h3>${n?btn(algumaVisivel?'Ocultar todas na imagem':'Mostrar todas na imagem',{act:'olhoTodas',icon:algumaVisivel?'eye':'eyeOff',cls:'icon ghost sm olho-todas',tip:(algumaVisivel?'Ocultar todas':'Mostrar todas')+' na imagem'}):''}${btn('Recolher ferramentas',{act:'toggleL',icon:'panelL',cls:'icon ghost sm'})}</div>
  <ul class="tool-list" aria-label="Ferramentas do programa">${S.job.tools.map((t,i)=>{ const c=configDe(t); const r=res?.res?.[t.id]; const stale=res&&res.fp!==fp(S.job)&&!res.vivo;
    const est=t.obrigatoria&&!t.ativa?'<span class="st-err">obrigatória desligada</span>':!t.ativa?'desligada':c.estado!=='completa'?`<span class="st-err">${c.estado==='erro'?'erro':'incompleta'}</span>`:'';
    const vis=!S.ocultas.has(t.id);
    return `<li class="tool-row ${t.id===S.sel?'sel':''} ${vis?'':'oculta'}"><button type="button" class="olho" data-act="olho" data-arg="${t.id}" data-key="olho:${t.id}" aria-pressed="${vis}" aria-label="${vis?'Ocultar':'Mostrar'} ${esc(t.nome)} na imagem" data-tip="${vis?'Ocultar na imagem (H)':'Mostrar na imagem (H)'}">${vis?ICON.eye:ICON.eyeOff}</button><button type="button" class="pick" ${t.id===S.sel?'aria-current="true"':''} data-act="sel" data-arg="${t.id}" data-key="sel:${t.id}"><b>${esc(t.nome)}</b><small>${t.obrigatoria?'<span class="req">OBRIG.</span>':'<span class="opt">OPC.</span>'} ${t.intencao}${est?' · '+est:''}</small></button>
      <span>${stale?'<span class="chip c-stale">TESTE ANTIGO</span>':(r?chipG(r.decisao):'')}</span>
      <div class="popwrap">${btn('Ações de '+t.nome,{act:'pop',arg:'tm:'+t.id,icon:'more',cls:'icon ghost sm'})}${S.pop==='tm:'+t.id?`<div class="pop menu" role="menu" style="width:200px;padding:6px">
        <button type="button" role="menuitem" data-act="mover" data-arg="${t.id}:-1" ${i===0?'aria-disabled="true"':''}>Mover para cima</button>
        <button type="button" role="menuitem" data-act="mover" data-arg="${t.id}:1" ${i===n-1?'aria-disabled="true"':''}>Mover para baixo</button>
        <button type="button" role="menuitem" data-act="copiar" data-arg="${t.id}">Copiar</button>
        <button type="button" role="menuitem" data-act="colar" ${S.clip?'':'aria-disabled="true"'}>Colar${S.clip?` (${esc(S.clip.nome)})`:''}</button>
        <button type="button" role="menuitem" data-act="excluirFerr" data-arg="${t.id}" style="color:var(--err)">Excluir…</button></div>`:''}</div></li>`; }).join('')}</ul>
  <div class="sec"><div class="row">${btn('Adicionar inspeção',{act:'modal',arg:'biblioteca',icon:'plus',id:'btn-add'})}${btn('Duplicar',{act:'duplicar',icon:'copy',cls:'sm',dis:tool(S.sel)?'':'Selecione uma ferramenta',tip:'Duplica a ferramenta com a região deslocada'})}</div></div>
  <div class="sec"><div class="row"><span class="eyebrow" style="flex:1">Decisão da peça</span>${helpBtn('saida')}</div><div class="reason">PASS só com todas as obrigatórias aprovadas.</div><button type="button" class="linkbtn" data-act="stage" data-arg="saida" data-key="stage:saida">Ver regra na Saída</button></div>`;
}
/* dataset dentro de Inspeções: escolher, criar e rotular sem ir ao Debug */
function vDsBar(){ const d=dsImgs().find(x=>x.id===S.src.id);
  return `<div class="ds-bar"><label class="sr-only" for="ds-sel-insp">Dataset</label><select id="ds-sel-insp" data-f="dsAtivo" data-key="dsSelInsp:">${dsDoJob().map(x=>`<option value="${x.id}" ${x.id===dsAtual()?.id?'selected':''}>${esc(x.nome)} (${x.imagens.length})</option>`).join('')}${dsDoJob().length?'':'<option value="">Nenhum dataset</option>'}</select>${btn('Novo dataset',{act:'modal',arg:'dsNovo',icon:'plus',cls:'icon ghost sm',tip:'Novo dataset'})}${btn('Copiar dataset de outro programa',{act:'modal',arg:'dsCopiar',icon:'copy',cls:'icon ghost sm',tip:'Copiar de outro programa'})}${d?`<label class="sr-only" for="gt-insp">Esperado</label><select id="gt-insp" data-gt="${d.id}" class="gt-sel gt-${(d.gt||'nada').toLowerCase()}" title="Resultado esperado desta imagem"><option value="" ${!d.gt?'selected':''}>sem rótulo</option><option ${d.gt==='GOOD'?'selected':''}>GOOD</option><option ${d.gt==='BAD'?'selected':''}>BAD</option></select>`:''}</div>`; }
function vCanvasBar(){
  const k=S.src.kind, t=tool(S.sel), it=imagemDe(S.src);
  const semImg=!it?(k==='live'?'Sem imagem da câmera':'Sem imagem'):'';
  const ds=dsImgs(), di=k==='ds'?ds.findIndex(d=>d.id===S.src.id):-1;
  return `<div class="canvas-bar">${S.hideL&&!S.maxImg?btn('Mostrar ferramentas',{act:'toggleL',icon:'panelL',cls:'icon ghost sm'}):''}
    <div class="src" role="group" aria-label="Origem da imagem"><button type="button" data-act="src" data-arg="live" data-key="src:live" aria-pressed="${k==='live'}">Ao vivo</button><button type="button" data-act="src" data-arg="frame" data-key="src:frame" aria-pressed="${k==='frame'}">Imagens recentes</button><button type="button" data-act="src" data-arg="ds" data-key="src:ds" aria-pressed="${k==='ds'}">Dataset</button></div>
    ${k==='ds'?vDsBar():''}
    ${vModoVista()}
    ${k==='ds'?`<div class="row" style="gap:4px;flex-wrap:nowrap">${btn('Imagem anterior',{act:'dsNav',arg:'-1',icon:'back',cls:'icon sm',dis:di>0?'':'Primeira imagem'})}<span class="mono" style="min-width:64px;text-align:center">${di+1} / ${ds.length}</span>${btn('Próxima imagem',{act:'dsNav',arg:'1',icon:'fwd',cls:'icon sm',dis:di<ds.length-1?'':'Última imagem'})}</div>`:''}
    ${btn('Capturar',{act:'capturar',icon:'cam',dis:S.camConectada?'':'Câmera ausente. Reconecte em CONECTAR.',id:'btn-cap'})}
    ${btn('Testar job',{act:'testarJob',icon:'play',cls:'navy',dis:semImg,tip:'Roda todas as ferramentas na imagem (Espaço)'})}
    <span style="flex:1"></span>
    ${btn(S.verFiltro?'Ver imagem original':'Ver imagem processada',{act:'verFiltro',cls:'ghost sm',tip:(S.verFiltro?'Mostrar a imagem original na ROI':'Mostrar na ROI a imagem processada por cada ferramenta')+' (B)'})}
    ${btn(S.maxImg?'Restaurar painéis':'Maximizar imagem',{act:'maxImg',icon:S.maxImg?'min':'max',cls:'icon ghost sm',tip:(S.maxImg?'Restaurar painéis':'Maximizar imagem')+' (F)'})}
    ${S.hideR&&!S.maxImg?btn('Mostrar propriedades',{act:'toggleR',icon:'panelR',cls:'icon ghost sm'}):''}
  </div>`;
}
function vModoVista(){ const m=modoVista(), lig=locDe(S.job).ativo;
  return `<div class="src" role="group" aria-label="Vista da imagem">${[['quadro','Quadro inteiro'],['area','Área de trabalho'],['peca','Seguir peça']].map(([v,r])=>`<button type="button" data-act="vistaModo" data-arg="${v}" data-key="vista:${v}" aria-pressed="${m===v}" ${v==='peca'&&!lig?'disabled title="Ligue o Localizar na etapa 2"':''}>${r}</button>`).join('')}</div>${helpBtn('vista')}`; }
function vGlob(){
  const it=imagemDe(S.src);
  if(!it) return `<div class="glob"><span class="chip c-err">AUSENTE</span><span>${S.src.kind==='live'?'Sem imagem da câmera. Reconecte em CONECTAR ou use outra origem.':'Sem imagem nesta origem.'}</span></div>`;
  const r=resultadoAtual(); if(!r) return `<div class="glob"><span class="chip c-neu">NÃO TESTADA</span><span>Use Testar job</span></div>`;
  if(!r.vivo && r.fp!==fp(S.job)) return `<div class="glob"><span class="chip c-stale">DESATUALIZADO</span><span>Parâmetros mudaram depois do teste</span><button type="button" class="btn sm" data-act="testarJob" data-key="testarJob:glob">Testar de novo</button></div>`;
  if(r.parcial) return `<div class="glob"><span class="chip c-info">SÓ ${esc(r.parcial)}</span><span>Teste de uma ferramenta; não é resultado da peça</span></div>`;
  return `<div class="glob" role="status"><span class="eyebrow" style="color:#c9d6e3">Peça</span><span class="big">${chipG(r.glob.g)}</span><span>${esc(r.glob.txt)}</span><span class="mono" style="color:#c9d6e3">${ms(r.ms)}</span></div>`;
}
function vFrameMeta(){
  const k=S.src.kind; const it=imagemDe(S.src);
  if(k==='live') return `<div class="frame-meta">AO VIVO · ${S.camConectada?(CAM.ok?esc(CAM.rot):S.job.camera.id):'sem câmera'} · 480×300 ${og('hoje','Webcam')}</div>`;
  if(!it) return '';
  const quando=it.testado?`testada ${it.testado.hora||''}`:'NÃO TESTADA';
  return `<div class="frame-meta">${k==='frame'?'IMAGEM RECENTE':'DATASET'} ${it.id} · ${k==='frame'?it.hora:esc(it.origem)}${k==='ds'?` · esperado ${it.gt||'sem rótulo'}`:''} · ${quando}</div>`;
}
function alvoFrames(){ return S.multi.size?[...S.multi]:(S.src.kind==='frame'?[S.src.id]:[]); }
function vFilm(){
  const fr=S.frames, al=alvoFrames(), lim=+S.cfg.limite||40;
  const semSel=al.length?'':'Selecione uma imagem recente';
  return `<div class="film ${S.filmFechado?'collapsed':''}" aria-label="Imagens recentes"><div class="film-head">${btn(S.filmFechado?'Mostrar imagens recentes':'Recolher imagens recentes',{act:'filme',icon:S.filmFechado?'up':'down',cls:'icon ghost sm'})}<h3>Imagens recentes ${og('novo')}</h3><span class="reason">temporárias · ${fr.length}/${lim}</span>${helpBtn('filme')}<span style="flex:1"></span>
    ${btn(al.length>1?`Adicionar ${al.length} ao Dataset`:'Adicionar ao Dataset',{act:'addDs',icon:'plus',cls:'sm',dis:semSel})}
    ${btn(al.length>1?`Excluir ${al.length}`:'Excluir',{act:'excluirFrames',icon:'trash',cls:'sm danger',dis:semSel})}
    <span style="width:14px"></span>${btn('Limpar',{act:'limparFrames',cls:'sm ghost',dis:fr.length?'':'Nada para limpar'})}</div>
    <div class="thumbs" role="group" aria-label="Capturas temporárias">${fr.length?fr.map(f=>{ const st=!f.testado?'<span class="chip c-neu">NÃO TESTADA</span>':(f.testado.fp!==fp(S.job)?'<span class="chip c-stale">TESTE ANTIGO</span>':f.testado.glob?chipG(f.testado.glob.g):'<span class="chip c-info">1 FERRAMENTA</span>'); const on=S.src.kind==='frame'&&S.src.id===f.id;
      return `<button type="button" class="thumb ${S.multi.has(f.id)?'multi':''}" data-act="frame" data-arg="${f.id}" data-key="frame:${f.id}" aria-pressed="${on||S.multi.has(f.id)}" aria-label="Imagem ${f.id}, ${f.hora}"><canvas data-thumb="${f.id}" width="104" height="65"></canvas><span class="meta"><span>${f.id} · ${f.hora}</span></span><span class="meta">${st}</span></button>`; }).join(''):'<div class="film-empty">Nenhuma captura nesta sessão.</div>'}</div></div>`;
}
const FMT_P={ int:v=>String(Math.round(v)), pct:v=>Math.round(v)+'%', px:v=>milhar(v)+' px', n:v=>String(Math.round(v)), w:v=>(v<0?'−':'')+pesoFixo(v), pxl:v=>v?milhar(v)+' px':'sem limite' };
/* fórmula do canal Personalizado com largura fixa: os três pesos sempre com sinal e 3 casas, a soma com 3 dígitos.
   Assim a linha não muda de tamanho enquanto os pesos são arrastados (o painel pulava em 02/11). */
const pesoFixo=v=>Math.abs(v).toFixed(3).replace('.',',');
function fmtCanal(t){ if(t.p.canal==='cinza') return '0,299·R + 0,587·G + 0,114·B'; if(t.p.canal==='rg') return 'máx(0, R − G)'; if(t.p.canal==='h') return 'matiz 0–360° → 0–255'; if(t.p.canal==='s') return '(máx − mín) ÷ máx · 255'; if(t.p.canal!=='pers') return t.p.canal.toUpperCase();
  const c=canalDe(t), k=Math.round(c.k); return `${c.r<0?'−':' '}${pesoFixo(c.r)}·R ${c.g<0?'−':'+'} ${pesoFixo(c.g)}·G ${c.b<0?'−':'+'} ${pesoFixo(c.b)}·B ${k<0?'−':'+'} ${String(Math.abs(k)).padStart(3,' ')}`; }
function vInspector(t){
  const res=resultadoAtual(); const r=res?.res?.[t.id]; const stale=res&&!res.vivo&&res.fp!==fp(S.job); const c=configDe(t);
  const FMTS=FMT_P;
  const UN={ px:'px', pxl:'px', pct:'%' };
  const rg=(campo,rot,min,max,step,fk,hk)=>`<div class="field"><span>${rot}${hk?' '+helpBtn(hk):''}</span><div class="range"><input id="f-${t.id}-${campo}" type="range" min="${min}" max="${max}" step="${step}" value="${t.p[campo]}" data-p="${campo}" data-fmt="${fk}" aria-label="${rot}"><input type="number" class="num" id="n-${t.id}-${campo}" min="${min}" max="${max}" step="${step}" value="${+(+t.p[campo]).toFixed(3)}" data-pn="${campo}" aria-label="${rot}"><span class="un">${UN[fk]||''}</span></div></div>`;
  /* passo: só título; a fórmula fica no "?". Exceção: a fórmula do canal Personalizado, que é o valor da mistura */
  const passo=(n,tit,form,id)=>{ const fv=id==='canal'&&t.p.canal==='pers'; return `<div class="passo${fv?' pf-linha':''}"><span class="pn">${n}</span><b>${tit}</b>${fv?`<span class="mono pf" data-form="canal">${form}</span>`:''}</div>`; };
  const canal=()=>`<label class="field"><span>Canal ${helpBtn('canal')}</span><select id="f-${t.id}-canal" data-pc="canal">${GRUPOS_CANAL.map(([gr,L])=>`<optgroup label="${gr}">${L.map(v=>`<option value="${v}" ${t.p.canal===v?'selected':''}>${CANAIS[v]}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  const inverter=()=>`<div class="field"><span>Contar ${helpBtn('contar')}</span><div class="seg" role="group" aria-label="Contar"><button type="button" data-act="contar" data-arg="${t.id}:b" data-key="contar:b" aria-pressed="${!t.p.inverter}">Brancos</button><button type="button" data-act="contar" data-arg="${t.id}:p" data-key="contar:p" aria-pressed="${!!t.p.inverter}">Pretos</button></div></div>`;
  const formCanal=fmtCanal(t);
  const mistura=()=>{ if(t.p.canal!=='pers') return ''; iniciarMistura(t); const aberta=!S.mixFechada.has(t.id), it=imagemTrab(S.src), sepV=it?separacao(it.img,t):null;
    const cab=`<div class="mix-cab"><button type="button" class="mix-head" data-act="mixAbrir" data-arg="${t.id}" data-key="mixAbrir:${t.id}" aria-expanded="${aberta}">${aberta?ICON.up:ICON.down}<b>Mistura de cores</b><span class="sep" data-sep="${t.id}" title="Separação entre os dois grupos de cor">${sepHTML(sepV)}</span></button>${helpBtn('mistura')}</div>`;
    if(!aberta) return `<div class="mistura fechada">${cab}</div>`;
    return `<div class="mistura">${cab}${histRGBPlot(t)}<div class="row">${btn('Maximizar separação',{act:'maxSep',arg:t.id,cls:'sm',dis:it?'':'Sem imagem',tip:'Calcula os pesos na ROI da imagem atual'})}${btn('Restaurar cinza',{act:'mixCinza',arg:t.id,cls:'sm ghost',dis:ehCinza(t)?'Já está no cinza padrão':'',tip:'Pesos 0,299 · 0,587 · 0,114 e deslocamento 0'})}${helpBtn('maxSep')}</div>${S.mixAntes?.[t.id]?`<div class="row mix-ult"><span style="flex:1">${esc(S.mixAntes[t.id].acao)}${S.mixAntes[t.id].p.limiar!==t.p.limiar?` · limiar ${S.mixAntes[t.id].p.limiar} → ${t.p.limiar}`:''}${S.mixAntes[t.id].p.canal!==t.p.canal?` · canal ${esc(CANAIS[S.mixAntes[t.id].p.canal])} → ${esc(CANAIS[t.p.canal])}`:''}</span>${btn('Desfazer',{act:'mixDesfazer',arg:t.id,cls:'sm ghost',tip:'Volta ao canal, aos pesos e ao limiar de antes da mistura'})}</div>`:''}<div class="row amostras"><span class="eyebrow" style="flex:1">Amostras</span>${['b','p'].map(q=>btn((t.p.amostras?.[q]?'✓ ':'')+(q==='b'?'Branco':'Preto'),{act:'amostra',arg:t.id+':'+q,cls:'sm'+(t.p.amostras?.[q]?'':' ghost'),pressed:S.amostrando?.id===t.id&&S.amostrando.tipo===q,dis:it?'':'Sem imagem',tip:q==='b'?'Clique depois no que deve ficar branco':'Clique depois no que deve ficar preto'})).join('')}${t.p.amostras?btn('Limpar amostras',{act:'amostrasLimpar',arg:t.id,cls:'sm ghost'}):''}${helpBtn('amostras')}</div>${rg('mixR','Peso R',-4,4,0.01,'w')}${rg('mixG','Peso G',-4,4,0.01,'w')}${rg('mixB','Peso B',-4,4,0.01,'w')}${rg('mixK','Deslocamento',-510,510,1,'int')}</div>`; };
  const opc=(campo,rot,hk)=>`<div class="opc-row"><label class="check"><input id="f-${t.id}-${campo}" type="checkbox" data-pb="${campo}" ${t.p[campo]?'checked':''}> ${rot}</label>${helpBtn(hk)}</div>`;
  let campos='';
  if(t.tipo==='intensidade'){
    campos+=passo(1,'Canal',formCanal,'canal')+canal()+mistura();
    campos+=passo(2,'Média','soma ÷ pixels');
    campos+=passo(3,'Faixa aceita','mín ≤ média ≤ máx');
    campos+=`<div class="esc-bloco">${histPlot(t)}${escala(t,{campos:['min','max'],de:0,ate:255,fmt:'int',rot:['Mínimo','Máximo'],hk:'faixa',eixo:true})}</div>`;
  } else if(t.tipo==='binarizacao'||t.tipo==='blobs'){
    const blobs=t.tipo==='blobs';
    campos+=passo(1,'Canal',formCanal,'canal')+canal()+mistura();
    campos+=passo(2,'Filtro de ruído','opcional')+opc('mediana','Mediana 3×3','mediana');
    campos+=passo(3,'Binarização',formBin(t),'bin')+opc('otsu','Limiar automático (Otsu)','otsu');
    campos+=`<div class="esc-bloco">${histPlot(t)}${escala(t,{campos:['limiar'],de:0,ate:255,fmt:'int',rot:['Limiar'],hk:'limiar',eixo:true})}</div>`+inverter();
    campos+=passo(4,'Limpar','opcional')+opc('abertura','Abertura 3×3','abertura')+opc('fechamento','Fechamento 3×3','fechamento');
    if(blobs){
      campos+=passo(5,'Agrupar','8 vizinhos · mínima ≤ área ≤ máxima')+opc('furos','Preencher furos','furos')+rg('areaMin','Área mínima',1,3000,1,'px','areaMin')+rg('areaMax','Área máxima',0,20000,10,'pxl','areaMax')+opc('semBorda','Descartar blob que toca a borda','semBorda');
      campos+=passo(6,'Faixa aceita','mín ≤ blobs ≤ máx');
      campos+=`<div class="esc-bloco">${escala(t,{campos:['min','max'],de:0,ate:30,fmt:'n',rot:['Mínimo','Máximo'],hk:'faixa',eixo:true,med:true})}</div>`;
    } else {
      campos+=passo(5,'Contagem','brancos ÷ pixels × 100');
      campos+=passo(6,'Faixa aceita','mín ≤ % ≤ máx');
      campos+=`<div class="esc-bloco">${escala(t,{campos:['min','max'],de:0,ate:100,fmt:'pct',rot:['Mínimo','Máximo'],hk:'faixa',eixo:true,med:true})}</div>`;
    }
  } else if(t.tipo==='modelo'){
    campos+=passo(1,'Canal',formCanal,'canal')+canal()+mistura();
    campos+=passo(2,'Modelo','recorte da ROI na peça boa')+blocoRef(t,'modelo');
    campos+=passo(3,'Busca',`desliza o modelo ± ${Math.round(t.p.margem)} px`)+rg('margem','Margem de busca',0,60,1,'px','margem');
    campos+=passo(4,'Semelhança','correlação normalizada')+blocoMapa(t);
    campos+=`<div class="esc-bloco">${escala(t,{campos:['min'],de:0,ate:100,fmt:'pct',rot:['Semelhança mínima'],hk:'semelhanca',eixo:true,med:true})}</div>`;
    campos+=passo(5,'Deslocamento','√(dx² + dy²) ≤ máx')+`<div class="esc-bloco">${escala(t,{campos:['dMax'],de:0,ate:60,fmt:'px',rot:['Deslocamento máximo'],hk:'desl',eixo:true,med:true,medCampo:'desl',lado:'abaixo'})}</div>`;
  } else if(t.tipo==='diferenca'){
    campos+=passo(1,'Canal',formCanal,'canal')+canal()+mistura();
    campos+=passo(2,'Referência','recorte da ROI na peça boa')+blocoRef(t,'referencia');
    campos+=passo(3,'Diferença',formBin(t),'bin');
    campos+=`<div class="esc-bloco">${histPlot(t)}${escala(t,{campos:['limiar'],de:0,ate:255,fmt:'int',rot:['Limiar'],hk:'tolerancia',eixo:true})}</div>`;
    campos+=passo(4,'Limpar','opcional')+opc('abertura','Abertura 3×3','abertura')+opc('fechamento','Fechamento 3×3','fechamento');
    campos+=passo(5,'Contagem','diferentes ÷ pixels × 100');
    campos+=passo(6,'Faixa aceita','mín ≤ % ≤ máx');
    campos+=`<div class="esc-bloco">${escala(t,{campos:['min','max'],de:0,ate:100,fmt:'pct',rot:['Mínimo','Máximo'],hk:'faixa',eixo:true,med:true})}</div>`;
  }
  const R=px(t.roi);
  return `<div class="colhead"><h3>${esc(t.nome)}</h3>${btn('Recolher propriedades',{act:'toggleR',icon:'panelR',cls:'icon ghost sm'})}</div>
  <div class="sec" style="border-top:0;padding-top:0"><div class="flags"><label class="check"><input id="f-${t.id}-at" type="checkbox" data-tc="ativa" ${t.ativa?'checked':''}> Ligada</label><label class="check"><input id="f-${t.id}-obr" type="checkbox" data-tc="obrigatoria" ${t.obrigatoria?'checked':''}> Obrigatória</label></div>
    ${t.obrigatoria&&!t.ativa?`<span class="note err">${ICON.alert.replace('<svg','<svg width="16" height="16"')} Obrigatória desligada: a peça vai dar ERROR. Ligue ou marque como opcional.</span>`:''}
    <div class="row"><span class="chip c-info">${esc(TIPOS[t.tipo]?.nome||t.tipo)}</span>${og('novo','Algoritmo desta UI; packages/vision ainda tem Presença e Cor')}</div></div>
  <div class="sec" id="insp-res">${vInspRes(t,r,stale,c)}</div>
  <div class="sec">
    <label class="field"><span>Nome</span><input id="f-${t.id}-nome" type="text" data-tc="nome" value="${esc(t.nome)}" maxlength="40"></label>
    <label class="check"><input id="f-${t.id}-fp" type="checkbox" data-tc="filtroProd" ${t.filtroProd?'checked':''}> Mostrar a imagem processada na Produção</label>
    ${campos}
    ${c.estado==='erro'?`<span class="note err">${ICON.alert.replace('<svg','<svg width="16" height="16"')} ${c.motivo}. Ajuste o mínimo ou o máximo.</span>`:''}
  </div>
  <div class="sec"><div class="row"><span class="eyebrow" style="flex:1">Região de inspeção (ROI) ${og('novo','Mover, redimensionar e campos numéricos são novos')}</span>${btn('Desenhar de novo',{act:'desenhar',arg:t.id,cls:'sm ghost'})}</div>
    <div class="row">${['x','y','w','h'].map((k,i)=>`<label class="field" style="width:66px"><span>${['X','Y','Larg.','Alt.'][i]}</span><input id="f-${t.id}-r${k}" type="number" min="0" max="${k==='x'||k==='w'?W:H}" data-roi="${k}" value="${[R.x0,R.y0,R.x1-R.x0,R.y1-R.y0][i]}"></label>`).join('')}</div>
    </div>`;
}
function contaDaMedida(t,r){ if(r.medida===undefined) return '—';
  if(t.tipo==='intensidade') return `${fmtMedida(t,r.medida)} <span class="muted">= ${milhar(r.soma)} ÷ ${milhar(r.total)} px</span>`;
  if(t.tipo==='binarizacao') return `${fmtMedida(t,r.medida)} <span class="muted">= ${milhar(r.brancos)} ÷ ${milhar(r.total)} px</span>`;
  if(t.tipo==='diferenca') return `${fmtMedida(t,r.medida)} <span class="muted">= ${milhar(r.diferentes)} ÷ ${milhar(r.total)} px</span>`;
  if(t.tipo==='modelo') return `${fmtMedida(t,r.medida)} <span class="muted">· dx ${r.dx}, dy ${r.dy} px · deslocamento ${r.desl.toFixed(1).replace('.',',')} px (máx ${t.p.dMax})</span>`;
  if(t.tipo==='blobs') return `${r.medida} blob${r.medida===1?'':'s'}${r.descartados?` <span class="muted">· ${r.descartados} descartado${r.descartados>1?'s':''}</span>`:''}`;
  return fmtMedida(t,r.medida); }
function listaBlobs(t,r,stale){ if(t.tipo!=='blobs'||!r?.blobs||stale||!r.blobs.length) return '';
  return `<div class="blob-lista">${r.blobs.slice(0,12).map((b,i)=>`<span class="mono"><i style="background:${corBlob(i)}"></i>${i+1}: ${milhar(b.area)} px</span>`).join('')}${r.blobs.length>12?`<span class="muted">+${r.blobs.length-12}</span>`:''}</div>`; }
/* bloco Ensinar: botão, miniatura do recorte guardado e quando foi ensinado */
function blocoRef(t,tipo){ const r=t.p.ref, nome=tipo==='modelo'?'modelo':'referência';
  return `<div class="ref-bloco">${r?`<canvas class="ref-thumb" data-ref-thumb="${t.id}" width="${r.w}" height="${r.h}" aria-label="Recorte ensinado"></canvas>`:'<div class="ref-vazio">Sem recorte</div>'}<div class="ref-info"><span class="mono">${r?`${r.w} × ${r.h} px · ${esc(r.quando)}`:`${nome[0].toUpperCase()+nome.slice(1)} não ensinad${tipo==='modelo'?'o':'a'}`}</span>${!r||refServe(t)?'':`<span class="st-err">A ROI mudou de tamanho</span>`}${btn(r?`Ensinar de novo`:`Ensinar ${nome}`,{act:'ensinar',arg:t.id,cls:'sm'+(r?' ghost':''),dis:imagemDe(S.src)?'':'Sem imagem',tip:'Guarda o recorte da ROI na imagem atual. Use com a peça boa.'})}${helpBtn(tipo==='modelo'?'ensinarModelo':'ensinarRef')}</div></div>`; }
/* mapa da busca: cada quadrado é uma posição testada; quanto mais claro, mais parecido com o modelo; o anel laranja é a melhor */
function blocoMapa(t){ return `<figure class="mapa"><canvas data-mapa="${t.id}" width="168" height="168" aria-label="Mapa de semelhança da busca"></canvas><figcaption>Mapa da busca ${helpBtn('mapa')}</figcaption></figure>`; }
function desenharRefs(){ document.querySelectorAll('canvas[data-ref-thumb]').forEach(cv=>{ const t=tool(cv.dataset.refThumb); if(!t?.p.ref) return; const r=t.p.ref, rgb=refRGB(r), im=new ImageData(r.w,r.h); for(let i=0;i<r.w*r.h;i++){ im.data[i*4]=rgb[i*3]; im.data[i*4+1]=rgb[i*3+1]; im.data[i*4+2]=rgb[i*3+2]; im.data[i*4+3]=255; } cv.getContext('2d',{willReadFrequently:true}).putImageData(im,0,0); });
  document.querySelectorAll('canvas[data-mapa]').forEach(cv=>{ const g=cv.getContext('2d'); g.fillStyle='#0a1017'; g.fillRect(0,0,cv.width,cv.height); const res=resultadoAtual(), r=res?.res?.[cv.dataset.mapa]; if(!r?.mapa){ g.fillStyle='#8fa0b0'; g.font='12px sans-serif'; g.textAlign='center'; g.fillText('Teste para ver o mapa',cv.width/2,cv.height/2); return; }
    const {n,lado,vals}=r.mapa, c=cv.width/n; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const v=Math.max(0,vals[j*n+i]), q=Math.round(v*v*255); g.fillStyle=`rgb(${q},${q},${q})`; g.fillRect(i*c,j*c,Math.ceil(c),Math.ceil(c)); }
    const ix=lado.reduce((b,v,i)=>Math.abs(v-r.dx)<Math.abs(lado[b]-r.dx)?i:b,0), iy=lado.reduce((b,v,i)=>Math.abs(v-r.dy)<Math.abs(lado[b]-r.dy)?i:b,0);
    g.strokeStyle='#5aa9e6'; g.lineWidth=1; g.strokeRect(Math.floor(n/2)*c+.5,Math.floor(n/2)*c+.5,c-1,c-1);
    g.strokeStyle='#F2622D'; g.lineWidth=2.5; g.beginPath(); g.arc((ix+.5)*c,(iy+.5)*c,Math.max(4,c*.7),0,Math.PI*2); g.stroke(); }); }
function formBin(t){ if(t.tipo==='diferenca') return `diferente se |atual − ref| > ${t.p.limiar}`; const L=limiarAtual(t); return (t.p.inverter?`branco se valor ≤ ${L}`:`branco se valor > ${L}`)+(t.p.otsu?' (Otsu)':''); }
/* histograma do canal na ROI: barra = quantos pixels há em cada nível de 0 a 255. O eixo usa a mesma
   escala da barra de pinos logo abaixo (mesma largura e mesma margem), então o pino aponta para o nível. */
function svgHist(t){ const it=imagemTrab(S.src); if(!it||!TIPOS[t.tipo]) return '<div class="hist-vazio">Sem imagem</div>'; const h=histograma(it.img,t); const bins=new Array(64).fill(0); h.forEach((v,i)=>{ bins[i>>2]+=v; }); const mx=Math.max(1,...bins);
  const res=resultadoAtual(), r=res?.res?.[t.id], stale=res&&!res.vivo&&res.fp!==fp(S.job);
  const barras=bins.map((v,i)=>{ const alt=v/mx*58; const branco=t.tipo!=='intensidade'&&ehBranco(i*4+2,{ ...t.p, limiar:limiarAtual(t) }); return `<rect x="${i*4}" y="${60-alt}" width="3.5" height="${alt}" class="${branco?(t.tipo==='diferenca'?'hb-r':'hb-w'):'hb'}"/>`; }).join('');
  let marca='';
  if(t.tipo==='intensidade'){ marca=`<rect x="${t.p.min}" y="0" width="${Math.max(0,t.p.max-t.p.min)}" height="60" class="hf"/>`+(r&&!stale&&r.medida!==undefined?`<line x1="${r.medida}" x2="${r.medida}" y1="0" y2="60" class="hm"/>`:''); }
  else { const L=limiarAtual(t); marca=`<line x1="${L}" x2="${L}" y1="0" y2="60" class="hl"/>`; }
  return `<svg viewBox="0 0 255 60" preserveAspectRatio="none" role="img" aria-label="Histograma do canal ${esc(CANAIS[t.p.canal])} na ROI">${marca}${barras}</svg>`; }
/* histograma da mistura, depois dos pesos: cada linha é a parcela de uma cor (pR·R, pG·G, pB·B); as barras são o valor final
   pR·R + pG·G + pB·B + soma, limitado a 0…255. O eixo vai de 0 a 255 e cresce para caber as parcelas
   (peso −0,5 → parcela de −127 a 0). Depende só dos pesos, então não muda de quadro para quadro.
   Cada linha e as barras têm escala de altura própria. Parcela de peso 0 não é desenhada. */
function eixoMistura(t){ const c=canalDe(t); let lo=0, hi=255; [c.r,c.g,c.b].forEach(v=>{ lo=Math.min(lo,v*255); hi=Math.max(hi,v*255); }); return { lo:Math.floor(lo), hi:Math.ceil(hi) }; }
function svgHistRGB(t){ const it=imagemTrab(S.src), {lo,hi}=eixoMistura(t), X=v=>(v-lo)/(hi-lo)*255;
  const num=v=>v<0?'−'+Math.abs(v):String(v), pos=v=>X(v)/255*100, meio=[0,255].filter(v=>v>lo&&v<hi&&pos(v)>9&&pos(v)<91);
  const eixo=`<div class="mix-eixo"><span style="left:0">${num(lo)}</span>${meio.map(v=>`<span class="m" style="left:${pos(v).toFixed(1)}%">${v}</span>`).join('')}<span style="right:0">${num(hi)}</span></div>`; if(!it) return '<div class="hist-vazio">Sem imagem</div>'+eixo;
  const {x0,y0,x1,y1}=px(t.roi), d=it.img.dados, c=canalDe(t), w=[c.r,c.g,c.b], NB=128, h=[0,1,2,3].map(()=>new Float64Array(NB)), bin=v=>Math.min(NB-1,Math.max(0,Math.floor((v-lo)/(hi-lo)*NB)));
  for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const k=(y*W+x)*4; for(let j=0;j<3;j++) h[j][bin(w[j]*d[k+j])]++; h[3][bin(valorCanal(d,k,c))]++; }
  const bw=255/NB;
  const faixa=`<rect x="${X(0).toFixed(1)}" y="0" width="${(X(255)-X(0)).toFixed(1)}" height="60" class="hfx"/>`;
  const usadas=[0,1,2].filter(j=>w[j]), mc=Math.max(1,...usadas.flatMap(j=>Array.from(h[j])));
  const col=(a,cl)=>`<g class="${cl}">${Array.from(a,(v,i)=>v?`<rect x="${(i*bw).toFixed(2)}" y="${(60-v/mc*58).toFixed(1)}" width="${(bw*0.92).toFixed(2)}" height="${(v/mc*58).toFixed(1)}"/>`:'').join('')}</g>`;
  const L=t.tipo==='binarizacao'||t.tipo==='blobs'?limiarAtual(t):null;
  return `<svg viewBox="0 0 255 60" preserveAspectRatio="none" role="img" aria-label="Histograma das parcelas de R, G e B na ROI">${faixa}<g class="rgb-cols">${w[0]?col(h[0],'par-r'):''}${w[1]?col(h[1],'par-g'):''}${w[2]?col(h[2],'par-b'):''}</g>${L!=null?`<line x1="${X(L).toFixed(1)}" x2="${X(L).toFixed(1)}" y1="0" y2="60" class="hl"/>`:''}</svg>${eixo}`; }
/* histograma do misturador em cinco vistas (pedido de 04/11). Só mostram a imagem: quem decide continua sendo a mistura.
   Valor: o valor final da mistura. RGB: as parcelas pR·R, pG·G, pB·B em colunas (sobrepostas somam a cor, como na tela).
   Matiz e Saturação: a ROI antes da mistura, cada coluna pintada com a cor que representa. Cor alvo: quanto cada pixel
   está perto de uma matiz escolhida (255 na matiz, 0 na borda da largura). Pixel quase cinza (max − min < 16) não tem matiz. */
const HIST_MIX=[['valor','Valor'],['rgb','RGB'],['h','Matiz'],['s','Saturação'],['cor','Cor alvo']];
const SEM_COR=16, grau=v=>v*360/255;
const corRefDe=t=>{ S.corRef=S.corRef||{}; return S.corRef[t.id]||(S.corRef[t.id]={ h:0, larg:30 }); };
function proxCor(r,g,b,c){ const mx=Math.max(r,g,b), mn=Math.min(r,g,b); if(mx-mn<SEM_COR) return 0; let dh=Math.abs(grau(matiz(r,g,b))-c.h)%360; if(dh>180) dh=360-dh; return Math.max(0,1-dh/c.larg)*255; }
/* cor de cada pixel depois dos pesos e antes da soma: (pR·R, pG·G, pB·B), cada parcela limitada a 0…255. É o estágio
   que mostra qual cor a mistura ressalta; o deslocamento entra só na soma e fica de fora */
function preMistura(t){ const c=canalDe(t); if(typeof c!=='object') return (r,g,b)=>[r,g,b]; const L=v=>v<0?0:v>255?255:v; return (r,g,b)=>[L(c.r*r),L(c.g*g),L(c.b*b)]; }
function histMixPlot(t){ const tp=S.histMix||'rgb', c=corRefDe(t);
  const sel=`<label class="hist-tipo"><span>Histograma</span><select id="hm-${t.id}" data-hm="1" aria-label="Tipo de histograma">${HIST_MIX.map(([k,r])=>`<option value="${k}" ${tp===k?'selected':''}>${r}</option>`).join('')}</select></label>`;
  const leg=tp==='rgb'?'<span class="lg lg-r">pR·R</span> <span class="lg lg-g">pG·G</span> <span class="lg lg-b">pB·B</span>':'';
  const cor=tp!=='cor'?'':`<div class="cor-alvo"><svg class="hue-strip" data-huestrip="${t.id}" viewBox="0 0 360 12" preserveAspectRatio="none" role="slider" aria-label="Matiz da cor alvo" aria-valuemin="0" aria-valuemax="359" aria-valuenow="${c.h}"><defs><linearGradient id="hs-${t.id}">${[0,60,120,180,240,300,360].map(h=>`<stop offset="${h/360}" stop-color="hsl(${h},90%,55%)"/>`).join('')}</linearGradient></defs><rect width="360" height="12" fill="url(#hs-${t.id})"/><rect x="${Math.max(0,c.h-c.larg)}" width="${Math.min(360,c.h+c.larg)-Math.max(0,c.h-c.larg)}" height="12" class="hs-faixa"/>${c.h-c.larg<0?`<rect x="${360+c.h-c.larg}" width="${c.larg-c.h}" height="12" class="hs-faixa"/>`:''}${c.h+c.larg>360?`<rect x="0" width="${c.h+c.larg-360}" height="12" class="hs-faixa"/>`:''}<line x1="${c.h}" x2="${c.h}" y1="0" y2="12" class="hs-marca"/></svg>
    <div class="row"><span class="cor-amostra" style="background:hsl(${c.h},90%,55%)"></span><label class="field cor-num"><span>Matiz</span><span class="cam-lin"><input class="num" type="number" min="0" max="359" step="1" data-cor="h" value="${c.h}"><span class="un">°</span></span></label><label class="field cor-num"><span>Largura</span><span class="cam-lin"><span class="un">±</span><input class="num" type="number" min="5" max="90" step="1" data-cor="larg" value="${c.larg}"><span class="un">°</span></span></label>${btn('Pegar na imagem',{act:'amostra',arg:t.id+':c',cls:'sm'+(S.amostrando?.id===t.id&&S.amostrando.tipo==='c'?'':' ghost'),pressed:S.amostrando?.id===t.id&&S.amostrando.tipo==='c',dis:imagemTrab(S.src)?'':'Sem imagem',tip:'Clique depois na cor, na imagem'})}</div></div>`;
  return `<figure class="hist"><figcaption>${sel}${helpBtn('histMix')}</figcaption>${leg?`<div class="hist-leg">${leg}</div>`:''}${cor}<div class="hist-plot" data-histmix="${t.id}">${svgHistMix(t)}</div></figure>`; }
function svgHistMix(t){ const tp=S.histMix||'rgb'; return tp==='valor'?svgHistValor(t):tp==='h'?svgHistMatiz(t):tp==='s'?svgHistSat(t):tp==='cor'?svgHistCor(t):svgHistRGB(t); }
const eixo255=marcas=>`<div class="mix-eixo"><span style="left:0">0</span>${marcas.map(([v,r])=>`<span class="m" style="left:${(v/255*100).toFixed(1)}%">${r??v}</span>`).join('')}<span style="right:0">255</span></div>`;
/* contagem em 64 colunas de 0 a 255 sobre a ROI; f devolve o valor (0…255) ou null para não contar o pixel */
function contar64(t,f){ const it=imagemTrab(S.src); if(!it) return null; const {x0,y0,x1,y1}=px(t.roi), d=it.img.dados, h=new Float64Array(64); let fora=0, n=0;
  for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const k=(y*W+x)*4, v=f(d[k],d[k+1],d[k+2]); n++; if(v==null){ fora++; continue; } h[Math.min(63,Math.max(0,v>>2))]++; } return { h, fora, n }; }
const colunas=(h,cor,mx=Math.max(1,...h))=>Array.from(h,(v,i)=>v?`<rect x="${i*4}" y="${(60-Math.min(1,v/mx)*58).toFixed(1)}" width="3.6" height="${(Math.min(1,v/mx)*58).toFixed(1)}" fill="${cor(i)}"/>`:'').join('');
const notaHist=txt=>`<div class="hist-nota">${txt}</div>`;
const pctDe=(a,n)=>n?`${(a/n*100).toFixed(0)}%`:'0%';
function svgHistValor(t){ const c=canalDe(t), r=contar64(t,(R,G,B)=>Math.round(valorRGB(R,G,B,c))); if(!r) return '<div class="hist-vazio">Sem imagem</div>'+eixo255([[128]]);
  const L=t.tipo==='binarizacao'||t.tipo==='blobs'?limiarAtual(t):null, mx=Math.max(1,...r.h);
  const barras=Array.from(r.h,(v,i)=>v?`<rect x="${i*4}" y="${(60-v/mx*58).toFixed(1)}" width="3.6" height="${(v/mx*58).toFixed(1)}" class="${L!=null&&ehBranco(i*4+2,{ ...t.p, limiar:L })?'hb-w':'hb'}"/>`:'').join('');
  const marca=t.tipo==='intensidade'?`<rect x="${t.p.min}" y="0" width="${Math.max(0,t.p.max-t.p.min)}" height="60" class="hf"/>`:L!=null?`<line x1="${L}" x2="${L}" y1="0" y2="60" class="hl"/>`:'';
  return `<svg viewBox="0 0 255 60" preserveAspectRatio="none" role="img" aria-label="Histograma do valor da mistura na ROI">${marca}${barras}</svg>${eixo255([[128]])}`; }
function svgHistMatiz(t){ const P=preMistura(t), r=contar64(t,(R0,G0,B0)=>{ const [R,G,B]=P(R0,G0,B0); return Math.max(R,G,B)-Math.min(R,G,B)<SEM_COR?null:Math.round(matiz(R,G,B)); }), mk=[[43,'60°'],[85,'120°'],[170,'240°']];
  if(!r) return '<div class="hist-vazio">Sem imagem</div>'+eixo255(mk);
  const faixa=`<defs><linearGradient id="hh-${t.id}">${[0,60,120,180,240,300,360].map(h=>`<stop offset="${h/360}" stop-color="hsl(${h},90%,55%)"/>`).join('')}</linearGradient></defs><rect x="0" y="57" width="255" height="3" fill="url(#hh-${t.id})"/>`;
  return `<svg viewBox="0 0 255 60" preserveAspectRatio="none" role="img" aria-label="Histograma da matiz na ROI">${faixa}${colunas(r.h,i=>`hsl(${Math.round(grau(i*4+2))},90%,55%)`)}</svg>${notaHist('sem cor '+pctDe(r.fora,r.n))}${eixo255(mk)}`; }
function svgHistSat(t){ const P=preMistura(t); let sx=0, sy=0;
  const r=contar64(t,(R0,G0,B0)=>{ const [R,G,B]=P(R0,G0,B0), mx=Math.max(R,G,B), cr=mx-Math.min(R,G,B); if(cr>=SEM_COR){ const a=grau(matiz(R,G,B))*Math.PI/180; sx+=cr*Math.cos(a); sy+=cr*Math.sin(a); } return mx?Math.round(cr/mx*255):0; });
  if(!r) return '<div class="hist-vazio">Sem imagem</div>'+eixo255([[128]]);
  const hd=Math.round(((Math.atan2(sy,sx)*180/Math.PI)+360)%360);
  return `<svg viewBox="0 0 255 60" preserveAspectRatio="none" role="img" aria-label="Histograma da saturação na ROI"><defs><linearGradient id="hsat-${t.id}"><stop offset="0" stop-color="hsl(${hd},0%,55%)"/><stop offset="1" stop-color="hsl(${hd},90%,55%)"/></linearGradient></defs><rect x="0" y="57" width="255" height="3" fill="url(#hsat-${t.id})"/>${colunas(r.h,i=>`hsl(${hd},${Math.round((i*4+2)/255*90)}%,55%)`)}</svg>${eixo255([[128]])}`; }
function svgHistCor(t){ const c=corRefDe(t), P=preMistura(t); let dentro=0; const r=contar64(t,(R,G,B)=>{ const v=proxCor(...P(R,G,B),c); if(v>0) dentro++; return Math.round(v); });
  if(!r) return '<div class="hist-vazio">Sem imagem</div>'+eixo255([[128]]);
  const resto=Math.max(1,...Array.from(r.h).slice(1)), mx=r.h[0]>3*resto?resto:Math.max(1,...r.h); /* o zero (cinza e cor longe) não esmaga o resto */
  return `<svg viewBox="0 0 255 60" preserveAspectRatio="none" role="img" aria-label="Histograma da proximidade à cor alvo na ROI">${colunas(r.h,i=>`hsl(${c.h},${Math.round(15+75*i/63)}%,${Math.round(35+20*i/63)}%)`,mx)}${r.h[0]>mx?`<line x1="0" x2="3.6" y1="2" y2="2" class="hl"/>`:''}</svg>${notaHist('na largura '+pctDe(dentro,r.n))}${eixo255([[128]])}`; }
function histRGBPlot(t){ return histMixPlot(t); }
function histPlot(t){
  return `<figure class="hist"><figcaption>Histograma ${t.tipo==='diferenca'?'da diferença':'· '+esc(CANAIS[t.p.canal])} ${helpBtn('histograma')}</figcaption><div class="hist-plot" data-hist="${t.id}">${svgHist(t)}</div></figure>`; }
/* escala: barra única com um pino (limiar) ou dois pinos (mínimo e máximo). Os pinos nunca se cruzam.
   A margem interna (7 px) é a mesma do histograma, então a barra fica alinhada com o eixo dele. */
const ESC_FMT={ px:v=>Math.round(v)+' px', int:v=>String(Math.round(v)), pct:v=>Math.round(v)+'%', n:v=>String(Math.round(v)) };
const valorEsc=(t,c)=>c==='limiar'?limiarAtual(t):t.p[c];
function escala(t,{campos,de,ate,passo=1,fmt,rot,hk,eixo,med,medCampo='medida',lado='acima'}){
  const fr=v=>(Math.min(ate,Math.max(de,v))-de)/(ate-de); const travada=campos[0]==='limiar'&&!!t.p.otsu;
  const [a,b]=campos.length===2?[fr(t.p[campos[0]]),fr(t.p[campos[1]])]:((t.p.inverter&&campos[0]==='limiar')||lado==='abaixo'?[0,fr(valorEsc(t,campos[0]))]:[fr(valorEsc(t,campos[0])),1]);
  const pinos=campos.map((c,i)=>`<span class="esc-pino" role="slider" tabindex="0" id="esc-${t.id}-${c}" data-key="esc:${t.id}:${c}" data-campo="${c}" aria-label="${esc(rot[i])}${travada?' (automático)':''}" ${travada?'aria-disabled="true"':''} aria-valuemin="${de}" aria-valuemax="${ate}" aria-valuenow="${valorEsc(t,c)}" aria-valuetext="${ESC_FMT[fmt](valorEsc(t,c))}" style="--f:${fr(valorEsc(t,c))}"></span>`).join('');
  const eixoH=eixo?`<div class="esc-eixo"><span>${ESC_FMT[fmt](de)}</span><span>${ESC_FMT[fmt]((de+ate)/2)}</span><span>${ESC_FMT[fmt](ate)}</span></div>`:'';
  const un={ pct:'%', px:'px' }[fmt]||'';
  const vals=campos.map((c,i)=>`<span>${esc(rot[i])}${travada?' (Otsu)':''}${i===0&&hk?' '+helpBtn(hk):''} <input type="number" class="num" id="e-${t.id}-${c}" data-pe="${c}" min="${de}" max="${ate}" step="${passo}" value="${Math.round(valorEsc(t,c))}" aria-label="${esc(rot[i])}" ${travada?'disabled':''}>${un?`<span class="un">${un}</span>`:''}</span>`).join('');
  return `<div class="escala ${travada?'travada':''} ${med?'com-med':''}" ${travada?'data-travada="1"':''} data-escala="${t.id}" data-campos="${campos.join(',')}" data-de="${de}" data-ate="${ate}" data-passo="${passo}" data-fmt="${fmt}" data-lado="${lado}"><div class="esc-trilho"><span class="esc-faixa" style="--a:${a};--b:${b}"></span></div>${med?`<i class="esc-med" data-med="${t.id}" data-med-campo="${medCampo}" hidden><span class="esc-med-v"></span></i>`:''}${pinos}</div>${eixoH}<div class="esc-val">${vals}</div>`; }
function escDados(el){ return { t:tool(el.dataset.escala), campos:el.dataset.campos.split(','), de:+el.dataset.de, ate:+el.dataset.ate, passo:+el.dataset.passo, fmt:el.dataset.fmt, lado:el.dataset.lado||'acima' }; }
function escValor(el,clientX){ const r=el.getBoundingClientRect(), pad=7, {de,ate,passo}=escDados(el); const f=clamp((clientX-r.left-pad)/Math.max(1,r.width-2*pad),0,1); return clamp(Math.round((de+f*(ate-de))/passo)*passo,de,ate); }
function escPintar(el){ const {t,campos,de,ate,fmt,lado}=escDados(el); if(!t) return; const fr=v=>(Math.min(ate,Math.max(de,v))-de)/(ate-de);
  el.querySelectorAll('.esc-pino').forEach(p=>{ const v=valorEsc(t,p.dataset.campo); p.style.setProperty('--f',fr(v)); p.setAttribute('aria-valuenow',v); p.setAttribute('aria-valuetext',ESC_FMT[fmt](v)); });
  const [a,b]=campos.length===2?[fr(t.p[campos[0]]),fr(t.p[campos[1]])]:((t.p.inverter&&campos[0]==='limiar')||lado==='abaixo'?[0,fr(valorEsc(t,campos[0]))]:[fr(valorEsc(t,campos[0])),1]);
  const fx=el.querySelector('.esc-faixa'); fx.style.setProperty('--a',a); fx.style.setProperty('--b',b);
  el.closest('.esc-bloco')?.querySelectorAll('[data-pe]').forEach(x=>{ if(document.activeElement!==x) x.value=Math.round(valorEsc(t,x.dataset.pe)); }); }
function escAplicar(el,campo,v){ const {t,campos}=escDados(el); if(!t) return; const i=campos.indexOf(campo); if(campos.length===2){ v=i===0?Math.min(v,t.p[campos[1]]):Math.max(v,t.p[campos[0]]); } if(t.p[campo]===v) return; t.p[campo]=v; escPintar(el); refrescarVivo(); }
/* medida atual marcada na barra da faixa (traço branco) */
function pintarMedidas(){ const res=resultadoAtual(); document.querySelectorAll('.esc-med').forEach(m=>{ const t=tool(m.dataset.med), r=res?.res?.[m.dataset.med], el=m.closest('.escala'), campo=m.dataset.medCampo||'medida', v=r?.[campo]; if(!t||!el||!r||v===undefined||(res&&!res.vivo&&res.fp!==fp(S.job))){ m.hidden=true; return; } const {de,ate}=escDados(el); m.hidden=false; m.style.setProperty('--f',(Math.min(ate,Math.max(de,v))-de)/(ate-de)); m.title=campo==='desl'?`Deslocamento atual: ${v.toFixed(1).replace('.',',')} px`:'Medida atual: '+fmtMedida(t,v); const lb=m.querySelector('.esc-med-v'); if(lb) lb.textContent=campo==='desl'?v.toFixed(1).replace('.',',')+' px':fmtMedida(t,v); }); }
/* partes do painel que mudam com a imagem ou com o arraste, sem refazer a tela inteira */
function atualizarPainelVivo(){ const t=tool(S.sel); if(!t) return; if(t.tipo==='modelo') desenharRefs(); document.querySelectorAll(`[data-hist="${t.id}"]`).forEach(h=>{ h.innerHTML=svgHist(t); }); document.querySelectorAll('[data-form="bin"]').forEach(f=>{ f.textContent=formBin(t); }); document.querySelectorAll('[data-form="canal"]').forEach(f=>{ f.textContent=fmtCanal(t); }); document.querySelectorAll(`[data-histmix="${t.id}"]`).forEach(h=>{ h.innerHTML=svgHistMix(t); }); document.querySelectorAll(`[data-sep="${t.id}"]`).forEach(e=>{ const it=imagemTrab(S.src); e.innerHTML=sepHTML(it?separacao(it.img,t):null); }); if(t.p.otsu) document.querySelectorAll(`.escala[data-escala="${t.id}"][data-campos="limiar"]`).forEach(escPintar); pintarMedidas(); }
function vInspRes(t,r,stale,c){
  const cfg=c.estado==='completa'?'<span class="chip c-ok">CONFIGURADA</span>':c.estado==='erro'?'<span class="chip c-err">ERRO</span>':'<span class="chip c-warn">INCOMPLETA</span>';
  let exe, dec, med='—', tempo='—';
  if(!t.ativa){ exe='<span class="muted">desligada</span>'; dec=chipG('NOT RUN'); }
  else if(c.estado!=='completa'){ exe='<span class="muted">não executada</span>'; dec=chipG('NOT RUN'); }
  else if(!r){ exe='<span class="muted">não executada</span>'; dec='<span class="muted">—</span>'; }
  else if(stale){ exe='<span class="chip c-stale">DESATUALIZADO</span>'; dec='<span class="muted">valor antigo não vale</span>'; }
  else { exe=r.decisao==='NOT RUN'?'<span class="chip c-sys">ERRO TÉCNICO</span>':'<span class="muted">executada</span>'; dec=chipG(r.decisao); med=contaDaMedida(t,r); tempo=r.ms!==undefined?ms(r.ms):'—'; }
  const aberta=!!S.resAberto, curta=med==='—'?'':t.tipo==='blobs'?`${r.medida} blob${r.medida===1?'':'s'}`:fmtMedida(t,r.medida);
  const cab=`<div class="mix-cab"><button type="button" class="mix-head" data-act="resAbrir" data-key="resAbrir" aria-expanded="${aberta}">${aberta?ICON.up:ICON.down}<b>Resultado desta ferramenta</b><span class="res-sum">${curta?`<span class="mono">${curta}</span>`:''}${dec}</span></button></div>`;
  if(!aberta) return cab;
  return `${cab}<dl class="res-box"><dt>Configuração</dt><dd>${cfg}</dd><dt>Execução</dt><dd>${exe}</dd><dt>Decisão</dt><dd>${dec}</dd><dt>Medida</dt><dd class="mono">${med}</dd><dt>Faixa aceita</dt><dd class="mono">${fmtFaixa(t)}</dd><dt>Tempo</dt><dd class="mono">${tempo}</dd></dl>${listaBlobs(t,r,stale)}`;
}

/* --- Conectar, Localizar, Disparo, Saída --- */
function vConectar(){
  const hik={nome:'Hikrobot MV-CS050-60GC',id:'gige:MV-CS050-60GC',est:'INCOMPATÍVEL',res:'requer driver GigE'};
  const reais=camReal()?camerasPosto():[];
  const cams=camerasPosto().concat([hik]);
  const chipC={CONECTADA:'c-ok',DETECTADA:'c-info',CONECTANDO:'c-info',AUSENTE:'c-err',ERRO:'c-err','INCOMPATÍVEL':'c-neu'};
  const camJob=reais.length?(camDoJob()?{est:camDoJob().ativa?'CONECTADA':'CONECTANDO'}:{est:'AUSENTE'}):cams.find(c=>c.id===S.job.camera.id);
  const estJob=camJob?camJob.est:'AUSENTE';
  return `<div><span class="eyebrow">Etapa 1</span><h2>Conectar câmera</h2></div>
  <div class="stage-split"><section class="panel"><header><h3 style="flex:1">Fonte sintética disponível</h3>${btn('Procurar de novo',{act:'procurarCam',cls:'sm',busy:!!S.buscando,dis:S.buscando?'Procurando…':''})}</header>
    <div class="scroll-x"><table><thead><tr><th>Dispositivo</th><th>Identificador</th><th>Estado</th><th>Resolução</th><th></th></tr></thead><tbody>
    ${cams.map(c=>`<tr><td><b>${esc(c.nome)}</b>${c.id===S.job.camera.id?' <span class="muted">· esperada pelo job</span>':''}${c.dev&&c.ativa?' <span class="muted">· em uso</span>':''} ${og(c.id===CAM_LOCAL||c.dev?'hoje':'futuro',c.id===CAM_LOCAL||c.dev?'Webcam USB':'Exige SDK MVS do fabricante')}</td><td class="mono">${c.id}</td><td><span class="chip ${chipC[c.est]}">${c.est}</span></td><td class="mono">${c.res}</td><td>${c.dev&&c.id!==S.job.camera.id?btn('Usar neste job',{act:'usarCamera',arg:c.id,cls:'sm'}):''}</td></tr>`).join('')}
    </tbody></table></div></section>
    <section class="panel"><header><h3>Câmera do job</h3></header><div class="body" style="display:flex;flex-direction:column;gap:12px">
      <dl class="res-box"><dt>Esperada</dt><dd>${esc(S.job.camera.esperada)}</dd><dt>ID</dt><dd class="mono">${esc(S.job.camera.id)}</dd><dt>Agora</dt><dd><span class="chip ${chipC[estJob]}">${estJob}</span></dd></dl>
      ${estJob==='CONECTADA'?'':'<div class="note err">A câmera esperada não está disponível. O PRECISE não troca de câmera sozinho.</div>'}
      <div class="row"><label class="field" style="flex:1"><span>Resolução</span><select id="cam-res" ${estJob==='CONECTADA'?'':'disabled'}><option>1280×720</option><option>640×480</option></select></label><label class="field" style="width:110px"><span>Quadros/s</span><select id="cam-fps" ${estJob==='CONECTADA'?'':'disabled'}><option>30</option><option>15</option></select></label></div>
      <div class="row">${btn('Capturar',{act:'capturar',icon:'cam',dis:estJob==='CONECTADA'?'':'Câmera ausente'})}${btn('Remapear câmera…',{act:'modal',arg:'remapear',cls:'ghost'})}</div>
      ${vAjusteCam()}
      <span class="eyebrow">Fonte offline (só engenharia)</span>
      <div class="row">${btn('Importar imagens…',{act:'importarImg',arg:'frame',cls:'sm',tip:'Abre arquivos de imagem como Imagens recentes'})}${btn('Abrir vídeo…',{act:'x',cls:'sm',dis:'Disponível em versão futura',disVisivel:true})}${btn('Usar Dataset',{act:'src',arg:'ds',cls:'sm ghost'})}</div>
    </div></section></div>${vLente()}${vArea()}`;
}
function vLente(){ const c=lenteC(), aberta=!!S.lenteAberta;
  const cab=`<header><h3 style="flex:1">Correção de lente</h3><span class="chip ${c?'c-info':'c-neu'}" id="lente-chip">${c?`${c>0?'BARRIL':'ALMOFADA'} ${fmtLente(c)}`:'DESLIGADA'}</span>${btn(aberta?'Fechar':'Ajustar',{act:'lenteAbrir',cls:'sm'+(aberta?' ghost':'')})}${helpBtn('lente')}</header>`;
  if(!aberta) return `<section class="panel" aria-label="Correção de lente">${cab}</section>`;
  return `<section class="panel" aria-label="Correção de lente">${cab}
    <div class="body area-body"><div class="area-wrap"><canvas id="cv-lente" width="960" height="600" aria-label="Imagem da câmera com a correção de lente e a grade"></canvas></div>
    <div class="area-lado"><div class="field"><span>Correção</span><div class="range"><input id="lente-c" type="range" min="-0.5" max="0.5" step="0.01" value="${c}" data-lente="c" aria-label="Correção de lente"><input type="number" class="num" id="lente-cn" min="-0.5" max="0.5" step="0.01" value="${c}" data-lenten="c" aria-label="Correção de lente"></div></div>
      <label class="check"><input id="lente-grade" type="checkbox" data-lenteg="1" ${S.lenteGrade!==false?'checked':''}> Grade</label>
      <label class="check"><input id="lente-orig" type="checkbox" data-lenteo="1" ${S.lenteOrig?'checked':''}> Ver sem correção</label>
      ${btn('Sem correção',{act:'lenteZerar',cls:'sm ghost',dis:c?'':'A correção já está desligada'})}</div></div></section>`; }
const fmtLente=c=>(c>0?'+':c<0?'−':'')+Math.abs(c).toFixed(2).replace('.',',');
/* imagem da câmera com a correção e uma grade de linhas retas: borda reta da peça ou do gabarito tem de seguir a grade */
function desenharLente(){ const cv=document.getElementById('cv-lente'); if(!cv) return; const it0=imagemDe(S.src)||imagemDe({kind:'live'}); if(!it0){ semImagem(cv,'SEM IMAGEM DA CÂMERA'); return; }
  const it=S.lenteOrig?it0:corrigidaIt(it0), g=cv.getContext('2d'); g.drawImage(it.cv,0,0,cv.width,cv.height); if(S.lenteGrade===false) return;
  const k=cv.width/W; g.strokeStyle='rgba(143,193,255,.7)'; g.lineWidth=1*k; g.beginPath(); for(let x=0;x<=W;x+=W/12){ g.moveTo(Math.round(x*k)+.5,0); g.lineTo(Math.round(x*k)+.5,cv.height); } for(let y=0;y<=H;y+=H/8){ g.moveTo(0,Math.round(y*k)+.5); g.lineTo(cv.width,Math.round(y*k)+.5); } g.stroke(); }
function vArea(){ const A=areaPx(), V=A||QUADRO, fora=S.job.tools.filter(t=>foraDaArea(t)), aberta=!!S.areaAberta;
  const campo=(k,rot,v,max)=>`<label class="field"><span>${rot}</span><input id="area-${k}" type="number" min="0" max="${max}" data-area="${k}" value="${v}"></label>`;
  const aviso=fora.length?`<span class="note err">${ICON.alert.replace('<svg','<svg width="16" height="16"')} ${fora.length>1?`${fora.length} ferramentas saem`:'1 ferramenta sai'} da área e fica${fora.length>1?'m':''} NOT RUN: ${esc(fora.map(t=>t.nome).join(', '))}.</span>${btn('Ajustar ferramentas à área',{act:'areaAjustar',cls:'sm'})}`:'';
  const cab=`<header><h3 style="flex:1">Área de trabalho</h3><span class="chip ${A?'c-info':'c-neu'}" id="area-chip">${A?`${A.w} × ${A.h} px`:'QUADRO INTEIRO'}</span>${btn(aberta?'Fechar':A?'Editar área':'Definir área',{act:'areaAbrir',cls:'sm'+(aberta?' ghost':'')})}${helpBtn('area')}</header>`;
  if(!aberta) return `<section class="panel" aria-label="Área de trabalho">${cab}${fora.length?`<div class="body" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${aviso}</div>`:''}</section>`;
  return `<section class="panel" aria-label="Área de trabalho">${cab}
    <div class="body area-body"><div class="area-wrap"><canvas id="cv-area" width="960" height="600" aria-label="Quadro inteiro da câmera com a área de trabalho"></canvas></div>
    <div class="area-lado"><div class="area-campos">${campo('x','X',V.x0,W-24)}${campo('y','Y',V.y0,H-24)}${campo('w','Larg.',V.w,W)}${campo('h','Alt.',V.h,H)}</div>${btn('Quadro inteiro',{act:'areaLimpar',cls:'sm ghost',dis:A?'':'A área já é o quadro inteiro'})}${aviso}
    </div></div></section>`; }
/* desenha o quadro inteiro, as janelas das ferramentas (vermelho tracejado = fora da área) e escurece o que fica fora */
function desenharArea(){ const cv=document.getElementById('cv-area'); if(!cv) return; const it=imagemTrab(S.src)||imagemTrab({kind:'live'}); if(!it){ semImagem(cv,'SEM IMAGEM DA CÂMERA'); return; }
  const g=cv.getContext('2d'), k=cv.width/W; g.drawImage(it.cv,0,0,cv.width,cv.height);
  S.job.tools.forEach(t=>{ if(!t.ativa||!t.roi) return; const R=px(t.roi), fora=foraDaArea(t); g.strokeStyle=fora?'#ff5a4e':'rgba(230,237,243,.75)'; g.lineWidth=1.5*k; g.setLineDash(fora?[5*k,3*k]:[]); g.strokeRect(R.x0*k,R.y0*k,(R.x1-R.x0)*k,(R.y1-R.y0)*k); }); g.setLineDash([]);
  const q=areaGeo?.rect||S.job.camera.area; if(!q) return; const x=q.x*W*k, y=q.y*H*k, w=q.w*W*k, h=q.h*H*k;
  g.fillStyle='rgba(5,10,16,.62)'; g.beginPath(); g.rect(0,0,cv.width,cv.height); g.rect(x,y,w,h); g.fill('evenodd'); g.strokeStyle='#F2622D'; g.lineWidth=2*k; g.setLineDash(areaGeo?[6*k,4*k]:[]); g.strokeRect(x,y,w,h); g.setLineDash([]); }
/* área em frações do quadro, presa em pixels inteiros; a área do tamanho do quadro inteiro vira "sem área" */
function definirArea(q){ const x0=clamp(Math.round(q.x*W),0,W-24), y0=clamp(Math.round(q.y*H),0,H-24), w=clamp(Math.round(q.w*W),24,W-x0), h=clamp(Math.round(q.h*H),24,H-y0);
  S.job.camera.area=(x0===0&&y0===0&&w===W&&h===H)?null:{ x:x0/W, y:y0/H, w:w/W, h:h/H }; }
function vLocalizar(){ const L=locDe(), it=imagemBase(S.src), lc=it&&L.ativo?localizarImg(it.img)?.loc:null;
  const chip=!L.ativo?'<span class="chip c-neu">DESATIVADO</span>':!L.ref?'<span class="chip c-warn">SEM REFERÊNCIA</span>':!lc?'':lc.ok?'<span class="chip c-ok">LOCALIZADA</span>':'<span class="chip c-err">NÃO LOCALIZADA</span>';
  const num=(k,rot,min,max)=>`<label class="field"><span>${rot}</span><input id="loc-${k}" type="number" min="${min}" max="${max}" step="1" data-loc="${k}" value="${L[k]}" ${L.ativo?'':'disabled'}></label>`;
  const k=S.src.kind, fr=k==='ds'?dsImgs():S.frames, fi=(k==='frame'||k==='ds')?fr.findIndex(f=>f.id===S.src.id):-1;
  return `<div class="row"><div style="flex:1"><span class="eyebrow">Etapa 2</span><h2>Localizar a peça</h2></div>${helpBtn('localizar')}</div>
  <div class="loc-grid"><div style="display:flex;flex-direction:column;gap:10px;min-width:0">
    <button type="button" class="opt-card" aria-pressed="${!L.ativo}" data-act="locModo" data-arg="fixo" data-key="loc:fixo"><span class="dot"></span><span><b>Desativado · coordenadas fixas</b><small>As regiões ficam no mesmo lugar da imagem. Use com gabarito.</small></span></button>
    <button type="button" class="opt-card" aria-pressed="${L.ativo}" data-act="locModo" data-arg="ref" data-key="loc:ref"><span class="dot"></span><span><b>Alinhamento por referência</b><small>As regiões acompanham a peça: deslocamento e rotação.</small></span></button>
    <section class="panel"><header><h3 style="flex:1">Limites</h3></header><div class="body" style="display:flex;flex-direction:column;gap:10px">
      <div class="loc-campos">${num('scoreMin','Score mínimo',0,100)}${num('deslMax','Desloc. máx. (px)',0,80)}${num('angMax','Ângulo máx. (°)',0,45)}</div>
      <dl class="res-box" id="loc-res">${vLocRes(lc,L)}</dl></div></section>
  </div>
  <section class="panel" aria-label="Referência do Localizar"><header><h3 style="flex:1">Referência</h3>${chip}</header><div class="body" style="display:flex;flex-direction:column;gap:10px">
    <div class="row" style="gap:6px"><div class="seg" role="group" aria-label="Imagem"><button type="button" data-act="src" data-arg="live" data-key="locsrc:live" aria-pressed="${k==='live'}">Ao vivo</button><button type="button" data-act="src" data-arg="ds" data-key="locsrc:ds">Dataset</button><button type="button" data-act="src" data-arg="frame" data-key="locsrc:frame" aria-pressed="${k==='frame'}" ${fr.length?'':'aria-disabled="true"'}>Imagens recentes</button></div>
      ${(k==='frame'||k==='ds')?`${btn('Imagem anterior',{act:'locImg',arg:'-1',icon:'back',cls:'icon sm',dis:fi>0?'':'Primeira imagem'})}<span class="mono">${S.src.id}</span>${btn('Próxima imagem',{act:'locImg',arg:'1',icon:'fwd',cls:'icon sm',dis:fi<fr.length-1?'':'Última imagem'})}`:''}
      <span style="flex:1"></span>${btn('Capturar',{act:'capturar',icon:'cam',cls:'sm',dis:S.camConectada?'':'Câmera ausente'})}</div>
    <div class="area-wrap"><canvas id="cv-loc" width="960" height="600" aria-label="Imagem com o modelo e a peça encontrada" ${S.locDesenhar?'class="desenhando"':''}></canvas></div>
    <div class="row">${btn(S.locDesenhar?'Arraste na imagem':'Desenhar modelo',{act:'locDesenhar',cls:'sm',pressed:!!S.locDesenhar,dis:!L.ativo?'Ative o alinhamento por referência':it?'':'Sem imagem'})}${btn(L.ref?'Ensinar de novo':'Ensinar referência',{act:'locEnsinar',cls:'sm'+(L.ref?' ghost':' primary'),dis:!L.ativo?'Ative o alinhamento por referência':!L.roi?'Desenhe o modelo':!it?'Sem imagem':'',tip:'Guarda o modelo e a posição da peça nesta imagem. Use a peça boa na posição normal.'})}${helpBtn('locModelo')}</div>
    ${L.ref&&!locServe(L)?`<span class="note err">${ICON.alert.replace('<svg','<svg width="16" height="16"')} A região do modelo mudou. Ensine a referência de novo.</span>`:''}
  </div></section></div>`;
}
function vLocRes(lc,L){ const est=!L.ativo?'Desativado':!L.ref?'Sem referência':!lc?'Sem imagem':lc.ok?'Localizada':(lc.score!=null?'Score abaixo do mínimo':lc.motivo);
  return `<dt>Estado</dt><dd>${esc(est)}</dd><dt>dX · dY</dt><dd class="mono">${lc?.dx!=null?`${fmtPx(lc.dx)} · ${fmtPx(lc.dy)} px`:'—'}</dd><dt>Ângulo</dt><dd class="mono">${lc?.ang!=null?fmtAng(lc.ang):'—'}</dd><dt>Score</dt><dd class="mono">${lc?.score!=null?Math.round(lc.score)+' / '+L.scoreMin:'—'}</dd><dt>Tempo</dt><dd class="mono">${lc?.ms!=null?lc.ms.toFixed(0)+' ms':'—'}</dd>${L.unico?`<dt>Unicidade</dt><dd><span class="chip ${L.unico.dist>4?'c-warn':'c-ok'}">${L.unico.dist>4?'POUCO ÚNICO':'ÚNICO'}</span> <span class="mono">dúvida ${fmtPx(L.unico.dist)} px</span></dd>`:''}${lc?.amb?`<dt>Aviso</dt><dd><span class="chip c-warn">MODELO AMBÍGUO</span> <span class="muted">outra posição em dx ${lc.amb.dx} · dy ${lc.amb.dy} px, score ${Math.round(lc.amb.score)}</span></dd>`:''}`; }
/* imagem original, com o modelo (laranja), a região de busca (tracejado) e a peça encontrada (azul; vermelho se não passou) */
let locGeo=null;
function desenharLoc(){ const cv=document.getElementById('cv-loc'); if(!cv) return; const it=imagemBase(S.src); if(!it){ semImagem(cv,'SEM IMAGEM'); return; }
  const g=cv.getContext('2d'), k=cv.width/W, u=Math.max(cv.width/W,cv.height/H), L=locDe(); g.drawImage(it.cv,0,0,cv.width,cv.height);
  const q=locGeo?.rect||L.roi; if(q){ const R=px(q), m=L.deslMax;
    if(L.ativo&&!locGeo){ g.setLineDash([4*u,3*u]); g.strokeStyle='rgba(159,176,192,.9)'; g.lineWidth=1*u; g.strokeRect((R.x0-m)*k,(R.y0-m)*k,(R.x1-R.x0+2*m)*k,(R.y1-R.y0+2*m)*k); g.setLineDash([]); }
    g.strokeStyle='#F2622D'; g.lineWidth=2*u; g.setLineDash(locGeo?[6*u,4*u]:[]); g.strokeRect(R.x0*k,R.y0*k,(R.x1-R.x0)*k,(R.y1-R.y0)*k); g.setLineDash([]); }
  const lc=L.ativo&&!locGeo?localizarImg(it.img)?.loc:null; if(lc?.ax!=null&&L.ref){ const a=ancora(L.ref), r=lc.ang*Math.PI/180, c=Math.cos(r), s=Math.sin(r), xs=[-a.x-.5,L.ref.w-a.x-.5], ys=[-a.y-.5,L.ref.h-a.y-.5];
    const P=([e,f])=>[(lc.ax+.5+c*e-s*f)*k,(lc.ay+.5+s*e+c*f)*k], cantos=[[xs[0],ys[0]],[xs[1],ys[0]],[xs[1],ys[1]],[xs[0],ys[1]]].map(P), cen=P([0,0]), fr=P([xs[1]*0.6,0]);
    g.strokeStyle=lc.ok?'#5aa9e6':'#ff5a4e'; g.lineWidth=2*u; g.beginPath(); cantos.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(cen[0],cen[1]); g.lineTo(fr[0],fr[1]); g.stroke(); g.beginPath(); g.arc(cen[0],cen[1],3*u,0,Math.PI*2); g.fillStyle=g.strokeStyle; g.fill(); }
  const box=document.getElementById('loc-res'); if(box) box.innerHTML=vLocRes(lc,L); }
function vDisparo(){
  const est=['EMPTY / ARMED','CANDIDATE','STABLE','TRIGGER ONCE','INSPECTING','RESULT','WAIT REMOVE','EMPTY STABLE','REARM'];
  return `<div class="row"><div style="flex:1"><span class="eyebrow">Etapa 3</span><h2>Disparo</h2></div>${helpBtn('disparo')}</div>
  <div class="stage-split"><div style="display:flex;flex-direction:column;gap:10px">
    <button type="button" class="opt-card" aria-pressed="true" data-act="x" data-key="disp:manual"><span class="dot"></span><span><b>Manual</b> ${og('hoje')}<small>Cada ciclo começa com Espaço ou com o botão Disparar. O operador confirma a retirada da peça.</small></span></button>
    <button type="button" class="opt-card" aria-disabled="true" data-act="x" data-key="disp:auto"><span class="dot"></span><span><b>Automático · nova peça detectada</b> <span class="chip c-neu">VERSÃO FUTURA</span> ${og('futuro','O detector de peça ainda não existe no motor')}<small>Dispara sozinho quando a peça fica estável no gabarito.</small></span></button>
    <section class="panel"><header><h3 style="flex:1">Captura</h3>${helpBtn('mediaQuadros')}</header><div class="body" style="display:flex;flex-direction:column;gap:8px"><label class="field"><span>Média de quadros</span><select id="disp-media" data-jd="media">${[1,2,4,8].map(n=>`<option value="${n}" ${n===nMedia()?'selected':''}>${n===1?'1 quadro (sem média)':n+' quadros'}</option>`).join('')}</select></label></div></section>
    <button type="button" class="opt-card" aria-disabled="true" data-act="x" data-key="disp:ext"><span class="dot"></span><span><b>Externo · CLP ou sinal digital</b> <span class="chip c-neu">VERSÃO FUTURA</span> ${og('futuro')}<small>Sinal da máquina inicia o ciclo.</small></span></button>
  </div><section class="panel preview" aria-label="Disparo automático, versão futura"><header><h3 style="flex:1">Disparo automático</h3><span class="chip c-neu">VERSÃO FUTURA</span></header><div class="body" style="display:flex;flex-direction:column;gap:12px">
    <div class="row">${btn('Desenhar região do detector',{act:'x',cls:'sm',dis:'Versão futura'})}${btn('Testar detector',{act:'x',cls:'sm',dis:'Versão futura'})}</div>
    <div class="row"><label class="field" style="flex:1"><span>Peça presente acima de</span><input type="number" value="35" disabled></label><label class="field" style="flex:1"><span>Estável por (ms)</span><input type="number" value="400" disabled></label></div>
    <label class="field"><span>Gabarito vazio e estável por (ms)</span><input type="number" value="600" disabled></label>
    <div class="flow">${est.map((e,i)=>`${i?'<i>→</i>':''}<span>${e}</span>`).join('')}</div>
    <span class="reason">Testar o detector não aprova peça. A mesma peça nunca dispara duas vezes.</span>
  </div></section></div>`;
}
/* fim da Engenharia: salva o programa e volta ao Início */
function vConcluir(){ const er=readiness().L.filter(x=>x.s==='err'), n=S.job.tools.length;
  return `<section class="concluir" aria-label="Concluir o programa"><div class="cc-txt"><b>${esc(S.job.nome)}</b>
    ${er.length?`<span class="chip c-warn" style="align-self:flex-start">${er.length} ${er.length>1?'pendências':'pendência'}</span><span class="reason">${er.map(x=>esc(x.t)).join(' · ')}. A Produção não aprova peça com este programa até resolver.</span>`:`<span class="chip c-ok" style="align-self:flex-start">Pronto para a Produção</span><span class="reason">${n} ${n===1?'ferramenta':'ferramentas'} · ${S.novo?'ainda sem arquivo':esc(S.job.pasta)}</span>`}</div>
    ${btn('Salvar e sair',{act:'salvarSair',icon:'save',cls:'primary',id:'btn-salvar-sair'})}</section>`; }
function concluirEng(){ S.view='inicio'; S.pop=null; S.modal=null; toast(`${S.job.nome} salvo. Engenharia concluída.`); }
function vSaida(){
  const o=S.job.tools.filter(t=>t.obrigatoria), op=S.job.tools.filter(t=>!t.obrigatoria);
  const ev=S.job.saida.evid;
  return `<div class="row"><div style="flex:1"><span class="eyebrow">Etapa 6</span><h2>Saída e decisão da peça</h2></div>${helpBtn('saida')}</div>
  <div class="stage-split"><section class="panel"><header><h3>Regra de decisão</h3>${og('novo','Obrigatória × opcional é novo')}</header><div class="body" style="display:flex;flex-direction:column;gap:12px">
    <div class="flow">${o.map((t,i)=>`${i?'<i>E</i>':''}<span class="${t.ativa?'on':'fault'}">${esc(t.nome)}${t.ativa?'':' (desligada)'}</span>`).join('')||'<span class="fault">nenhuma obrigatória</span>'}<i>=</i><span>PASS da peça</span></div>
    <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px"><li>Uma obrigatória com FAIL: peça <b>FAIL</b>.</li><li>Uma obrigatória sem resultado: <b>ERROR</b>, nunca PASS.</li><li>Sem obrigatória: o job não decide.</li></ul>
    ${op.length?`<span class="reason">Opcionais: ${op.map(t=>esc(t.nome)).join(', ')}</span>`:''}
    <label class="check"><input id="mon" type="checkbox" data-sc="monitor" ${S.job.saida.monitor?'checked':''}> Modo monitoramento: registra sem aprovar peça</label>
    ${S.job.saida.monitor?'<div class="note warn">Com o monitoramento ligado, nenhuma peça é aprovada ou reprovada.</div>':''}
  </div></section>
  <section class="panel"><header><h3>Evidências e rastreabilidade</h3>${og('novo','Pendência 5: a versão 1.0 não guarda imagem')}</header><div class="body" style="display:flex;flex-direction:column;gap:8px">
    ${[['todas','Salvar todas','Mais espaço em disco; melhor diagnóstico.'],['fail','Somente FAIL','Guarda a imagem da peça reprovada.'],['nao','Não salvar imagens','Só os dados do ciclo.']].map(([k,t,d])=>`<button type="button" class="opt-card" data-act="evid" data-arg="${k}" data-key="evid:${k}" aria-pressed="${ev===k}"><span class="dot"></span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}
    <label class="check"><input id="evid-err" type="checkbox" data-sc="evidErro" ${S.job.saida.evidErro?'checked':''} ${ev==='nao'?'disabled':''}> Guardar imagem também nos ciclos ERROR</label>
    <span class="eyebrow">Destinos</span>
    <div class="row"><span class="chip c-ok">Histórico local</span>${og('hoje')}</div>
    <div class="row"><span class="chip c-neu">Saída digital</span><span class="chip c-neu">TCP</span><span class="chip c-neu">CLP</span><span class="reason">versão futura</span>${og('futuro')}</div>
    <span class="eyebrow">Número de série da peça</span>
    ${[['nao','Não pedir','A Produção dispara sem número de série.'],['opcional','Opcional','O operador lê ou digita quando a peça tem número.'],['obrigatorio','Obrigatório','A Produção só dispara com o número lido.']].map(([k,t,d])=>`<button type="button" class="opt-card" data-act="serie" data-arg="${k}" data-key="serie:${k}" aria-pressed="${(S.job.saida.serie||'nao')===k}"><span class="dot"></span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}
    <span class="reason">Leitor de código USB: escreve o número e o Enter dispara o ciclo.</span>
  </div></section></div>
  ${vConcluir()}`;
}

/* --- Debug --- */
function vDebug(){
  const run=S.debug.run, stale=runStale(run), rod=S.debug.rodando;
  const t=tool(S.sel); const escTool=S.debug.escopo==='tool';
  const imgs=dsImgs();
  const rotuladas=imgs.filter(d=>escTool?d.toolGt[S.sel]:d.gt).length;
  const divDis = rotuladas?'':(escTool?`Nenhuma imagem tem resultado esperado para ${t?.nome||'esta ferramenta'}.`:'Nenhuma imagem tem resultado esperado.');
  if(divDis&&S.debug.modo==='div') S.debug.modo='todas';
  const execDis = rod?'Execução em andamento':!imgs.length?'O dataset está vazio. Importe ou adicione imagens.':escTool&&!t?'Selecione uma ferramenta em INSPEÇÕES':'';
  const L=S.debug.live, lm=S.debug.liveModo, la=S.debug.liveAtivo;
  return `<div class="row"><div style="flex:1"><span class="eyebrow">Etapa 5</span><h2>Debug</h2></div>${helpBtn('dataset')}</div>
  <div class="stage-split" style="grid-template-columns:340px minmax(0,1fr)">
    <div style="display:flex;flex-direction:column;gap:16px">
    <section class="panel"><header><h3 style="flex:1">Dataset ${og('novo')}</h3></header><div class="body" style="display:flex;flex-direction:column;gap:12px">
      <label class="field"><span>Dataset</span><select id="ds-sel" data-f="dsAtivo">${dsDoJob().map(d=>`<option value="${d.id}" ${d.id===dsAtual()?.id?'selected':''}>${esc(d.nome)} · ${d.imagens.length} imagens</option>`).join('')}${dsDoJob().length?'':'<option value="">Nenhum dataset deste programa</option>'}</select></label>
      <div class="row" style="gap:6px">${btn('Novo',{act:'modal',arg:'dsNovo',icon:'plus',cls:'sm'})}${btn('Copiar de outro programa…',{act:'modal',arg:'dsCopiar',icon:'copy',cls:'sm'})}${btn('Importar imagens…',{act:'importarImg',arg:'ds',cls:'sm'})}${btn('Renomear',{act:'modal',arg:'dsRenomear',cls:'sm ghost',dis:dsAtual()?'':'Nenhum dataset'})}${btn('Excluir dataset',{act:'modal',arg:'dsExcluir',cls:'sm ghost danger',dis:dsAtual()?'':'Nenhum dataset'})}</div>
      <div class="field"><span>Escopo</span><div class="seg"><button type="button" data-act="escopo" data-arg="job" data-key="escopo:job" aria-pressed="${!escTool}">Job inteiro</button><button type="button" data-act="escopo" data-arg="tool" data-key="escopo:tool" aria-pressed="${escTool}" ${t?'':'aria-disabled="true"'}>${esc(t?.nome||'Ferramenta')}</button></div></div>
      <div class="field"><span>Executar</span><div class="seg"><button type="button" data-act="modo" data-arg="todas" data-key="modo:todas" aria-pressed="${S.debug.modo==='todas'}">Todas</button><button type="button" data-act="modo" data-arg="fail" data-key="modo:fail" aria-pressed="${S.debug.modo==='fail'}">Até FAIL</button><button type="button" data-act="modo" data-arg="div" data-key="modo:div" aria-pressed="${S.debug.modo==='div'}" ${divDis?`aria-disabled="true" data-tip="${esc(divDis)}"`:''}>Até divergência</button></div>${divDis?`<span class="reason">${esc(divDis)}</span>`:`<span class="reason">${rotuladas} de ${imgs.length} com resultado esperado${escTool?' para esta ferramenta':''}.</span>`}</div>
      ${rod?`<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${rod.n}" aria-valuenow="${rod.i}" aria-label="Execução do dataset"><span style="width:${Math.round(rod.i/rod.n*100)}%"></span></div><div class="row"><span class="reason" style="flex:1">Executando ${rod.i} de ${rod.n}…</span>${btn('Cancelar',{act:'cancelarDs',cls:'sm'})}</div>`:btn('Executar dataset',{act:'rodarDs',icon:'play',cls:'primary',id:'btn-rodar',dis:execDis})}
    </div></section>
    <section class="panel"><header><h3 style="flex:1">Ao vivo</h3>${og('hoje','Testar uma vez existe hoje')}</header><div class="body" style="display:flex;flex-direction:column;gap:10px">
      <div class="seg" role="group" aria-label="Modo ao vivo"><button type="button" data-act="liveModo" data-arg="uma" data-key="liveModo:uma" aria-pressed="${lm==='uma'}" ${la?'aria-disabled="true"':''}>Uma vez</button><button type="button" data-act="liveModo" data-arg="continuo" data-key="liveModo:continuo" aria-pressed="${lm==='continuo'}" ${la?'aria-disabled="true"':''}>Contínuo</button><button type="button" data-act="liveModo" data-arg="atefail" data-key="liveModo:atefail" aria-pressed="${lm==='atefail'}" ${la?'aria-disabled="true"':''}>Até FAIL</button></div>
      ${lm==='uma'?btn('Executar uma vez',{act:'liveUmaVez',icon:'play',dis:S.camConectada?'':'Câmera ausente'}):la?`<div class="row">${btn('Disparar (Espaço)',{act:'liveUmaVez',icon:'play',cls:'navy',dis:S.camConectada?'':'Câmera ausente'})}${btn('Parar',{act:'liveParar',icon:'pause'})}</div><span class="reason">Cada disparo é uma peça nova. ${lm==='atefail'?'Para no primeiro FAIL.':''}</span>`:btn('Iniciar',{act:'liveIniciar',icon:'play',dis:S.camConectada?'':'Câmera ausente'})}
      ${L?`<dl class="res-box"><dt>Imagem</dt><dd class="mono">${L.frame} · ${L.hora}</dd><dt>Peça</dt><dd>${runStale(L)?'<span class="chip c-stale">DESATUALIZADO</span>':chipG(L.glob.g)}</dd><dt>Motivo</dt><dd>${esc(L.glob.txt)}</dd></dl>${btn('Abrir no editor',{act:'frameEditor',arg:L.frame,cls:'sm ghost'})}`:''}
    </div></section></div>
    <section class="panel ${stale?'is-stale':''}"><header><div class="seg"><button type="button" data-act="dsTab" data-arg="resultado" data-key="dsTab:resultado" aria-pressed="${S.dsTab==='resultado'}">Resultado</button><button type="button" data-act="dsTab" data-arg="rotulos" data-key="dsTab:rotulos" aria-pressed="${S.dsTab==='rotulos'}">Imagens e rótulos</button></div><span style="flex:1"></span>${run?`<span class="mono muted">${run.id}</span>`:''}</header><div class="body" style="display:flex;flex-direction:column;gap:12px">
      ${S.dsTab==='rotulos'?vRotulos():vRun(run,stale)}
    </div></section></div>`;
}
function labelRev(){ return hash(JSON.stringify(dsImgs().map(d=>[d.id,d.gt,d.toolGt]))); }
function vRun(run,stale){
  if(!run) return `<p class="muted" style="margin:0">Nenhuma execução. Escolha o escopo e use Executar dataset.</p>`;
  const k=run.k;
  return `${stale?`<div class="stale-band">${ICON.alert.replace('<svg','<svg width="18" height="18"')}<span class="grow"><b>DESATUALIZADO.</b> ${run.fp!==fp(S.job)?'Parâmetros mudaram':'Rótulos mudaram'} depois desta execução. Os números abaixo não valem para o job atual.</span>${btn('Executar novamente',{act:'rodarDs',cls:'sm primary',dis:S.debug.rodando?'Execução em andamento':''})}</div>`:''}
  ${run.cancelado?`<div class="note warn">Execução cancelada em ${run.n} de ${run.total}.</div>`:''}
  <div class="kpis"><div class="kpi"><small>Executadas</small><b>${run.n}<span class="muted" style="font-size:14px"> / ${run.total}</span></b></div><div class="kpi"><small>PASS · FAIL</small><b>${k.pass} · ${k.fail}</b></div><div class="kpi ${k.err?'bad':''}"><small>Erro técnico</small><b>${k.err}</b></div><div class="kpi fok ${k.fok?'bad':''}"><small>Falso OK (BAD → PASS)</small><b>${k.fok}</b></div><div class="kpi fng ${k.fng?'bad':''}"><small>Falso NG (GOOD → FAIL)</small><b>${k.fng}</b></div></div>
  <div class="row reason" style="gap:14px"><span>Acurácia sobre ${k.rot} rotuladas: <b class="mono">${k.rot?pct(k.acertos/k.rot):'—'}</b></span><span>Tempo médio <b class="mono">${ms(run.msMedio)}</b></span><span>Excluídas sem rótulo: ${k.semRot}</span>${run.parou?`<span>Interrompido em ${run.parou}</span>`:''}</div>
  <div class="row reason" style="gap:14px"><span>${run.quando}</span><span>${esc(run.dsNome)} · rótulos ${run.lrev}</span><span>Escopo: ${esc(run.escopoRot)} · ${run.modoRot}</span><span class="mono">job ${hash(run.fp)}</span></div>
  <div class="scroll-x"><table><thead><tr><th>Imagem</th><th>Esperado</th><th>Obtido</th><th>Comparação</th><th>Erro técnico</th><th>Reprovaram</th></tr></thead><tbody>
  ${run.linhas.map(l=>`<tr class="click" data-act="abrirCaso" data-arg="${l.id}" data-key="abrirCaso:${l.id}" tabindex="0"><td class="mono">${l.id}</td><td>${l.esp?`<span class="chip ${l.esp==='GOOD'?'c-ok':'c-err'}">${l.esp}</span>`:'<span class="muted">sem rótulo</span>'}</td><td>${l.obt==='ERROR'?'<span class="muted">—</span>':chipG(l.obt)}</td><td>${l.cmp==='fok'?'<span class="chip c-err">FALSO OK</span>':l.cmp==='fng'?'<span class="chip c-sys">FALSO NG</span>':l.cmp==='ok'?'<span class="muted">confere</span>':'<span class="muted">—</span>'}</td><td>${l.obt==='ERROR'?`<span class="chip c-sys">ERROR</span> <span class="reason">${esc(l.erro||'')}</span>`:'<span class="muted">—</span>'}</td><td>${esc(l.falhas)||'<span class="muted">—</span>'}</td></tr>`).join('')}
  </tbody></table></div><span class="reason">Clique numa linha para abrir a imagem e a ferramenta no editor.</span>`;
}
function vRotulos(){
  const imgs=dsImgs(), ts=S.job.tools;
  if(!imgs.length) return `<p class="muted" style="margin:0">Dataset vazio. Use Importar imagens ou Adicionar ao Dataset nas Imagens recentes.</p>`;
  const opt=(v,sel)=>`<option value="" ${!v?'selected':''}>—</option><option ${v==='GOOD'?'selected':''}>GOOD</option><option ${v==='BAD'?'selected':''}>BAD</option>`;
  return `<span class="reason">O resultado esperado é marcado por uma pessoa. Rótulos por ferramenta são opcionais.</span>
  <div class="scroll-x"><table><thead><tr><th>Imagem</th><th>Origem</th><th>Esperado da peça</th>${ts.map(t=>`<th>${esc(t.nome)}</th>`).join('')}<th><span class="sr-only">Ações</span></th></tr></thead><tbody>
  ${imgs.map(d=>`<tr><td class="mono">${d.id}</td><td>${esc(d.origem)}</td><td><select id="gt-${d.id}" data-gt="${d.id}" aria-label="Esperado de ${d.id}">${opt(d.gt)}</select></td>${ts.map(t=>`<td><select id="tg-${d.id}-${t.id}" data-tgt="${d.id}:${t.id}" aria-label="Esperado de ${esc(t.nome)} em ${d.id}">${opt(d.toolGt[t.id])}</select></td>`).join('')}<td><div class="row" style="flex-wrap:nowrap">${btn('Abrir',{act:'abrirCaso',arg:d.id,cls:'sm ghost'})}${btn('Remover '+d.id,{act:'removerDs',arg:d.id,icon:'trash',cls:'icon sm ghost'})}</div></td></tr>`).join('')}
  </tbody></table></div>`;
}

/* ---------------- produção ---------------- */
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
let geo=null;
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
/* marcas das amostras de cor (B e P) da ferramenta selecionada, com o bloco da mistura aberto */
function amostrasNaTela(cv,v,ps=null){ const t=tool(S.sel); if(!t||t.p.canal!=='pers'||S.mixFechada.has(t.id)||!t.p.amostras) return; const g=cv.getContext('2d'), k=cv.width/v.w, u=Math.max(cv.width/W,cv.height/H); g.save(); if(ps) aplicarPose(g,v,k,ps);
  Object.entries(t.p.amostras).forEach(([q,a])=>{ const x=(a.x-4-v.x0)*k, y=(a.y-4-v.y0)*k, l=9*k; g.lineWidth=2*u; g.strokeStyle=q==='b'?'#ffffff':'#0a1017'; g.strokeRect(x,y,l,l); g.strokeStyle=q==='b'?'#0a1017':'#ffffff'; g.lineWidth=1*u; g.strokeRect(x-2*u,y-2*u,l+4*u,l+4*u);
    g.font=`700 ${Math.round(11*u)}px "Source Sans 3", sans-serif`; g.textBaseline='bottom'; g.fillStyle='#F2622D'; g.fillText(q==='b'?'B':'P',x,y-3*u); }); g.restore(); }
function faixaLoc(cv,it){ if(!it?.loc||it.loc.ok) return; const g=cv.getContext('2d'), u=Math.max(cv.width/W,cv.height/H), h=22*u; g.fillStyle='rgba(176,32,24,.92)'; g.fillRect(0,0,cv.width,h); g.fillStyle='#fff'; g.font=`700 ${Math.round(12*u)}px "Source Sans 3", sans-serif`; g.textBaseline='middle'; g.fillText('PEÇA NÃO LOCALIZADA · '+(it.loc.motivo||''),8*u,h/2+1); }
function semImagem(cv,txt){ const g=cv.getContext('2d'); g.fillStyle='#0a1017'; g.fillRect(0,0,cv.width,cv.height); g.fillStyle='#8fa0b0'; g.font='700 28px Montserrat, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,cv.width/2,cv.height/2); g.textAlign='start'; }
function desenharPrincipal(){
  const cv=document.getElementById('cv-main'); if(!cv) return; const v=vistaTela(); dimensionar(cv,v,960,600); encaixar(cv); const it=imagemTrab(S.src);
  if(!it){ semImagem(cv,S.src.kind==='live'?'SEM IMAGEM DA CÂMERA':S.src.kind==='ds'?(dsImgs().length?'ESCOLHA UMA IMAGEM':'DATASET VAZIO'):'SEM IMAGEM'); return; }
  const r=resultadoAtual(), ps=poseTela(); desenharCena(cv,it,r?.res,{selId:S.sel,desat:r&&!r.vivo&&r.fp!==fp(S.job),filtro:!!S.verFiltro,camadas:true,canal:true,vista:v,pose:ps,fundo:ps?imagemBase(S.src).cv:null}); amostrasNaTela(cv,v,ps);
  const g=cv.getContext('2d'), k=cv.width/v.w, u=Math.max(cv.width/W,cv.height/H), A=areaPx();
  if(geo?.modo==='novo'){ const q=geo.rect; g.save(); if(ps) aplicarPose(g,v,k,ps); g.strokeStyle='#ffffff'; g.lineWidth=2*u; g.setLineDash([6*u,4*u]); g.strokeRect((q.x*W-v.x0)*k,(q.y*H-v.y0)*k,q.w*W*k,q.h*H*k); g.setLineDash([]); g.restore(); }
  if(modoVista()==='quadro'&&A){ const x=A.x0*k, y=A.y0*k, w=A.w*k, h=A.h*k; g.fillStyle='rgba(10,16,23,.6)'; g.fillRect(0,0,cv.width,y); g.fillRect(0,y+h,cv.width,cv.height-y-h); g.fillRect(0,y,x,h); g.fillRect(x+w,y,cv.width-x-w,h);
    g.strokeStyle='#ffffff'; g.lineWidth=1.5*u; g.setLineDash([8*u,5*u]); g.strokeRect(x,y,w,h); g.setLineDash([]); g.font=`700 ${Math.round(11*u)}px "Source Sans 3", sans-serif`; g.textBaseline='bottom'; g.fillStyle='#ffffff'; g.fillText('ÁREA DE TRABALHO',x+4*u,Math.max(14*u,y-4*u)); }
  faixaLoc(cv,it);
}
function desenharThumbs(){ document.querySelectorAll('canvas[data-thumb]').forEach(c=>{ const f=S.frames.find(x=>x.id===c.dataset.thumb); if(f) c.getContext('2d').drawImage(f.cv,0,0,c.width,c.height); }); }
/* na Produção, o filtro aparece só nas ferramentas que a Engenharia marcou */
const filtroNaProd=()=>S.job.tools.some(t=>t.ativa&&t.filtroProd)?(t=>!!t.filtroProd):false;
function desenharProd(){ const cv=document.getElementById('cv-prod'); if(!cv) return; const v=vistaDe(S.job); dimensionar(cv,v,960,600); encaixar(cv); const u=S.prod.ultimo;
  if(u){ desenharCena(cv,u.it,u.res,{filtro:filtroNaProd(),vista:v}); faixaLoc(cv,u.it); } else if(!S.camConectada) semImagem(cv,'SEM IMAGEM DA CÂMERA'); else { const it=imagemTrab({kind:'live'}); desenharCena(cv,it,null,{filtro:filtroNaProd(),vista:v}); faixaLoc(cv,it); } } /* aguardando a peça: janelas em cinza, sem resultado */
function desenharHistDet(){ ['hist-cv','ciclo-cv'].forEach(id=>{ const cv=document.getElementById(id); if(!cv) return; const h=S.hist.find(x=>x.id===(id==='hist-cv'?S.histSel:S.modal?.id));  if(h?.evid){ dimensionar(cv,h.area||QUADRO,480,300); desenharCena(cv,h.evid,h.res,{tools:h.ferr||[],vista:h.area||null}); } }); }
/* evidência gravada em disco: abre só quando o ciclo é aberto na tela */

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hora=()=>new Date().toLocaleTimeString('pt-BR').slice(0,5);
const MODO_LOCAL=false;
function estadoCam(){return null;}
const nMedia=()=>1;
function vAjusteCam(){return vSimCam();}
function testarImagem(it){it.testado={...rodarJob(S.job,it.img),fp:fp(S.job),hora:hora()};}
function toast(txt){S.toast={txt};render();setTimeout(()=>{S.toast=null;document.querySelector('.toast')?.remove()},3500);}
function sample(cen,seed){return criarImagem(cen,seed);}
function demoModal(){
if(S.modal.tipo==='ciclo'){ const h=S.hist.find(x=>x.id===S.modal.id); return '<div class="scrim"><div class="modal wide" role="dialog"><header><h2>Ciclo '+esc(h.id)+'</h2></header><div class="body">'+vCicloDet(h,'ciclo-cv')+'</div><footer>'+btn('Fechar',{act:'fecharModal',cls:'primary'})+'</footer></div></div>'; }
if(S.modal.tipo==='biblioteca'){return '<div class="scrim"><div class="modal wide" role="dialog"><header><h2>Adicionar inspeção</h2></header><div class="body"><div class="lib">'+Object.entries(TIPOS).map(([k,t])=>'<button type="button" class="opt-card" data-act="addFerr" data-arg="'+k+'"><span><b>'+esc(t.nome)+'</b><small>'+esc(t.pergunta)+' · '+esc(t.unidade)+'</small></span></button>').join('')+'</div></div><footer>'+btn('Cancelar',{act:'fecharModal'})+'</footer></div></div>';} const prod=S.modal.prod,L=filtrarProgramas(S.modal.q||'');
return '<div class="scrim"><div class="modal lista" role="dialog"><header><h2>'+(prod?'Executar em produção':'Abrir programa')+'</h2></header><div class="body"><div class="busca"><input id="m-busca" data-f="busca" placeholder="Buscar programa" value="'+esc(S.modal.q||'')+'"><span class="reason">'+L.length+' de '+S.recentes.length+'</span></div><div class="pick-list">'+L.map(r=>'<button class="pick-row" data-act="'+(prod?'iniciarProd':'abrirEngenhariaJob')+'" data-arg="'+esc(r.k)+'"><span class="pk-nome">'+esc(r.nome)+'</span><span class="pk-meta mono">'+esc(r.pasta)+'</span><span class="pk-cam">Câmera simulada</span><span class="pk-data">'+r.data+'</span><span class="pk-est"><span class="chip c-ok">compatível</span></span></button>').join('')+'</div></div><footer>'+(!prod?btn('Novo programa simulado',{act:'novoPrograma',cls:'primary'}):'')+btn('Cancelar',{act:'fecharModal'})+'</footer></div></div>';
}
const allowed=new Set('go abrirProducao abrirEngenharia iniciarProd abrirEngenhariaJob abrirOutro abrirJob fecharModal sairEng sairProd stage corrigir pop help sel olho olhoTodas toggleL toggleR maxImg filme verFiltro vistaModo src frame dsNav testarJob dsTab escopo modo liveModo liveUmaVez disparar proxima pausar retomar trocarProg verCiclo histSel limparFiltros lenteAbrir areaAbrir novoPrograma modal addFerr desenhar cancelarDesenho capturar salvar salvarSair ensinar contar renomear excluirFerr duplicar loopToggle loopReiniciar lenteZerar areaLimpar areaAjustar camReset camTravar camAuto locModo locDesenhar locEnsinar locImg rodarDs abrirCaso cancelarDs'.split(' '));
function render(){
 const app=document.getElementById('app'),ae=document.activeElement,id=ae?.id, p=S.prod;
 app.className=S.view==='prod'?'prod-mode':'';
 const v=S.view==='prod'?vProd():S.view==='eng'?vEng():vAdmin();
 app.innerHTML='<div class="view">'+v+'</div><div class="revbar" role="region"><span class="tag">DEMONSTRAÇÃO</span>'+(S.view==='eng'?'<label>Fonte da câmera <select id="demo-source" '+(S.job.nome==='BASE-4T.pjob'?'disabled':'')+'><option value="pcb" '+(S.job.demoSource==='pcb'?'selected':'')+'>PCB · vídeo</option><option value="synthetic" '+(S.job.demoSource!=='pcb'?'selected':'')+'>BASE-4T · sintético</option></select></label>':'')+'<label style="'+(S.job.demoSource==='pcb'?'display:none':'')+'">Peça simulada <select id="rv-cen" '+(p.estado==='INSPECTING'?'disabled':'')+'><option value="ok" '+(S.live.cen==='ok'?'selected':'')+'>Peça boa</option><option value="sem_t2" '+(S.live.cen==='sem_t2'?'selected':'')+'>Sem terminal 2</option></select></label>'+(S.view==='eng'?'<button type="button" data-act="loopToggle" id="demo-loop" aria-pressed="'+(!S.loop.playing)+'">'+(S.loop.playing?'Congelar quadro':'Retomar vídeo')+'</button><button type="button" data-act="loopReiniciar">Reiniciar loop</button><span class="hint" id="demo-frame">'+esc((S.loop.playing?'VÍDEO SIMULADO · ':'QUADRO CONGELADO · ')+S.loop.label)+'</span>':'')+'<span class="hint">Demonstração offline · edição somente nesta sessão · sem câmera real</span><span class="sp"></span><a class="btn ghost" href="/precise/'+esc(location.search)+'">Voltar ao site</a></div>'+(S.modal?demoModal():'')+(S.help?vHelp():'')+(S.toast?'<div class="toast" role="status">'+esc(S.toast.txt)+'</div>':'');
 app.querySelectorAll('[data-act]').forEach(el=>{if(!allowed.has(el.dataset.act)){el.setAttribute('aria-disabled','true');el.title='Disponível na versão completa';}});
 app.querySelectorAll('input,select,textarea').forEach(el=>{if(!['rv-cen','demo-source','prog-busca','hist-busca','hist-filtro','hist-prog','m-busca','nome-prog'].includes(el.id)&&!(S.view==='eng'&&S.stage==='inspecoes'&&['p','pn','pe','pc','pb','tc','roi'].some(k=>el.dataset[k]!==undefined))&&!(S.view==='eng'&&(['simcam','loc','lente','lenten','lenteg','lenteo','area'].some(k=>el.dataset[k]!==undefined)))){el.disabled=true;el.title='Somente leitura na demonstração';}});
 app.querySelectorAll('button[type=submit]').forEach(el=>el.disabled=true);
 // Preserve original canvases and overlays.
 if(S.view==='eng'){pintarMedidas();desenharRefs();desenharArea();desenharLente();desenharLoc();desenharPrincipal();desenharThumbs();paintSimCam();}
 if(S.view==='prod'){const cv=document.getElementById('cv-prod');if(cv){const v=vistaDe(S.job);dimensionar(cv,v,960,600);encaixar(cv);const it=p.ultimo?.it||(S.job.demoSource==='pcb'?pcbFrame():sample(p.cen,7));desenharCena(cv,alinhado(it)||it,p.ultimo?.res,{vista:v});}}
 desenharHistDet();if(S.help)posHelp();syncPcbVideo();
 if(id&&document.getElementById(id))document.getElementById(id).focus();
}
function cycle(){
 const P=S.prod;if(P.estado!=='ARMED')return;P.estado='INSPECTING';render();
 setTimeout(()=>{const it=S.job.demoSource==='pcb'?pcbFrame():sample(P.cen,1000+P.ciclo),r=rodarJob(S.job,it.img);const c={id:'C-'+(++P.ciclo),hora:hora(),sn:null,it,res:r.res,glob:r.glob,ms:r.ms};P.ultimo=c;P.fila.unshift(c);P.estado='WAIT REMOVE';
 S.hist.push({id:c.id,hora:c.hora,job:S.job.nome,jobUid:uidDe(S.job),cam:'SIMULADA',g:r.glob.g,motivo:r.glob.txt,politica:'todas',res:r.res,ms:r.ms,evid:it,ferr:S.job.tools.map(t=>({id:t.id,nome:t.nome,tipo:t.tipo,roi:{...t.roi},ativa:t.ativa,obrigatoria:t.obrigatoria}))});render();},100);
}
function action(a,arg){ const P=S.prod;switch(a){
case 'go':S.view=arg;S.modal=null;break;
case 'abrirProducao':case 'trocarProg':S.modal={tipo:'escolher',prod:true};break;
case 'abrirEngenharia':case 'abrirOutro':S.modal={tipo:'escolher',prod:false};break;
case 'iniciarProd':if(!S.arquivos[arg])return;loadDemo(arg);startLoop();if(readiness().e){toast('Complete as inspeções antes de executar.');return;}S.view='prod';S.modal=null;P.estado='ARMED';P.cen=S.live.cen;P.ultimo=null;break;
case 'abrirEngenhariaJob':case 'abrirJob':if(!S.arquivos[arg])return;loadDemo(arg);S.view='eng';S.stage='inspecoes';S.modal=null;startLoop();if(S.job.demoSource==='pcb')seedPcbDataset();break;
case 'novoPrograma':newDemo();break;case 'modal':if(arg==='biblioteca'){S.loop.playing=false;S.modal={tipo:'biblioteca'};}break;case 'addFerr':if(TIPOS[arg]&&S.job.tools.length<8){const t=novaFerramenta(arg);S.job.tools.push(t);S.sel=t.id;S.modal=null;S.desenhar=t.id;S.loop.playing=false;}break;case 'desenhar':S.sel=arg;S.desenhar=arg;S.loop.playing=false;break;case 'cancelarDesenho':S.desenhar=null;geo=null;break;case 'loopToggle':S.loop.playing=!S.loop.playing;S.src={kind:'live'};break;case 'loopReiniciar':startLoop();break;case 'capturar':captureDemo();break;case 'ensinar':{const t=tool(arg),it=imagemTrab(S.src);if(t&&it){t.p.ref=refDe(it.img,t.roi);S.loop.playing=false;}break;}case 'contar':{const [t,v]=arg.split(':');if(tool(t))tool(t).p.inverter=v==='p';break;}case 'duplicar':{const t=tool(S.sel);if(t&&S.job.tools.length<8){const n=JSON.parse(JSON.stringify(t));n.id=novoId('t');n.nome+=' (cópia)';S.job.tools.push(n);S.sel=n.id;}break;}case 'excluirFerr':S.job.tools=S.job.tools.filter(t=>t.id!==arg);S.sel=S.job.tools[0]?.id||null;S.pop=null;break;case 'renomear':S.renomear=true;break;case 'salvar':case 'salvarSair':saveDemo();if(a==='salvarSair'){S.view='inicio';S.pop=null;}break;case 'fecharModal':S.modal=null;break;
case 'sairEng':case 'sairProd':S.view='inicio';S.pop=null;break;
case 'stage':S.stage=arg;if(arg==='localizar'){S.loop.playing=false; if(S.job.demoSource==='pcb'&&dsImgs().length)S.src={kind:'ds',id:dsImgs()[0].id};}else if(arg==='conectar'){S.src={kind:'live'};}break;
case 'corrigir':S.stage=arg.split(':')[0];break;
case 'pop':S.pop=S.pop===arg?null:arg;break;
case 'help':S.help=S.help===arg?null:arg;break;
case 'sel':S.sel=arg;break;
case 'olho':S.ocultas.has(arg)?S.ocultas.delete(arg):S.ocultas.add(arg);break;
case 'olhoTodas':S.ocultas=S.ocultas.size?new Set():new Set(S.job.tools.map(t=>t.id));break;
case 'toggleL':S.hideL=!S.hideL;break;case 'toggleR':S.hideR=!S.hideR;break;case 'maxImg':S.maxImg=!S.maxImg;break;case 'filme':S.filmFechado=!S.filmFechado;break;case 'verFiltro':S.verFiltro=!S.verFiltro;break;
case 'camReset':case 'camAuto':S.job.demoCam={...SIM_CAM_DEFAULT};S.camLocked=false;pcbTime=-1;lastPcb=null;break;case 'camTravar':S.camLocked=true;break;case 'locModo':S.job.localizar={...locDe(),ativo:arg==='ref'};break;case 'locDesenhar':S.loop.playing=false;S.locDesenhar=!S.locDesenhar;break;case 'locEnsinar':{const L=locDe(),it=imagemBase(S.src);if(it&&L.roi){const r=refDe(it.img,L.roi);if(r)S.job.localizar={...L,ref:r};S.loop.playing=false;}break;}case 'locImg':{const list=S.src.kind==='ds'?dsImgs():S.frames;const i=list.findIndex(f=>f.id===S.src.id);S.src.id=list[clamp(i+Number(arg),0,list.length-1)]?.id;break;}case 'rodarDs':runDemoDs();return;case 'cancelarDs':S.debug.rodando=null;break;case 'abrirCaso':S.src={kind:'ds',id:arg};S.stage='inspecoes';break;case 'vistaModo':S.vistaModo=arg;break;case 'src':S.src={kind:arg,id:arg==='frame'?S.frames[0]?.id:arg==='ds'?dsImgs()[0]?.id:undefined};break;
case 'frame':S.src={kind:'frame',id:arg};break;
case 'dsNav':{const i=dsImgs().findIndex(d=>d.id===S.src.id);S.src.id=dsImgs()[clamp(i+Number(arg),0,dsImgs().length-1)]?.id;break;}
case 'testarJob':{const it=imagemDe(S.src);if(it){S.loop.playing=false;testarImagem(it);}break;}
case 'dsTab':S.dsTab=arg;break;case 'escopo':S.debug.escopo=arg;break;case 'modo':S.debug.modo=arg;break;case 'liveModo':S.debug.liveModo=arg;break;
case 'liveUmaVez':{const r=rodarJob(S.job,sample(S.live.cen,7).img);S.debug.live={...r,fp:fp(S.job),frame:'Simulação',hora:hora()};break;}
case 'lenteAbrir':S.lenteAberta=!S.lenteAberta;S.loop.playing=false;S.src={kind:'live'};break;case 'areaAbrir':S.areaAberta=!S.areaAberta;S.loop.playing=false;S.src={kind:'live'};break;case 'lenteZerar':setLens(0);break;case 'areaLimpar':S.job.camera.area=null;break;case 'areaAjustar':adjustToolsToArea();break;
case 'disparar':cycle();return;case 'proxima':if(P.estado==='WAIT REMOVE'){P.estado='ARMED';P.ultimo=null;}break;
case 'pausar':if(P.estado==='ARMED'||P.estado==='WAIT REMOVE'){P.anterior=P.estado;P.estado='PAUSED';}break;
case 'retomar':if(P.estado==='PAUSED')P.estado=P.anterior||'ARMED';break;
case 'verCiclo':S.modal={tipo:'ciclo',id:arg};break;case 'histSel':S.histSel=arg;break;case 'limparFiltros':S.histBusca='';S.histFiltro='todos';S.histProg='todos';break;
default:return;}render();
}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-act]');if(el){if(el.getAttribute('aria-disabled')==='true'){e.preventDefault();return;}action(el.dataset.act,el.dataset.arg);}});
document.addEventListener('submit',e=>e.preventDefault());
document.addEventListener('input',e=>{const f=e.target.dataset.f;if(['progBusca','histBusca'].includes(f)){S[f]=e.target.value;render();}else if(f==='busca'&&S.modal){S.modal.q=e.target.value;render();}});
document.addEventListener('change',e=>{if(e.target.id==='rv-cen'){S.live.cen=e.target.value;S.prod.cen=e.target.value;S.src={kind:'live'};if(S.view==='eng'){S.loop.playing=false;S.loop.frame=sample(S.live.cen,7);S.loop.label='Quadro fixo · '+(S.live.cen==='ok'?'peça boa':'sem terminal 2');}render();}else if(['histFiltro','histProg'].includes(e.target.dataset.f)){S[e.target.dataset.f]=e.target.value;render();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){S.modal=null;S.pop=null;S.help=null;S.desenhar=null;geo=null;render();}if(e.code==='Space'&&e.target===document.body&&S.view==='prod'){e.preventDefault();if(S.prod.estado==='WAIT REMOVE')action('proxima');else cycle();}});
window.addEventListener('resize',render);
S.job.camera={esperada:'Câmera simulada',id:CAM_LOCAL};S.job.pasta='Demonstração / programas';S.cfg.pasta=S.job.pasta;S.cfg.hist='Histórico temporário';S.jobSalvo=JSON.parse(JSON.stringify(S.job));gravarArquivo(S.job,'Hoje');
S.frames=['ok','sem_t2'].map((c,i)=>Object.assign(sample(c,7+i),{id:'F0'+(i+1),hora:'Demo',testado:null})); S.datasets=[{id:'DS1',nome:'Amostras de demonstração',job:uidDe(S.job),imagens:S.frames.map((f,i)=>({...f,id:'D0'+(i+1),origem:'Amostra sintética',gt:i?'BAD':'GOOD',toolGt:{}}))}]; S.jobSalvo=JSON.parse(JSON.stringify(S.job));

const baseSampleKey=S.recentes[0].k;
S.loop={playing:true,elapsed:0,frame:null,label:'Loop de câmera simulada'};
let demoFrames={ok:sample('ok',7),sem_t2:sample('sem_t2',8)},lastTick=performance.now(),dragStart=null;
function startLoop(){S.loop.playing=true;S.loop.elapsed=0;S.loop.frame=demoFrames.ok;S.loop.label=S.job.demoSource==='pcb'?'PCB · vídeo de microvariação':'Loop · peça boa em inspeção';lastTick=performance.now();S.src={kind:'live'};if(S.job.demoSource==='pcb'){try{pcbVideo.currentTime=0;}catch(e){}syncPcbVideo();}}
function loadDemo(k){S.job=JSON.parse(JSON.stringify(S.arquivos[k]));S.jobSalvo=JSON.parse(JSON.stringify(S.job));S.sel=S.job.tools[0]?.id||null;S.novo=false;S.renomear=false;S.desenhar=null;S.ocultas=new Set();S.src={kind:'live'};S.debug.run=null;}
function newDemo(){S.job={demoSource:'pcb',nome:'NOVO-PROGRAMA.pjob',uid:'demo-'+Date.now(),pasta:S.cfg.pasta,camera:{esperada:'Câmera simulada',id:CAM_LOCAL},localizar:'fixo',disparo:'manual',tools:[],saida:{monitor:false,evid:'todas',evidErro:true}};S.jobSalvo=JSON.parse(JSON.stringify(S.job));S.novo=true;S.sel=null;S.pop=null;S.modal=null;S.view='eng';S.stage='inspecoes';S.ocultas=new Set();S.desenhar=null;S.job.demoCam={...SIM_CAM_DEFAULT};S.camLocked=false;startLoop();seedPcbDataset();}
function saveDemo(){if(S.job.nome==='BASE-4T.pjob'){S.job.nome='SIMULACAO-BASE-4T.pjob';S.job.uid='demo-'+Date.now();}const nome=S.job.nome||'NOVO-PROGRAMA.pjob';S.job.nome=nome.endsWith('.pjob')?nome:nome+'.pjob';S.recentes=S.recentes.filter(r=>r.k===baseSampleKey);const original=S.arquivos[baseSampleKey];S.arquivos={[baseSampleKey]:original};gravarArquivo(S.job,'Nesta sessão');S.jobSalvo=JSON.parse(JSON.stringify(S.job));S.novo=false;S.renomear=false;S.pop=null;}
function captureDemo(){const it=imagemDe(S.src);if(!it)return;S.loop.playing=false;const img={largura:W,altura:H,dados:new Uint8ClampedArray(it.img.dados)};const f={img,cv:paraCanvas(img),id:'F'+String(++S.frameSeq+2).padStart(2,'0'),hora:hora(),testado:null};S.frames.push(f);if(S.frames.length>12)S.frames.shift();S.src={kind:'frame',id:f.id};}
function loopImage(elapsed){
 const phase=elapsed%14000, good=phase<7000, t=phase%7000, src=demoFrames[good?'ok':'sem_t2'];
 let dx, label;
 if(t<4000){dx=0;label=good?'peça boa em inspeção':'peça sem terminal 2 em inspeção';}
 else if(t<5000){dx=Math.round((t-4000)/1000*440);label='peça saindo';}
 else if(t<5900){dx=440;label='gabarito vazio';}
 else{dx=-Math.round((7000-t)/1100*440);label='nova peça entrando';}
 if(t>=5900){const next=demoFrames[good?'sem_t2':'ok'];return shifted(next,dx,label);}
 return shifted(src,dx,label);
}
function shifted(src,dx,label){if(!dx)return {frame:src,label:'Loop · '+label};const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(src.cv,0,0);g.fillStyle='#3c4248';g.fillRect(60,50,360,200);g.drawImage(src.cv,60,50,360,200,60+dx,50,360,200);return {frame:{img:{largura:W,altura:H,dados:g.getImageData(0,0,W,H).data},cv,cen:src.cen,seed:0},label:'Loop · '+label};}
setInterval(()=>{const n=performance.now(),dt=n-lastTick;lastTick=n;if(S.job.demoSource==='pcb')return;if(S.view!=='eng'||!S.loop.playing||S.src.kind!=='live'||S.modal||S.desenhar)return;S.loop.elapsed+=Math.min(dt,250);const {frame,label}=loopImage(S.loop.elapsed);S.loop.frame=frame;S.loop.label=label;const tag=document.getElementById('demo-frame');if(tag)tag.textContent=label;const cv=document.getElementById('cv-main');if(cv){const v=vistaTela();desenharCena(cv,frame,null,{selId:S.sel,camadas:true,vista:v});const glob=document.querySelector('.glob');if(glob){glob.innerHTML='<span class="chip c-info">VÍDEO SIMULADO</span><span>Congele ou teste o quadro atual</span>';}}},150);
function demoPoint(cv,e){const b=cv.getBoundingClientRect(),v=vistaTela();return {x:clamp((v.x0+(e.clientX-b.left)/b.width*v.w)/W,0,1),y:clamp((v.y0+(e.clientY-b.top)/b.height*v.h)/H,0,1)};}
document.addEventListener('pointerdown',e=>{const cv=e.target;if(cv.id!=='cv-main'||!S.desenhar)return;e.preventDefault();cv.setPointerCapture(e.pointerId);dragStart=demoPoint(cv,e);geo={modo:'novo',rect:{x:dragStart.x,y:dragStart.y,w:.001,h:.001}};});
document.addEventListener('pointermove',e=>{if(!dragStart||!S.desenhar)return;const cv=document.getElementById('cv-main');if(!cv)return;const p=demoPoint(cv,e);geo.rect={x:Math.min(p.x,dragStart.x),y:Math.min(p.y,dragStart.y),w:Math.max(.001,Math.abs(p.x-dragStart.x)),h:Math.max(.001,Math.abs(p.y-dragStart.y))};desenharPrincipal();});
document.addEventListener('pointerup',e=>{if(!dragStart||!S.desenhar)return;const t=tool(S.desenhar),q=geo?.rect;if(t&&q&&q.w*W>=3&&q.h*H>=3)t.roi=q;dragStart=null;geo=null;S.desenhar=null;render();});
document.addEventListener('pointercancel',()=>{dragStart=null;geo=null;});
document.addEventListener('change',e=>{if(S.view!=='eng'||S.stage!=='inspecoes')return;const x=e.target,d=x.dataset,t=tool(S.sel);if(x.id==='nome-prog'){S.job.nome=x.value.trim().slice(0,40)||'NOVO-PROGRAMA';S.job.nome=S.job.nome.replace(/\\.pjob$/i,'')+'.pjob';S.renomear=false;render();return;}if(!t)return;let changed=true;if(d.tc!==undefined){t[d.tc]=x.type==='checkbox'?x.checked:x.value.slice(0,40);}else if(d.pb!==undefined)t.p[d.pb]=x.checked;else if(d.pc!==undefined)t.p[d.pc]=x.value;else if(d.p!==undefined||d.pn!==undefined||d.pe!==undefined){const k=d.p??d.pn??d.pe,n=Number(x.value);if(Number.isFinite(n))t.p[k]=clamp(n,Number(x.min)||0,Number(x.max)||255);}else if(d.roi!==undefined){const k=d.roi,axis=k==='x'||k==='w'?W:H,v=clamp(Number(x.value)/axis,k==='w'||k==='h'?3/axis:0,1);t.roi[k]=v;t.roi.x=clamp(t.roi.x,0,1-t.roi.w);t.roi.y=clamp(t.roi.y,0,1-t.roi.h);}else changed=false;if(changed){S.loop.playing=false;render();}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nome-prog')e.target.dispatchEvent(new Event('change',{bubbles:true}));});

const pcbVideo=document.createElement('video');pcbVideo.src='media/PRECISE_camera_motherboard_loop.mp4';pcbVideo.loop=true;pcbVideo.muted=true;pcbVideo.playsInline=true;pcbVideo.preload='auto';pcbVideo.setAttribute('aria-hidden','true');pcbVideo.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0';document.body.appendChild(pcbVideo);
const pcbPoster=new Image();pcbPoster.src='media/PRECISE_camera_reference.png';
let lastPcb=null,pcbTime=-1;
function readPcb(){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});const p=simCam();g.filter='brightness('+((p.exposure/100)*(p.gain/100))+') blur('+((100-p.focus)*.022)+'px)';
 if(pcbVideo.readyState>=2)g.drawImage(pcbVideo,0,0,W,H);else if(pcbPoster.complete&&pcbPoster.naturalWidth)g.drawImage(pcbPoster,0,0,W,H);else{g.fillStyle='#15212a';g.fillRect(0,0,W,H);g.fillStyle='#eee';g.font='16px sans-serif';g.fillText('Carregando vídeo de PCB…',100,H/2);}
 g.filter='none';const im=g.getImageData(0,0,W,H),d=im.data;const tint=(p.temperature-5500)/3500;for(let i=0;i<d.length;i+=4){d[i]*=1+.18*tint;d[i+2]*=1-.18*tint;}g.putImageData(im,0,0);return {img:{largura:W,altura:H,dados:im.data},cv,cen:'pcb',seed:Math.round(pcbVideo.currentTime*1000)};}
function pcbFrame(){if(!lastPcb||Math.abs(pcbTime-pcbVideo.currentTime)>.012){lastPcb=readPcb();pcbTime=pcbVideo.currentTime;}return lastPcb;}
function syncPcbVideo(){const go=S.job.demoSource==='pcb'&&S.loop.playing&&S.src.kind==='live'&&(S.view==='eng'||(S.view==='prod'&&S.prod.estado==='ARMED'))&&!S.modal&&!S.desenhar;if(go){pcbVideo.play().catch(()=>{});}else pcbVideo.pause();}
pcbVideo.addEventListener('error',()=>{S.loop.playing=false;S.loop.label='Vídeo indisponível · imagem de referência ou fonte sintética';if(S.job.demoSource==='pcb')render();}); pcbVideo.addEventListener('loadeddata',()=>{lastPcb=null;if(S.job.demoSource==='pcb'){seedPcbDataset();render();}});
pcbPoster.addEventListener('load',()=>{lastPcb=null;if(S.job.demoSource==='pcb'){seedPcbDataset();render();}});
function paintPcb(){if(S.view==='eng'&&S.job.demoSource==='pcb'&&pcbVideo.readyState>=2&&!dsDoJob().length&&seedPcbDataset()){render();return;}if(S.job.demoSource!=='pcb'||!S.loop.playing||S.src.kind!=='live'||S.modal||S.desenhar)return;
 if(S.view==='eng'&&S.stage==='conectar'){paintSimCam();if(S.lenteAberta)desenharLente();if(S.areaAberta)desenharArea();return;}const cv=document.getElementById(S.view==='prod'?'cv-prod':'cv-main');if(!cv||(S.view==='prod'&&S.prod.estado!=='ARMED'))return;
 if(pcbVideo.readyState<2)return;
 const frame=pcbFrame(),v=S.view==='eng'?vistaTela():vistaDe(S.job);S.loop.frame=frame;S.loop.label='PCB · vídeo simulado · '+pcbVideo.currentTime.toFixed(1)+' s';dimensionar(cv,v,960,600);encaixar(cv);desenharCena(cv,corrigidaIt(frame),null,{selId:S.view==='eng'?S.sel:null,camadas:S.view==='eng',vista:v});const tag=document.getElementById('demo-frame');if(tag)tag.textContent='VÍDEO SIMULADO · '+S.loop.label;
 const glob=document.querySelector('.glob');if(glob&&S.view==='eng')glob.innerHTML='<span class="chip c-info">VÍDEO SIMULADO</span><span>Congele ou teste o quadro atual</span>';}
setInterval(paintPcb,40);
document.addEventListener('change',e=>{if(e.target.id!=='demo-source'||S.view!=='eng'||S.job.nome==='BASE-4T.pjob')return;S.job.demoSource=e.target.value;lastPcb=null;pcbTime=-1;startLoop();if(S.job.demoSource==='pcb')seedPcbDataset();render();});


const SIM_CAM_DEFAULT={exposure:100,gain:100,temperature:5500,focus:100};
const simCam=()=>S.job.demoCam||SIM_CAM_DEFAULT;
function vSimCam(){const p=simCam(),rows=[['exposure','Exposição relativa (%)',50,180,1],['gain','Ganho (%)',50,200,1],['temperature','Temperatura de cor (K)',2500,8500,100],['focus','Foco (%)',0,100,1]];return '<span class="eyebrow">Ajuste da câmera · simulação</span><div class="note info">Os valores alteram pixels do vídeo simulado, não controlam hardware.</div><div class="row">'+btn('Ajustar e travar',{act:'camTravar',pressed:!!S.camLocked})+btn('Voltar ao automático',{act:'camAuto',cls:'ghost'})+btn('Restaurar valores',{act:'camReset',cls:'sm'})+'</div>'+rows.map(([k,l,min,max,step])=>'<label class="field"><span>'+l+' <b id="camvalue-'+k+'">'+p[k]+'</b></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'" data-simcam="'+k+'" '+(S.camLocked?'disabled':'')+' aria-label="'+l+'"></label>').join('')+'<canvas id="cv-simcam" width="480" height="300" style="width:100%;max-width:480px;border-radius:8px;background:#111827"></canvas><span class="reason">'+(S.camLocked?'Valores travados nesta sessão':'Ajustes manuais disponíveis')+'</span>';}
function paintSimCam(){const cv=document.getElementById('cv-simcam');if(!cv)return;const it=S.job.demoSource==='pcb'?pcbFrame():imagemDe({kind:'live'});if(it)cv.getContext('2d').drawImage(it.cv,0,0,cv.width,cv.height);}
document.addEventListener('input',e=>{const k=e.target.dataset.simcam;if(!k||!Object.hasOwn(SIM_CAM_DEFAULT,k)||S.camLocked)return;S.job.demoCam={...simCam(),[k]:Number(e.target.value)};S.camLocked=false;pcbTime=-1;lastPcb=null;const label=document.getElementById('camvalue-'+k);if(label)label.textContent=e.target.value;paintSimCam();});
document.addEventListener('change',e=>{const k=e.target.dataset.loc;if(!k)return;const el=e.target;S.job.localizar={...locDe(),[k]:clamp(+el.value,+el.min,+el.max)};render();});
function seedPcbDataset(){
 if(S.job.demoSource!=='pcb'||dsDoJob().length)return;
 const img=pcbVideo.readyState>=2?pcbVideo:null;if(!img)return;
 const sourceW=img.naturalWidth||img.videoWidth,sourceH=img.naturalHeight||img.videoHeight; const sw=Math.min(sourceW,sourceH*W/H),sh=sw*H/W;
 function make(angle,id,label){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#151b22';g.fillRect(0,0,W,H);g.translate(W/2,H/2);g.rotate(angle*Math.PI/180);g.scale(1.10,1.10);g.drawImage(img,(sourceW-sw)/2,(sourceH-sh)/2,sw,sh,-W/2,-H/2,W,H);g.resetTransform();return {img:{largura:W,altura:H,dados:g.getImageData(0,0,W,H).data},cv,cen:'pcb',seed:angle,id,origem:label,gt:null,toolGt:{},hora:'Exemplo',testado:null};}
 const f0=make(0,'D01','Referência · 0°'),f1=make(4,'D02','Mesma PCB · +4°'),f2=make(-3,'D03','Mesma PCB · −3°');
 const ds={id:'DS'+(++S.dsSeq+1),nome:'PCB · referência e rotação',job:uidDe(S.job),imagens:[f0,f1,f2]};S.datasets.push(ds);S.dsAtivo=ds.id;
 S.frames=[f0,f1,f2].map((f,i)=>({...f,id:'F0'+(i+1)}));
 const roi={x:.37,y:.30,w:.20,h:.22};const ref=refDe(f0.img,roi);
 if(ref&&!locDe().ref){S.job.localizar={...LOC_PADRAO(),ativo:false,roi,ref};}return true;
}
let locStart=null;
function locPoint(cv,e){const b=cv.getBoundingClientRect();return{x:clamp((e.clientX-b.left)/b.width,0,1),y:clamp((e.clientY-b.top)/b.height,0,1)};}
document.addEventListener('pointerdown',e=>{if(e.target.id!=='cv-loc'||!S.locDesenhar)return;e.preventDefault();e.target.setPointerCapture(e.pointerId);locStart=locPoint(e.target,e);locGeo={rect:{x:locStart.x,y:locStart.y,w:.001,h:.001}};});
document.addEventListener('pointermove',e=>{if(!locStart)return;const cv=document.getElementById('cv-loc');if(!cv)return;const p=locPoint(cv,e);locGeo.rect={x:Math.min(p.x,locStart.x),y:Math.min(p.y,locStart.y),w:Math.abs(p.x-locStart.x),h:Math.abs(p.y-locStart.y)};desenharLoc();});
document.addEventListener('pointerup',()=>{if(!locStart)return;const q=locGeo?.rect;if(q&&q.w*W>=16&&q.h*H>=16)S.job.localizar={...locDe(),roi:q,ref:null};locStart=null;locGeo=null;S.locDesenhar=false;render();});
function runDemoDs(){const imgs=dsImgs(),t=tool(S.sel),scope=S.debug.escopo, modo=S.debug.modo;if(!imgs.length||!S.job.tools.length)return;let lines=[],k={pass:0,fail:0,err:0,fok:0,fng:0,rot:0,acertos:0,semRot:0},soma=0;
 for(const d of imgs){const r=rodarJob(S.job,d.img),rr=t?r.res[t.id]:null;d.testado={...r,fp:fp(S.job),hora:hora()};const obt=scope==='job'?r.glob.g:rr?.decisao;const g=['PASS','FAIL'].includes(obt)?obt:'ERROR';const esp=scope==='job'?d.gt:d.toolGt[t?.id];k[g==='PASS'?'pass':g==='FAIL'?'fail':'err']++;if(!esp)k.semRot++;let cmp='';if(esp&&g!=='ERROR'){k.rot++;cmp=esp==='GOOD'?(g==='PASS'?'ok':'fng'):(g==='FAIL'?'ok':'fok');if(cmp==='ok')k.acertos++;else k[cmp]++;}lines.push({id:d.id,obt:g,esp,cmp,erro:g==='ERROR'?r.glob.txt:'',falhas:S.job.tools.filter(x=>r.res[x.id]?.decisao==='FAIL').map(x=>x.nome).join(', ')});soma+=r.ms;if(modo==='fail'&&g==='FAIL'||modo==='div'&&['fok','fng'].includes(cmp))break;}
 S.debug.run={id:'RUN-DEMO',quando:hora(),dsNome:dsAtual().nome,fp:fp(S.job),lrev:labelRev(),n:lines.length,total:imgs.length,k,linhas:lines,msMedio:soma/lines.length,escopo:scope,modo,escopoRot:scope==='job'?'Job inteiro':t?.nome,modoRot:modo};S.dsTab='resultado';render();}


let areaGeo=null;
function setLens(value){const v=Number(value);if(!Number.isFinite(v))return;const c=Math.round(clamp(v,-.5,.5)*100)/100;S.job.camera.lente=c?{c}:null;S.debug.run=null;}
function lensNotice(){if(locDe().ref||S.job.tools.some(t=>t.p.ref))toast('A lente mudou. Ensine novamente as referências em Localizar e nas ferramentas para aplicar a nova geometria.');}
document.addEventListener('input',e=>{const d=e.target.dataset;if(d.lente===undefined&&d.lenten===undefined)return;if(e.target.value==='')return;setLens(e.target.value);const other=document.getElementById(d.lente!==undefined?'lente-cn':'lente-c');if(other)other.value=lenteC();desenharLente();if(S.areaAberta)desenharArea();});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.lente!==undefined||d.lenten!==undefined){if(e.target.value!=='')setLens(e.target.value);lensNotice();render();}else if(d.lenteg!==undefined){S.lenteGrade=e.target.checked;render();}else if(d.lenteo!==undefined){S.lenteOrig=e.target.checked;render();}else if(d.area!==undefined){if(!['x','y','w','h'].includes(d.area))return;const A=areaPx()||QUADRO,v={x:A.x0,y:A.y0,w:A.w,h:A.h};v[d.area]=Math.round(Number(e.target.value)||0);definirArea({x:v.x/W,y:v.y/H,w:v.w/W,h:v.h/H});S.debug.run=null;render();}});
function adjustToolsToArea(){const A=areaPx();if(!A)return;let n=0,sem=[];S.job.tools.filter(t=>foraDaArea(t)).forEach(t=>{const R=px(t.roi),x0=Math.max(R.x0,A.x0),y0=Math.max(R.y0,A.y0),x1=Math.min(R.x1,A.x0+A.w),y1=Math.min(R.y1,A.y0+A.h);if(x1-x0<4||y1-y0<4){sem.push(t.nome);return;}t.roi={x:x0/W,y:y0/H,w:(x1-x0)/W,h:(y1-y0)/H};n++;});toast(n+' ferramenta(s) ajustada(s) à área.'+(sem.length?' Fora por inteiro: '+sem.join(', ')+'. Desenhe de novo.':''));}
function areaPoint(cv,e){const b=cv.getBoundingClientRect();return{x:clamp((e.clientX-b.left)/b.width,0,1),y:clamp((e.clientY-b.top)/b.height,0,1)};}
document.addEventListener('pointerdown',e=>{if(e.target.id!=='cv-area'||e.button!==0)return;e.preventDefault();e.target.setPointerCapture(e.pointerId);S.loop.playing=false;syncPcbVideo();areaGeo={p0:areaPoint(e.target,e),rect:null};});
document.addEventListener('pointermove',e=>{if(!areaGeo)return;const cv=document.getElementById('cv-area');if(!cv)return;const p=areaPoint(cv,e),a=areaGeo.p0;areaGeo.rect={x:Math.min(p.x,a.x),y:Math.min(p.y,a.y),w:Math.abs(p.x-a.x),h:Math.abs(p.y-a.y)};desenharArea();});
document.addEventListener('pointerup',()=>{if(!areaGeo)return;const q=areaGeo.rect;areaGeo=null;if(!q){desenharArea();return;}if(q.w*W<24||q.h*H<24){toast('Área pequena demais. Arraste um retângulo de pelo menos 24 × 24 px.');return;}definirArea(q);S.debug.run=null;render();});
document.addEventListener('pointercancel',()=>{if(areaGeo){areaGeo=null;desenharArea();}});

startLoop();
render();
