/* Sítio do Safra Beberibe: criação, estufa, carnaubal, beneficiamento, feira e missões. Valores fictícios. */
(()=>{
let A;
/* estruturas: posição no terreno (0..1) */
const INST={
 curral:{n:'Curral',p:35000,x:.16,y:.2,w:2.9},
 galinheiro:{n:'Galinheiro',p:8000,x:.5,y:.12,w:2.1},
 chiqueiro:{n:'Chiqueiro',p:14000,x:.84,y:.2,w:2.3},
 aprisco:{n:'Aprisco',p:16000,x:.16,y:.5,w:2.4},
 tanque:{n:'Tanque de tilápia',p:28000,x:.5,y:.4,w:2.5},
 apiario:{n:'Apiário',p:6000,x:.84,y:.48,w:2.1},
 estufa:{n:'Estufa',p:45000,x:.2,y:.82,w:3},
 carnauba:{n:'Carnaubal (100 palmeiras)',p:30000,x:.82,y:.8,w:1,img:'p-carnauba'},
 farinha:{n:'Casa de farinha',p:40000,x:.5,y:.66,w:2.5},
 castanha:{n:'Fábrica de castanha',p:70000,x:.52,y:.9,w:2.6},
 queijaria:{n:'Queijaria',p:32000,x:.2,y:.66,w:2.4},
 feira:{n:'Barraca de feira',p:5000,x:.82,y:.64,w:1.9},
 serraria:{n:'Serraria',p:60000,x:.5,y:.95,w:2.6},
 estabulo:{n:'Estábulo',p:30000},
 bufaleira:{n:'Curral de búfalos',p:38000}};
/* os locais de criação existem em cada fazenda; o beneficiamento é um só */
const CRIACAO=['curral','bufaleira','estabulo','aprisco','galinheiro','chiqueiro','tanque','apiario'];
/* casas com cama de palha produzem esterco (kg por animal por dia) */
const CAMA={curral:12,bufaleira:14,estabulo:9,chiqueiro:2};
/* cap=animais; p=preço; come=kg/dia; prod=[produto,qtd/dia]; engorda=[dias,valor] */
const BICHOS={
 vaca:{n:'Vaca leiteira',casa:'curral',cap:20,p:6500,come:8,prod:['leite',10],tam:.95},
 boi:{n:'Boi nelore',casa:'curral',cap:20,p:3800,come:7,engorda:[180,7600],tam:1},
 galinha:{n:'Galinha caipira',casa:'galinheiro',cap:200,p:35,come:.11,prod:['ovos',.75],tam:.4},
 porco:{n:'Porco',casa:'chiqueiro',cap:40,p:420,come:2.2,engorda:[150,1350],tam:.65},
 cabra:{n:'Cabra',casa:'aprisco',cap:40,p:700,come:1.2,prod:['leite',2],tam:.6},
 carneiro:{n:'Carneiro',casa:'aprisco',cap:40,p:450,come:1,engorda:[150,1100],tam:.6},
 tilapia:{n:'Tilápia',casa:'tanque',cap:3000,p:1,come:.008,engorda:[180,9],tam:.38},
 abelha:{n:'Colmeia',casa:'apiario',cap:40,p:350,come:0,prod:['mel',.09],tam:0},
 ovelha:{n:'Ovelha de lã',casa:'aprisco',cap:40,p:520,come:1.1,prod:['la',.05],tam:.6},
 bufalo:{n:'Búfala leiteira',casa:'bufaleira',cap:20,p:7500,come:9,prod:['bufala',7],tam:1},
 cavalo:{n:'Cavalo',casa:'estabulo',cap:8,p:5500,come:9,tam:1.05}};
const PRODS={la:{n:'Lã',u:'kg',p:18},bufala:{n:'Leite de búfala',u:'L',p:4.8,img:'q-leite'},esterco:{n:'Esterco curtido',u:'kg',p:.3,img:'s-gradeado'},leite:{n:'Leite',u:'L',p:2.6},ovos:{n:'Ovos',u:'un',p:.75},queijo:{n:'Queijo coalho',u:'kg',p:42},
 castanha:{n:'Amêndoa de castanha',u:'kg',p:55},farinha:{n:'Farinha',u:'kg',p:6},mel:{n:'Mel',u:'kg',p:30},cera:{n:'Cera de carnaúba',u:'kg',p:38},madeira:{n:'Tábua de eucalipto',u:'m³',p:480,img:'i-serraria'},
 tomate:{n:'Tomate',u:'kg',p:5,img:'p-tomate'},pimentao:{n:'Pimentão',u:'kg',p:7,img:'p-pimentao'},alface:{n:'Alface',u:'un',p:2.5,img:'p-alface'}};
const HORTA={tomate:{n:'Tomate',dias:90,sem:600,qtd:700},pimentao:{n:'Pimentão',dias:100,sem:550,qtd:420},alface:{n:'Alface',dias:40,sem:250,qtd:900}};
const MISS=[
 ['lote','Compre seu primeiro lote',2000,S=>Object.keys(S.lotes).length>0],
 ['colheita','Faça sua primeira colheita',5000,S=>S.hist.length>0],
 ['otima','Colha com saúde da planta acima de 90%',8000,S=>S.hist.some(h=>h.f['Saúde da planta']>.9)],
 ['ovos','Recolha 100 ovos',3000,(S,s)=>s.tot.ovos>=100],
 ['leite','Tire 500 litros de leite',6000,(S,s)=>s.tot.leite>=500],
 ['queijo','Fabrique 20 kg de queijo coalho',6000,(S,s)=>s.tot.queijo>=20],
 ['farinha','Fabrique 300 kg de farinha',8000,(S,s)=>s.tot.farinha>=300],
 ['castanha','Beneficie 100 kg de castanha',9000,(S,s)=>s.tot.castanha>=100],
 ['cera','Produza cera de carnaúba',7000,(S,s)=>s.tot.cera>0],
 ['horta','Colha um canteiro na estufa',3000,(S,s)=>s.tot.canteiros>0],
 ['feira','Venda R$ 5.000 na feira',5000,(S,s)=>s.tot.feira>=5000],
 ['reb','Tenha 4 tipos de criação ao mesmo tempo',10000,(S,s)=>new Set(todos(s).filter(([,r])=>r.n>0).map(([k])=>k)).size>=4],
 ['rico','Junte R$ 1.000.000',25000,S=>S.din>=1e6]];
const novo=()=>({inst:{},reb:{},prod:{},tot:{},banca:{},canteiros:[null,null,null,null,null,null],carn:0,miss:{}});
const st=()=>{const s=A.S().sitio??=novo();
 if(!s.faz){const inst={};for(const k of CRIACAO)if(s.inst[k]){inst[k]=1;delete s.inst[k]}s.faz={sede:{inst,reb:s.reb||{},nivel:{},palha:{}}};delete s.reb}return s};
const fazenda=(d=A.dist())=>st().faz[d]??={inst:{},reb:{},nivel:{},palha:{}};
const tem=k=>CRIACAO.includes(k)?fazenda().inst[k]:st().inst[k];
const cap=(f,b)=>b.cap*(f.nivel[b.casa]||1);
const todos=s=>Object.values(s.faz).flatMap(f=>Object.entries(f.reb));
const soma=(o,k,v)=>o[k]=(o[k]||0)+v;
const ganha=(k,v)=>{const s=st();soma(s.prod,k,v);soma(s.tot,k,v)};
const fmt=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:v<20?1:0});

/* guarda a colheita da roça para beneficiar */
function guarda(k,q){const s=st();if(k==='mandioca'&&s.inst.farinha){soma(s.prod,'mandioca_t',q);return 'guardada para a casa de farinha'}
 if(k==='caju'&&s.inst.castanha){soma(s.prod,'caju_t',q);return 'guardada para a fábrica de castanha'}return null}
function alimentar(kg){const S=A.S(),t=kg/1000,tem=S.silo.milho||0,usa=Math.min(tem,t);if(usa){S.silo.milho-=usa;if(S.silo.milho<.001)delete S.silo.milho}
 const custo=(t-usa)*S.precos.milho*1.15;if(custo>S.din){Som.toca('erro');return false}S.din-=custo;return true}
function dia(){const S=A.S(),s=st(),{m,d}=A.data();
 for(const[fd,f]of Object.entries(s.faz)){const onde=' ('+A.nomeFaz(fd)+')';
 for(const[c,dias]of Object.entries(f.palha))if(dias>0){f.palha[c]=dias-1;const n=Object.entries(f.reb).filter(([k,r])=>BICHOS[k].casa===c).reduce((t,[,r])=>t+r.n,0);if(n)ganha('esterco',n*CAMA[c])}
 for(const[k,r]of Object.entries(f.reb)){const b=BICHOS[k];if(!r.n)continue;
  const comeu=alimentar(b.come*r.n);r.limpo=(r.limpo??0)+1;r.vac=(r.vac??0)+1;
  r.saude=A.lim((r.saude??100)+(comeu?.6:-6)-(r.limpo>30?1:0)-(r.vac>180?.8:0)+(f.palha[b.casa]>0?.3:0),0,100);
  if(r.saude<15&&Math.random()<.08){r.n--;A.aviso(`Você perdeu um animal (${b.n})${onde}. Cuide da comida, da limpeza e da vacina.`)}
  if(b.prod){const flor=k==='abelha'?(m<6?1.4:.5):1;ganha(b.prod[0],b.prod[1]*r.n*flor*r.saude/100)}
  if(b.engorda){r.idade=(r.idade||0)+r.saude/100;if(r.idade>=b.engorda[0]&&!r.pronto){r.pronto=true;A.aviso(`${b.n}: lote pronto para vender${onde}.`)}}
  if(k!=='abelha'&&k!=='tilapia'&&r.saude>85&&r.n>=2&&r.n<cap(f,b)&&Math.random()<.004){r.n++;A.aviso(`Nasceu um filhote: ${b.n}${onde}.`)}
  if(r.limpo===31)A.aviso(`${INST[b.casa].n}${onde}: precisa de limpeza.`);if(r.vac===181&&k!=='abelha')A.aviso(`${b.n}${onde}: vacina e manejo atrasados.`)}}
 s.canteiros.forEach((c,i)=>{if(!c)return;c.cuidado++;if(c.cuidado>12)c.saude=A.lim(c.saude-2,30,100);if(c.d<HORTA[c.k].dias){c.d++;if(c.d===HORTA[c.k].dias)A.aviso(`Estufa: ${HORTA[c.k].n} do canteiro ${i+1} pronto.`)}});
 if(s.inst.carnauba){if(m>=6)s.carn=Math.min(180,s.carn+1);if(s.carn===60)A.aviso('Carnaubal: já dá para cortar as palhas.')}
 if(s.inst.queijaria&&(s.prod.leite||0)>=10){const q=Math.min(8,Math.floor(s.prod.leite/10));s.prod.leite-=q*10;ganha('queijo',q)}
 if(s.inst.farinha&&s.prod.mandioca_t>.01){const t=Math.min(1,s.prod.mandioca_t);s.prod.mandioca_t-=t;ganha('farinha',t*300)}
 if(s.inst.castanha&&s.prod.caju_t>.01){const t=Math.min(.5,s.prod.caju_t);s.prod.caju_t-=t;ganha('castanha',t*220)}
 if(s.inst.serraria&&s.prod.toras_t>.01){const t=Math.min(8,s.prod.toras_t);s.prod.toras_t-=t;ganha('madeira',t*.5)}
 if(s.inst.feira)for(const[k,q]of Object.entries(s.banca)){if(q<=0)continue;const lim={ovos:120,leite:60,alface:80,madeira:6}[k]||25,v=Math.min(q,lim*(.6+Math.random()*.8)),r=v*PRODS[k].p*1.3;s.banca[k]-=v;S.din+=r;soma(s.tot,'feira',r)}
 for(const[id,n,pr,ok]of MISS)if(!s.miss[id]&&ok(S,s)){s.miss[id]=1;S.din+=pr;A.aviso(`🏅 Missão cumprida: ${n} (+${A.R(pr)})`)}}

/* ---------- cena ---------- */
let foco=null,geo=null;
const ORDEM=['curral','bufaleira','estabulo','aprisco','galinheiro','chiqueiro','tanque','apiario','estufa','carnauba','farinha','castanha','queijaria','feira','serraria'];
const GRAMA={};
const VOZ={bufalo:'vaca',ovelha:'carneiro',vaca:'vaca',boi:'vaca',galinha:'galinha',porco:'porco',cabra:'cabra',carneiro:'carneiro'};let bichoEm=0;
function desenhar(g,W,H,t,area){const s=st(),F=fazenda(),k0=devicePixelRatio,col=area.w/k0<560?3:area.w/area.h>1.35?5:4,lin=Math.ceil(ORDEM.length/col);
 const cw=area.w/col*area.zoom,ch=(area.h-8*k0)/lin*area.zoom,x0=area.w/2-cw*col/2+area.px,y0=area.topo+area.h/2-ch*lin/2+area.py;
 geo={x0,y0,cw,ch,col};
 g.fillStyle='#5f8a35';g.fillRect(0,0,W,H);
 if(typeof Som!=='undefined'&&t>bichoEm){bichoEm=t+2500+Math.random()*4000;const v=Object.keys(F.reb).filter(n=>VOZ[n]&&F.reb[n].n>0);if(v.length)Som.toca(VOZ[v[Math.random()*v.length|0]],.7)}
 const gr=A.pronta('s-grama');if(gr){const lado=Math.round(150*k0);if(GRAMA.l!==lado){const c=document.createElement('canvas');c.width=c.height=lado;c.getContext('2d').drawImage(gr,0,0,lado,lado);GRAMA.l=lado;GRAMA.p=g.createPattern(c,'repeat')}
  g.save();g.translate(area.px,area.py);g.fillStyle=GRAMA.p;g.fillRect(-area.px,-area.py,W,H);g.restore()}
 /* véu liso sobre o capim para as construções aparecerem */
 g.fillStyle='rgba(118,158,72,.72)';g.fillRect(0,0,W,H);
 /* terreiro de cada construção, com a foto de terra */
 const terra=A.pronta('s-gradeado');if(terra&&GRAMA.lt!==k0){const L=Math.round(170*k0),c=document.createElement('canvas');c.width=c.height=L;c.getContext('2d').drawImage(terra,0,0,L,L);GRAMA.lt=k0;GRAMA.t=g.createPattern(c,'repeat')}
 const terreiro=(cx,cy,rx,ry,sel)=>{g.beginPath();g.moveTo(cx,cy-ry);g.lineTo(cx+rx,cy);g.lineTo(cx,cy+ry);g.lineTo(cx-rx,cy);g.closePath();
  g.fillStyle=GRAMA.t||'#a98a5c';g.fill();g.fillStyle='rgba(235,205,150,.45)';g.fill();g.lineJoin='round';g.lineWidth=(sel?5:2)*k0;g.strokeStyle=sel?'#ffd75e':'rgba(70,50,25,.55)';g.stroke()};
 /* desenha com a base em (x,y), cabendo em maxW x maxH */
 const spr=(nome,x,y,maxW,maxH,alpha=1,esp=false)=>{const i=A.pronta(nome);if(!i)return;const e=Math.min(maxW/i.naturalWidth,maxH/i.naturalHeight),w=i.naturalWidth*e,h=i.naturalHeight*e;g.save();g.globalAlpha=alpha;g.translate(x,y);if(esp)g.scale(-1,1);g.drawImage(i,-w/2,-h,w,h);g.restore()};
 ORDEM.forEach((k,idx)=>{const c=INST[k],meu=tem(k),L=x0+(idx%col)*cw,T=y0+Math.floor(idx/col)*ch,cx=L+cw/2,base=T+ch*.78;
  terreiro(cx,T+ch*.62,cw*.47,ch*.27,k===foco);
  if(k==='carnauba'){for(const[dx,dy,e]of[[-.28,-.12,.55],[.27,-.1,.58],[0,-.02,.68],[-.15,.06,.5],[.18,.08,.52]])spr('p-carnauba',cx+cw*dx,base+ch*dy,cw*.44,ch*(e+.08))}
  else spr(c.img||'i-'+k,cx,base,cw*.92,ch*.8);
  if(meu){const bs=Object.entries(BICHOS).filter(([n,b])=>b.casa===k&&b.tam&&F.reb[n]?.n);
   bs.forEach(([n,b],j)=>{const r=F.reb[n],q=Math.min(5,n==='tilapia'?Math.ceil(r.n/400):r.n),u=Math.min(cw,ch*1.3);
    const folha=A.pronta(n==='ovelha'?'a-carneiro':'a-'+n),agua=n==='tilapia',faixa=cw*.86/bs.length,meio=cx+(bs.length>1?(j-.5)*faixa:0);
    for(let i=0;i<q;i++){const sd=idx*7+j*3+i+1,tam=u*b.tam*(agua?.45:.34);
     /* vai e volta: anda, para um pouco e retorna */
     const vel=agua?.00009:.00007*(1+(sd%3)*.18),ciclo=((t*vel+sd*.618)%2+2)%2,ida=ciclo<1,p=ida?ciclo:ciclo-1,
      andando=agua||p<.82,pos=Math.min(1,p/.82),onda=ida?pos:1-pos,
      larg=agua?cw*.3:Math.max(0,faixa-tam*.9),x=(agua?cx:meio)-larg/2+onda*larg,
      y=agua?T+ch*(.34+.035*(sd%3))+Math.sin(t/900+sd)*ch*.012:T+ch*(.79+.045*(sd%3));
     if(folha){const fw=folha.naturalWidth/4,fh=folha.naturalHeight,qd=andando?Math.floor(t/(n==='galinha'?130:agua?150:190)+sd)%4:1,
        w=tam*1.05,h=w*fh/fw;g.save();g.translate(x,y);if(!ida)g.scale(-1,1);g.drawImage(folha,qd*fw,0,fw,fh,-w/2,-h,w,h);g.restore()}
     else if(n!=='bufalo'&&n!=='cavalo')spr('r-'+(n==='ovelha'?'carneiro':n),x,y,tam,tam*.8,1,!ida)}})}
  rotulo(g,[cx,T+ch*.9],meu?'✔ '+c.n.split(' (')[0]:`🔒 ${c.n.split(' (')[0]} · ${A.R(c.p)}`,cw,meu)})}
function rotulo(g,[x,y],t,cw,meu){let f=13*devicePixelRatio;g.font=`600 ${f}px sans-serif`;let w=g.measureText(t).width+f;if(w>cw*.98){f*=cw*.98/w;g.font=`600 ${f}px sans-serif`;w=cw*.98}
 g.fillStyle=meu?'#1f6b33':'#0d1630e6';g.fillRect(x-w/2,y-f*.8,w,f*1.6);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);g.textAlign='left';g.textBaseline='alphabetic'}
function toque(px,py){if(!geo)return;const i=Math.floor((px-geo.x0)/geo.cw),j=Math.floor((py-geo.y0)/geo.ch);if(i<0||i>=geo.col||j<0)return;const k=ORDEM[j*geo.col+i];if(k){foco=k;A.painel();const n=tem(k)&&Object.keys(VOZ).find(n=>BICHOS[n].casa===k&&fazenda().reb[n]?.n);if(n&&typeof Som!=='undefined')Som.toca(k==='galinheiro'?'galo':VOZ[n],.8)}}

/* ---------- painel ---------- */
const bt=(a,t,sub='')=>`<button data-s="${a}">${t}${sub?`<small>${sub}</small>`:''}</button>`;
function painel(){const s=st(),f=fazenda();
 const topo=`<b>🏡 Sítio — ${A.nomeFaz(A.dist())}</b><div class="ops">${A.fazendas().map(x=>bt('faz:'+x.id,(x.id===A.dist()?'● ':'')+x.nome)).join('')}</div><div class="ops">${bt('pasto','🚶 Andar entre os locais de criação')}</div>`;
 const h='<div class="ops">'+ORDEM.map(k=>bt('foco:'+k,(k===foco?'● ':'')+INST[k].n.split(' (')[0]+(tem(k)?' ✔':''))).join('')+'</div>';
 if(!foco)return topo+'<small>Cada fazenda tem os seus locais de criação. Toque em um para construir ou cuidar.</small>'+h;
 return topo+cartao(foco)+h}
function cartao(foco){const s=st(),f=fazenda(),c=INST[foco],cria=CRIACAO.includes(foco);let d=`<b>${c.n}</b>${cria?`<small>${A.nomeFaz(A.dist())}</small>`:''}`;
 if(!tem(foco))return d+`<small>${DESC[foco]}</small><div class="ops">${bt('inst:'+foco,'Construir por '+A.R(c.p))}</div>`;
 if(cria){const nv=f.nivel[foco]||1;d+='<div class="ops">'+(nv<3?bt('amplia:'+foco,'Ampliar para o tamanho '+(nv+1),A.R(Math.round(c.p*.8))):'<small>Tamanho máximo.</small>')+
  (CAMA[foco]?bt('palha:'+foco,'Forrar com palha',f.palha[foco]>0?`dura mais ${f.palha[foco]} dias`:A.R(300)+' · dá esterco'):'')+'</div><small>Bebedouro automático.</small>'}
 const casa=Object.entries(BICHOS).filter(([,b])=>b.casa===foco);
 for(const[k,b]of casa){const r=f.reb[k]||{n:0},lote=b.cap<=40?(k==='abelha'?5:1):b.cap<=200?20:500;
  d+=`<p><b>${b.n}</b>: ${r.n} de ${cap(f,b)}</p>`+(r.n?A.med('Saúde',r.saude??100)+(b.engorda?A.med('Engorda',(r.idade||0),b.engorda[0],Math.round(Math.min(100,(r.idade||0)/b.engorda[0]*100))+'%'):b.prod?`<small>Produz ${PRODS[b.prod[0]].n.toLowerCase()} todo dia${b.come?' · come '+fmt(b.come*r.n)+' kg/dia':''}</small>`:A.med('Treino',r.treino||0)):'');
  d+='<div class="ops">';d+=bt(`compra:${k}:${lote}`,`Comprar ${lote}`,A.R(lote*b.p));if(lote===1&&cap(f,b)-r.n>=10)d+=bt(`compra:${k}:10`,'Comprar 10',A.R(10*b.p));
  if(r.n){if(b.engorda)d+=bt('vende:'+k,r.pronto?'Vender lote':'Vender antes da hora',A.R(valor(k,r)));else d+=bt('vende1:'+k,'Vender '+lote,A.R(Math.min(lote,r.n)*b.p*.7*(1+(r.treino||0)/100)));
   if(k==='cavalo')d+=bt('treina:'+k,'Montar e treinar',r.montou===A.S().dia?'volte amanhã':'vale mais treinado');d+=bt('limpa:'+k,'Limpar / manejar',`há ${r.limpo||0} dias`);if(k!=='abelha')d+=bt('vacina:'+k,'Vacinar / sanidade',A.R(Math.max(40,r.n*b.p*.02)))}d+='</div>'}
 if(foco==='estufa'){d+='<small>Irrigação por gotejamento. Faça o manejo a cada 12 dias.</small>'+s.canteiros.map((cn,i)=>cn?`<p>Canteiro ${i+1}: ${HORTA[cn.k].n}</p>${A.med('Ciclo',cn.d,HORTA[cn.k].dias,Math.round(cn.d/HORTA[cn.k].dias*100)+'%')}<div class="ops">${cn.d>=HORTA[cn.k].dias?bt('colhe:'+i,'Colher'):bt('cuida:'+i,'Manejo',`há ${cn.cuidado} dias`)}</div>`:`<p>Canteiro ${i+1}: vazio</p><div class="ops">${Object.entries(HORTA).map(([k,v])=>bt(`semeia:${i}:${k}`,v.n,A.R(v.sem))).join('')}</div>`).join('')}
 if(foco==='carnauba')d+=`<small>A palha é cortada no período seco (julho a dezembro). Dela sai o pó que vira cera.</small>${A.med('Palha',s.carn,180,Math.round(s.carn/1.8)+'%')}<div class="ops">${s.carn>=60?bt('corta','Cortar palha e fazer cera',A.R(2500)):''}</div>`;
 if(foco==='queijaria')d+=`<small>Transforma 10 L de leite em 1 kg de queijo, até 8 kg por dia. Leite parado: ${fmt(s.prod.leite||0)} L.</small>`;
 if(foco==='farinha')d+=`<small>A mandioca colhida vem para cá e vira farinha (300 kg por tonelada). Na fila: ${fmt(s.prod.mandioca_t||0)} t.</small>`;
 if(foco==='castanha')d+=`<small>O caju colhido vem para cá e vira amêndoa. Na fila: ${fmt(s.prod.caju_t||0)} t.</small>`;
 if(foco==='serraria')d+=`<small>As toras do pátio são serradas em tábuas, até 8 t por dia. Na fila: ${fmt(s.prod.toras_t||0)} t.</small>`;
 if(foco==='feira')d+='<small>O que você põe na banca vende aos poucos, por 30% a mais.</small><div class="ops">'+bt('estoque','Abrir estoque e banca')+'</div>';
 return d}
const DESC={estabulo:'Cavalos para montar, treinar e vender.',bufaleira:'Búfalas leiteiras.',curral:'Vacas leiteiras e bois de corte.',galinheiro:'Galinhas caipiras: ovos todo dia.',chiqueiro:'Engorda de porcos.',aprisco:'Cabras, carneiros e ovelhas de lã.',tanque:'Criação de tilápia em lotes.',apiario:'Colmeias: mel, com mais florada no primeiro semestre.',estufa:'6 canteiros de tomate, pimentão e alface.',carnauba:'Árvore símbolo do Ceará: palha, pó e cera.',farinha:'Beneficia a sua mandioca.',castanha:'Beneficia o seu caju.',queijaria:'Faz queijo coalho do leite.',feira:'Venda direta ao consumidor.',serraria:'Serra as toras de eucalipto em tábuas.'};
const valor=(k,r)=>{const b=BICHOS[k];return r.n*(b.p+(b.engorda[1]-b.p)*Math.min(1,(r.idade||0)/b.engorda[0]))*(r.pronto?1:.85)*(.5+(r.saude??100)/200)};
function estoque(){const s=st(),itens=Object.entries(PRODS).filter(([k])=>(s.prod[k]||0)>=.5||(s.banca[k]||0)>=.5);
 A.abrirMod('<h3>Estoque e feira</h3>'+(itens.length?itens.map(([k,p])=>A.lin(p.img||'q-'+k,p.n,`Estoque ${fmt(s.prod[k]||0)} ${p.u} · na banca ${fmt(s.banca[k]||0)} · ${p.p.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}/${p.u}`,
  `${bt('atacado:'+k,'Atacado')}${s.inst.feira?' '+bt('banca:'+k,'Para a banca'):''}`)).join(''):'<p>Estoque vazio. Crie animais, plante na estufa ou beneficie a colheita.</p>'))}
function missoes(){const s=st();A.abrirMod('<h3>Missões</h3>'+MISS.map(([id,n,p])=>A.lin(null,(s.miss[id]?'✅ ':'⬜ ')+n,'Prêmio '+A.R(p),'')).join(''))}
function acao(a){const[c,k,q]=a.split(':'),S=A.S(),s=st();
 const gasta=v=>{if(S.din<v){Som.toca('erro');A.toast('Dinheiro insuficiente.');return false}S.din-=v;return true};
 if(c==='foco')foco=k;
 else if(c==='faz'){A.irFaz(k)}
 else if(c==='pasto'){A.pasto()}
 else if(c==='amplia'){const f=fazenda();if((f.nivel[k]||1)<3&&gasta(Math.round(INST[k].p*.8))){f.nivel[k]=(f.nivel[k]||1)+1;A.aviso(INST[k].n+': ampliado.')}}
 else if(c==='palha'){const f=fazenda();if(f.palha[k]>0)A.toast('A cama ainda está boa.');else if(gasta(300)){f.palha[k]=30;A.toast('Palha colocada.')}}
 else if(c==='treina'){const r=fazenda().reb[k];if(r.montou===S.dia)A.toast('O cavalo já treinou hoje.');else{r.montou=S.dia;r.treino=Math.min(100,(r.treino||0)+10);A.toast('Treino feito: '+r.treino+'%')}}
 else if(c==='inst'){if(gasta(INST[k].p)){(CRIACAO.includes(k)?fazenda():s).inst[k]=1;A.aviso(INST[k].n+': pronto!')}}
 else if(c==='compra'){const f=fazenda(),b=BICHOS[k],r=f.reb[k]??={n:0},n=Math.min(+q,cap(f,b)-r.n);if(!n)A.toast('Lotado.');else if(gasta(n*b.p)){if(!r.n)Object.assign(r,{saude:100,limpo:0,vac:0,idade:0,pronto:false});
  /* quem chega entra novo e saudável: o lote passa a valer a média */
  else{const t=r.n+n;r.saude=((r.saude??100)*r.n+100*n)/t;r.idade=(r.idade||0)*r.n/t;if(b.engorda)r.pronto=r.idade>=b.engorda[0]}r.n+=n}}
 else if(c==='vende'){const r=fazenda().reb[k];S.din+=valor(k,r);A.aviso(`Venda de ${BICHOS[k].n}: ${A.R(valor(k,r))}`);fazenda().reb[k]={n:0}}
 else if(c==='vende1'){const r=fazenda().reb[k],b=BICHOS[k],n=Math.min(r.n,b.cap<=40?(k==='abelha'?5:1):20);S.din+=n*b.p*.7*(1+(r.treino||0)/100);r.n-=n}
 else if(c==='limpa'){fazenda().reb[k].limpo=0;A.toast('Limpeza feita.')}
 else if(c==='vacina'){const r=fazenda().reb[k];if(gasta(Math.max(40,r.n*BICHOS[k].p*.02))){r.vac=0;r.saude=Math.min(100,r.saude+10);A.toast('Sanidade em dia.')}}
 else if(c==='semeia'){if(gasta(HORTA[q].sem))s.canteiros[+k]={k:q,d:0,cuidado:0,saude:100}}
 else if(c==='cuida'){s.canteiros[+k].cuidado=0}
 else if(c==='colhe'){const cn=s.canteiros[+k];if(cn){ganha(cn.k,HORTA[cn.k].qtd*cn.saude/100);soma(s.tot,'canteiros',1);s.canteiros[+k]=null;A.aviso('Estufa colhida, está no estoque.')}}
 else if(c==='corta'){if(s.carn>=60&&gasta(2500)){ganha('cera',s.carn*2.2);s.carn=0;A.aviso('Cera de carnaúba no estoque.')}}
 else if(c==='estoque')return estoque();
 else if(c==='atacado'){const v=(s.prod[k]||0)+(s.banca[k]||0);const r=v*PRODS[k].p;S.din+=r;s.prod[k]=0;s.banca[k]=0;A.aviso(`Atacado: ${PRODS[k].n} por ${A.R(r)}`);return estoque()}
 else if(c==='banca'){soma(s.banca,k,s.prod[k]||0);s.prod[k]=0;return estoque()}
}
window.Sitio={fazenda,cartao,CRIACAO,serrar:t=>soma(st().prod,'toras_t',t),ligar:api=>A=api,dia,guarda,desenhar,toque,painel,acao,estoque,missoes,INST,BICHOS,estado:st};
})();
