/* Campo em 3D: arar, plantar, colher, descarregar na carreta e levar ao silo.
   Modelos CC0 (grab3d.com); chão, lavoura e cenário com as imagens do jogo. */
window.Campo3D=(()=>{
if(!window.THREE||!THREE.GLTFLoader)return{falhou:()=>true,mostrar(){},quadro(){},manual:()=>false,pronto:()=>false};
const T=THREE,PI=Math.PI,EXT=7,CS=.9;
/* o tamanho do campo cresce com o lote: k = 1.35 (pequeno), 1.7 (médio), 2.1 (grande) */
let K=1,W=46.4,L=52,NX=52,NZ=58,PPM=14,SILO=[27,43];
function medir(k){K=k;W=46.4*k;L=52*k;NX=Math.ceil(W/CS);NZ=Math.ceil(L/CS);PPM=k>1.5?10:14;SILO=[W/2+4,L/2+17]}
const COR={colG:0x3f9e35,colM:0xc9261c,colA:0xf07a12};
const CULTURA={milho:{img:'p-milho2',h:2.5,dx:.72,dz:.66,a:257/420},feijao:{img:'p-feijao2',h:1.15,dx:.62,dz:.62,a:317/420},arroz:{img:'p-arroz2',h:1.2,dx:.6,dz:.6,a:412/420},
 mandioca:{img:'p-mandioca2',h:1.6,dx:1,dz:1,a:370/361},melancia:{img:'p-melancia2',h:.6,dx:1.3,dz:1.3,a:420/272},cana:{img:'p-cana2',h:3,dx:.9,dz:.9,a:403/420},
 caju:{img:'p-caju',h:4,dx:7,dz:7,a:420/323,perene:true},coco:{img:'p-coco',h:8,dx:8,dz:8,a:321/420,perene:true}};
const MATO=420/281;
const OP={
 carregar:{faixas:10,de:'s-plantado',para:'s-palhada',imp:'CARRETA',nome:'a carreta'},
 ver:{faixas:1,de:'s-bruto',para:'s-bruto',imp:null,nome:''},
 rocar:{faixas:16,de:'s-grama',para:'s-bruto',imp:null,nome:'a lâmina'},
 enfardar:{faixas:12,de:'s-palhada',para:'s-bruto',imp:'RASTELO',nome:'o ancinho'},
 arar:{faixas:12,de:'s-bruto',para:'s-arado',imp:'ARADO',nome:'o arado'},
 plantar:{faixas:12,de:'s-gradeado',para:'s-plantado',imp:'PLANTADEIRA',nome:'a plantadeira'},
 colher:{faixas:8,de:'s-plantado',para:'s-palhada',imp:null,nome:'a plataforma'}};
/* medidas de cada implemento: escala, ponta dianteira, distância até o eixo */
const IMP={ARADO:{e:1.5,frente:1.8,eixo:1.9},PLANTADEIRA:{e:1.05,frente:.75,eixo:.9},CARRETA:{e:1,frente:2.62,eixo:3.1},RASTELO:{e:1.35,frente:2.5,eixo:3},E_CARRETEL:{e:2.6,frente:1.5,eixo:1.7},E_CALC:{e:1,frente:3.84,eixo:3.7},E_GRADE:{e:1,frente:2.55,eixo:2.9}};
/* cada serviço usa máquinas em 3D, que viram junto com o caminho: o implemento que o trator puxa,
   ou a máquina que anda sozinha (colhedoras e caminhão toreiro). A chave é o número da máquina. */
const MAQ3D={m5:'E_GRADE',m6:'E_CALC',m7:'ARADO',m9:'E_CALC',m10:'E_PULV',m15:'ARADO',m16:'PLANTADEIRA',m20:'CARRETA',m22:'E_CARRETEL',m23:'RASTELO',m24:'RASTELO',m25:'RASTELO',
 m14:'COLHEITADEIRA',m26:'FLORESTAL',m27:'E_TORAS'};
const sozinha=n=>n==='FLORESTAL'||n==='COLHEITADEIRA'||n==='E_TORAS'||n==='E_PULV';
let ren,cv,cena,cam,erro=false,hud,pad,velo,lv,cabine,volante,moldura,mini,barra,ajudaEl;
/* câmera preferida do modo piloto: 0 = 3ª pessoa, 1 = 1ª pessoa */
let camPref=0;try{camPref=+localStorage.getItem('safra-cam')===1?1:0}catch(e){}
const lembrar=c=>{if(c<2){camPref=c;try{localStorage.setItem('safra-cam',c)}catch(e){}}};
let combust=1,vistos=new Set();
const TANQUE_L=300,RUA=8;
/* estrada de mão dupla: a principal passa na frente do talhão e o acesso sobe pela lateral direita */
const zRua=()=>L/2+17,xAcesso=()=>W/2+12,posto=()=>[-W/2-15,L/2+19];
const naRua=(x,z)=>Math.abs(z-zRua())<RUA/2+1||Math.abs(x-xAcesso())<RUA/2+1&&z<zRua();
const tl=new T.TextureLoader(),texs={},imgs={};
const tex=arq=>{if(!texs[arq]){const t=texs[arq]=tl.load('faz/'+arq);t.encoding=T.sRGBEncoding;t.anisotropy=8}return texs[arq]};
const img=n=>{if(!imgs[n]){const i=imgs[n]=new Image();i.src='faz/'+n+'.jpg'}return imgs[n]};

/* ---------- modelos (chegam como script, também para quem abre pelo link público) ---------- */
const ARQ={COLHEITADEIRA:'colheitadeira',TRATOR:'trator',ARADO:'arado',PLANTADEIRA:'plantadeira',CARRETA:'carreta',RASTELO:'rastelo',ROCADEIRA:'rocadeira',CELEIRO:'celeiro',SILO:'silo3d',E_TORAS:'e-toras',E_PULV:'e-pulv',E_CALC:'e-calc',E_GRADE:'e-grade',E_CARRETEL:'e-carretel'},modelos={},pedidos={};
const tinta={value:new T.Color(COR.colG)};
function pedir(n){if(pedidos[n])return;pedidos[n]=true;
 new Promise((ok,nao)=>{const sc=document.createElement('script');sc.src=`faz/${ARQ[n]}-modelo.js`;sc.onload=ok;sc.onerror=nao;document.head.append(sc)}).then(()=>{
  const b=Uint8Array.from(atob(window['MODELO_'+n]),c=>c.charCodeAt(0)).buffer;delete window['MODELO_'+n];
  const cib=window.createImageBitmap;window.createImageBitmap=undefined;
  try{new T.GLTFLoader().parse(b,'',g=>{g.scene.traverse(o=>{if(o.isMesh){o.material.metalness=Math.min(o.material.metalness,.15);o.material.roughness=Math.max(o.material.roughness,.55);
      if(n==='COLHEITADEIRA'&&/body_pbr/.test(o.material.name))o.material.onBeforeCompile=sh=>{sh.uniforms.tinta=tinta;sh.fragmentShader='uniform vec3 tinta;\n'+sh.fragmentShader.replace('#include <map_fragment>',
       `#include <map_fragment>
        { vec3 c=diffuseColor.rgb; float am=smoothstep(.35,.6,c.g/max(c.r,.001))*(1.-smoothstep(.2,.45,c.b/max(c.r,.001)));
          diffuseColor.rgb=mix(c,tinta*(c.r*1.15),am); }`)}}});modelos[n]=g.scene},e=>{erro=true;console.error(e)})}finally{window.createImageBitmap=cib}
 }).catch(e=>{erro=true;console.error('modelo '+n,e)});}

/* ---------- veículos ---------- */
function sombra(sx,sz){const m=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));m.rotation.x=-PI/2;m.scale.set(sx,sz,1);m.position.y=.06;return m}
function rodasDe(m,pref,lista){return lista.map(([n,r,tipo])=>{const o=m.getObjectByName(pref+'_wheel_'+n);if(o)o.rotation.order='YXZ';return{o,r,tipo}}).filter(x=>x.o)}
function girar(v,ds,leme){for(const r of v.rodas){r.o.rotation.x+=ds/r.r;r.o.rotation.y=r.tipo==='frente'?leme:r.tipo==='tras'?-leme:0}}
const FROTA={1:{cor:0xc22a1e,e:.88},2:{cor:0x2e8b2e,e:1},3:{cor:0x1f55c4,e:1.16}};
function pintar(m,cor){const tinta={value:new T.Color(cor).convertSRGBToLinear()};
 m.traverse(o=>{if(!o.isMesh||!/body_pbr/.test(o.material.name))return;const mat=o.material=o.material.clone();mat.onBeforeCompile=sh=>{sh.uniforms.tintaT=tinta;sh.fragmentShader='uniform vec3 tintaT;\n'+sh.fragmentShader.replace('#include <map_fragment>',
  `#include <map_fragment>
   { vec3 c=diffuseColor.rgb; float am=smoothstep(1.02,1.15,c.g/max(c.r,.001))*smoothstep(1.0,1.08,c.g/max(c.b,.001));
     diffuseColor.rgb=mix(c,tintaT*(c.g*1.6),am); }`)};mat.customProgramCacheKey=()=>'trator'})}
function trator(){const F=FROTA[S.classe]||FROTA[2],m=modelos.TRATOR.clone(true),g=new T.Group();pintar(m,F.cor);m.scale.setScalar(F.e);g.add(sombra(1.7*F.e,3.2*F.e),m);cena.add(g);
 return{g,m,vidro:m.getObjectByName('tractor_windows'),rodas:rodasDe(m,'tractor',[['fl',.5,'frente'],['fr',.5,'frente'],['rl',.8],['rr',.8]]),wb:2.45}}
function rocadeira(){const m=modelos.ROCADEIRA.clone(true),g=new T.Group();m.scale.setScalar(1.9);m.position.y=.02;g.add(sombra(1.4,2),m);cena.add(g);
 return{g,m,rodas:rodasDe(m,'riding-mower',[['fl',.36,'frente'],['fr',.36,'frente'],['rl',.55],['rr',.55]]),wb:2.1}}
function colheitadeira(){const m=modelos.COLHEITADEIRA.clone(true),g=new T.Group();m.position.x=1.09;const s=sombra(2.8,5);g.add(s,m);cena.add(g);
 return{g,m,molinete:m.getObjectByName('combine-harvester_reel'),rodas:rodasDe(m,'combine-harvester',[['fl',.82],['fr',.82],['rl',.52,'tras'],['rr',.52,'tras']]),wb:3.2}}
/* caminhão toreiro e pulverizador autopropelido: peças com rodas separadas, todas com o mesmo raio */
const SOZINHAS={E_TORAS:{pref:'toras',r:.55,wb:4,sombra:[1.7,4],olho:[2.7,3.1],rodas:['fl','fr','ml','mr','al','ar','rl','rr']},
 E_PULV:{pref:'pulv',r:.89,wb:3,sombra:[2.1,2.8],olho:[2.45,3.35],rodas:['fl','fr','rl','rr']}};
function autonoma(n){const A=SOZINHAS[n],m=modelos[n].clone(true),g=new T.Group();g.add(sombra(...A.sombra),m);cena.add(g);
 return{g,m,cabineAlta:true,olho:A.olho,rodas:rodasDe(m,A.pref,A.rodas.map(k=>[k,A.r,k[0]==='f'?'frente':undefined])),wb:A.wb}}
/* só as colhedoras de cana e de eucalipto usam a própria foto; o resto é trator em 3D, que vira e gira as rodas.
   l=largura na cena; corte=onde trabalha (metros à frente do centro) */
const FOTOS={m14:{l:9,corte:3.5},m26:{l:7.4,cx:.45}};
const fotoDe=(op,I)=>op==='img'&&FOTOS[I.arq]?I.arq:null;
function maqFoto(arq){const c=FOTOS[arq],f=foto(arq),g=new T.Group(),sp=new T.Sprite(new T.SpriteMaterial({map:f.tex[0],alphaTest:.2}));
 sp.center.set(c.cx||.5,.1);sp.scale.set(c.l,c.l*f.asp,1);const sb=sombra(2.6,c.l*.72);g.add(sb,sp);cena.add(g);return{g,m:g,sprite:sp,sombra:sb,foto:f,info:c,cabineAlta:true,olho:[2.2,3.6],rodas:[],wb:3}}
function reboque(n){const I=IMP[n],m=modelos[n].clone(true),g=new T.Group();m.scale.setScalar(I.e);m.position.z=-I.frente;
 /* o carretel vem centrado fora do chão: apoia e encosta a ponta no engate */
 if(n==='E_CARRETEL'){m.position.set(0,0,0);const b=new T.Box3().setFromObject(m);m.position.set(0,-b.min.y,-b.max.z)}
 g.add(m);cena.add(g);
 const pref={PLANTADEIRA:'seed-drill',CARRETA:'farm-trailer',RASTELO:'hay-rake',E_CALC:'calc'}[n];
 const v={g,m,I,eixo:null,rodas:!pref?[]:rodasDe(m,pref,n==='E_CALC'?[['fl',.53],['fr',.53],['rl',.53],['rr',.53]]:n==='CARRETA'?[['fl',.46],['fr',.46],['rl',.46],['rr',.46]]:[['l',n==='RASTELO'?.39:.44],['r',n==='RASTELO'?.39:.44]])};
 if(n==='CARRETA'){v.tampa=m.getObjectByName('farm-trailer_tailboard');
  const t=tex('s-palhada.jpg').clone();t.needsUpdate=true;v.carga=new T.Mesh(new T.PlaneGeometry(1.8,3.9),new T.MeshBasicMaterial({map:t,color:0xffd25a}));v.carga.rotation.x=-PI/2;v.carga.position.set(0,1.1,-.45);v.carga.visible=false;m.add(v.carga)}
 return v}
/* puxa o implemento pelo engate */
function puxar(r,hx,hz,rumo,alt){if(!r.eixo)r.eixo=[hx-Math.sin(rumo)*r.I.eixo,hz-Math.cos(rumo)*r.I.eixo];
 let dx=hx-r.eixo[0],dz=hz-r.eixo[1],d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;r.eixo=[hx-dx*r.I.eixo,hz-dz*r.I.eixo];
 r.g.position.set(hx,alt||0,hz);r.g.rotation.y=Math.atan2(dx,dz);return[dx,dz]}
const engate=(v)=>[v.g.position.x-Math.sin(v.g.rotation.y)*2.3,v.g.position.z-Math.cos(v.g.rotation.y)*2.3];

/* ---------- caminho do ajudante: faixas em vaivém com manobra na cabeceira ---------- */
function caminho(nf){const lw=W/nf,P=[],ini=[];let s=0;const poe=(x,z)=>{x=-x;const u=P[P.length-1];if(u)s+=Math.hypot(x-u[0],z-u[1]);P.push([x,z,s])};
 for(let i=0;i<nf;i++){const x=-W/2+lw*(i+.5),d=i%2?-1:1,z=L/2+EXT;poe(x,-d*z);ini.push(s);poe(x,d*z);
  if(i<nf-1)for(let k=1;k<16;k++){const a=k/16*PI;poe(x+lw/2-Math.cos(a)*lw/2,d*(z+Math.sin(a)*4.5))}}
 const total=P[P.length-1][2];
 const ponto=s=>{let a=0,b=P.length-1;if(s<=0)return[P[0][0],P[0][1]+s];if(s>=total)return[P[b][0],P[b][1]];while(b-a>1){const m=(a+b)>>1;P[m][2]<=s?a=m:b=m}
  const p=P[a],q=P[b],f=(s-p[2])/(q[2]-p[2]||1);return[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]};
 return{nf,lw,P,ini,total,ponto,fim:ini[nf-1]+L+2*EXT}}

/* ---------- sessão: um serviço num campo ---------- */
let S=null,grupo;
/* máquina mostrada com a própria imagem do jogo (virada para o lado em que anda) */
const fotos={};
function foto(arq){let f=fotos[arq];if(!f){f=fotos[arq]={i:new Image()};f.i.src='faz/'+arq+'.webp'}
 if(!f.tex){const i=f.i;if(!i.complete||!i.naturalWidth)return null;
  f.asp=i.naturalHeight/i.naturalWidth;f.tex=[1,-1].map(lado=>{const q=document.createElement('canvas');q.width=i.naturalWidth;q.height=i.naturalHeight;const g=q.getContext('2d');if(lado<0){g.translate(q.width,0);g.scale(-1,1)}g.drawImage(i,0,0);const t=new T.CanvasTexture(q);t.encoding=T.sRGBEncoding;return t})}
 return f}
/* jato do canhão de irrigação, preso no alto do carretel */
/* cada bico: [rumo na máquina (0 e PI = lados; PI/2 = para trás), x, z, comprimento] */
const BICOS={m22:[[.28,0,-.6,10],[-.28,0,-1.4,8],[PI+.28,0,-1.4,8],[PI-.28,0,-.6,10]],
 m10:[[.16,.8,-.4,6],[-.2,.8,-1.2,4.5],[PI-.16,-.8,-.4,6],[PI+.2,-.8,-1.2,4.5],[PI/2-.38,-.7,-1.6,5],[PI/2+.38,.7,-1.6,5]]};
function jato(v,t,bicos,alto){const f=foto('jato');if(!f)return;
 /* o bico fica no canto de baixo da foto; um plano em pé e outro deitado, para aparecer de qualquer lado */
 if(!v.jatos){const mat=(o)=>new T.MeshBasicMaterial({map:f.tex[0],transparent:true,depthWrite:false,side:T.DoubleSide,opacity:o});
  const pe=new T.PlaneGeometry(1,1).translate(.45,.44,0),deitado=new T.PlaneGeometry(1,.5).translate(.45,0,0).rotateX(-PI/2);
  v.jatos=bicos.map(([rumo,x,z])=>{const g=new T.Group(),a=new T.Mesh(pe,mat(.95)),b=new T.Mesh(deitado,mat(.55));g.add(a,b);g.rotation.y=rumo;g.position.set(x,0,z);v.g.add(g);return g})}
 v.jatos.forEach((g,i)=>{const w=bicos[i][3]*(1+Math.sin(t*9+i*2)*.04);g.position.y=alto;g.scale.set(w,w*f.asp,w);g.visible=true})}
/* a lavoura abaixa em volta da máquina, para ela não sumir no meio da cana */
const perto={value:new T.Vector2(1e5,1e5)};
function nova(o){
 medir(o.tam||1.35);cenario();
 if(grupo){S?.chao.dispose();cena.remove(grupo)}grupo=new T.Group();cena.add(grupo);
 const cfg=o.op==='img'?{faixas:o.img.faixas,de:o.solo,para:o.img.para||o.solo,imp:null,nome:'a máquina'}:o.op==='ver'?{...OP.ver,de:o.solo}:o.op==='carregar'&&CULTURA[o.cultura]?.perene?{...OP.carregar,para:'s-plantado'}:OP[o.op],c=caminho(Math.max(1,Math.round((o.op==='img'&&/COLHEITADEIRA|FLORESTAL/.test(MAQ3D[o.img.arq])?8:cfg.faixas)*K)));
 S={img:o.img,classe:o.classe||'2',lav:o.lavoura,mato:o.mato,quer:o.dirigir,chave:o.chave,op:o.op,cfg,c,cultura:o.cultura,maq:o.maq,feito:new Uint8Array(NX*NZ),nFeito:0,fase:'campo',manual:false,baixo:true,ligado:true,cam:camPref,cruz:false,vCruz:14,gps:false,linha:-1,insumo:null,chega:null,novo:!vistos.has(o.chave),
  yaw:0,incl:0,zm:1,foco:[0,0],pan:(o.pan||[0,0]).slice(),v:0,leme:0,x:c.P[0][0],z:c.P[0][1],rumo:0,sA:null,tanque:0,carga:0,descarregando:false,trilha:null,viagem:null,veic:null,imp:null,apoio:null,reb:null,prog:0,tSilo:0,rota:null,ang:null,sujoChao:true,pronto:false,aviso:''};
 vistos.add(o.chave);
 if(o.op==='plantar'||o.op==='img'&&/^m(6|9|10|16)$/.test(o.img.arq))S.insumo=1;
 /* chão pintado: começa no estado "antes" e o implemento pinta o "depois" */
 const k=document.createElement('canvas');k.width=Math.round(W*PPM);k.height=Math.round(L*PPM);S.k=k.getContext('2d');S.chao=new T.CanvasTexture(k);S.chao.encoding=T.sRGBEncoding;S.chao.anisotropy=8;
 const m=new T.Mesh(new T.PlaneGeometry(W,L),new T.MeshBasicMaterial({map:S.chao}));m.rotation.x=-PI/2;m.visible=false;S.piso=m;grupo.add(m);
}
const padrao=(n)=>{const i=img(n);if(!i.complete||!i.naturalWidth)return null;const q=document.createElement('canvas');q.width=q.height=8*PPM;q.getContext('2d').drawImage(i,0,0,8*PPM,8*PPM);return S.k.createPattern(q,'repeat')};
function montar(){const cfg=S.cfg,colher=S.op==='colher';
 const rocar=S.op==='rocar',fa=fotoDe(S.op,S.img),m3=S.op==='img'?MAQ3D[S.img.arq]||'ARADO':null,nomes=fa?(fa==='m14'?['TRATOR','CARRETA']:[]):S.op==='img'?(sozinha(m3)?[m3]:['TRATOR',m3]):S.op==='ver'?['TRATOR']:colher?['COLHEITADEIRA','TRATOR','CARRETA']:rocar?['ROCADEIRA']:['TRATOR',cfg.imp];nomes.filter(n=>ARQ[n]).forEach(pedir);
 const florestal=m3==='FLORESTAL',de=padrao(cfg.de),para=padrao(cfg.para);S.floresta=null;if(fa&&!foto(fa)||!nomes.every(n=>modelos[n]))return false;if(!de||!para)return false;
 S.para=para;S.k.fillStyle=de;S.k.fillRect(0,0,S.k.canvas.width,S.k.canvas.height);
 cena.children.filter(o=>o.userData.veiculo).forEach(o=>cena.remove(o));
 const marca=v=>{v.g.userData.veiculo=true;return v};
 if(S.op==='img'){S.proprio=fa?'FOTO':sozinha(m3)?m3:null;
  if(S.proprio)S.veic=marca(fa?maqFoto(fa):m3==='COLHEITADEIRA'?colheitadeira():autonoma(m3));else{S.veic=marca(trator());S.imp=marca(reboque(m3))}
  if(fa==='m14'){S.acomp=marca(trator());S.acReb=marca(reboque('CARRETA'));S.acPosto=false;
   /* a carga é de cana picada, não de grão */
   S.acReb.carga.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.map=null;o.material.color.set('#3a4616');o.material.needsUpdate=true}});S.acReb.carga.scale.set(1.1,1.06,1)}
  const v=S.lav;if(florestal){S.floresta=Floresta.criar(grupo,S.c,L,K,tex);S.celulas=null}else if(S.img.broto)broto();else if(v){plantas(v.img+'.webp',v.h,v.a,v.d*Math.sqrt(K),v.d*Math.sqrt(K),true);if(!S.img.corta)S.celulas=null}else S.celulas=null}
 else if(S.op==='ver'){S.veic=marca(trator());S.veic.g.position.set(W/2-4,0,L/2+4.5);S.veic.g.rotation.y=-PI/2;S.cam=2;S.celulas=null;
  const v=S.lav,f=S.mato;if(f)plantas('p-mato.webp',[0,.45,.8,1.3][f],MATO,[0,3.4,2.5,1.9][f]*Math.sqrt(K),[0,3.1,2.3,1.7][f]*Math.sqrt(K),true);
  if(v){const fileira=v.d<=1.3;plantas(v.img+'.webp',v.h,v.a,v.d*Math.sqrt(K)*(fileira?1.5:1),v.d*Math.sqrt(K)*(fileira?.68:1),true)}}
 else if(colher){S.veic=marca(colheitadeira());S.apoio=marca(trator());S.reb=marca(reboque('CARRETA'));S.apoio.g.position.set(W/2+6,0,L/2+10);S.apoio.g.rotation.y=PI;plantio(S.cultura,true)}
 else if(rocar){S.veic=marca(rocadeira());plantas('p-mato.webp',1.1,MATO,1.3*Math.sqrt(K),1.2*Math.sqrt(K),true)}
 else{S.veic=marca(trator());S.imp=marca(reboque(cfg.imp));if(S.op==='plantar')broto();if(S.op==='carregar'){plantio(S.cultura);if(CULTURA[S.cultura].perene)S.celulas=null}}
 S.piso.visible=true;S.pronto=true;return true}
/* lavoura em pé (colheita) ou brotos (plantio) */
function cruzes(w,h){const pos=[],uv=[],idx=[];for(let k=0;k<3;k++){const a=k*PI/3,x=Math.cos(a)*w/2,z=Math.sin(a)*w/2,b=pos.length/3;
  pos.push(-x,0,-z, x,0,z, x,h,z, -x,h,-z);uv.push(0,0,1,0,1,1,0,1);idx.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
function mato(map){const m=new T.MeshBasicMaterial({map,alphaTest:.3,side:T.DoubleSide});
 m.onBeforeCompile=sh=>{sh.uniforms.uPerto=perto;sh.vertexShader='uniform vec2 uPerto;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed.y*=mix(.28,1.,smoothstep(2.6,4.6,distance(instanceMatrix[3].xz,uPerto)));\n#endif')};return m}
function plantas(arq,h,asp,dx,dz,visivel){const pes=[],r=i=>Math.abs(Math.sin(i*91.7)*4375.5)%1;
 for(let x=-W/2+dx/2;x<W/2;x+=dx)for(let z=-L/2+dz/2;z<L/2;z+=dz)pes.push([x,z]);
 const m=new T.InstancedMesh(cruzes(h*asp,h),mato(tex(arq)),pes.length),o=new T.Object3D();
 S.celulas=Array.from({length:NX*NZ},()=>[]);S.mats=[];S.zero=new T.Matrix4().makeScale(0,0,0);
 pes.forEach(([x,z],i)=>{const solto=arq==='p-mato.webp';o.position.set(x+(r(i)-.5)*(solto?dx*.9:.22),0,z+(r(i+7)-.5)*(solto?dz*.9:.22));o.rotation.y=r(i+3)*PI;o.scale.setScalar(.85+r(i+5)*.3);o.updateMatrix();
  S.mats[i]=o.matrix.clone();m.setMatrixAt(i,visivel?o.matrix:S.zero);const c=cel(x,z);if(c>=0)S.celulas[c].push(i)});
 m.frustumCulled=false;grupo.add(m);S.lavoura=m;S.some=visivel}
const plantio=(c)=>{const C=CULTURA[c],f=C.dx<=1.3;plantas(C.img+'.webp',C.h,C.a,C.dx*Math.sqrt(K)*(f?1.35:1),C.dz*Math.sqrt(K)*(f?.74:1),true)};
const broto=()=>plantas('p-broto.webp',.42,1,1.1*Math.sqrt(K),.8*Math.sqrt(K),false);

const cel=(x,z)=>{const i=Math.floor((x+W/2)/CS),j=Math.floor((z+L/2)/CS);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i};
/* o implemento passou por aqui: pinta o chão e corta/planta */
function trabalhar(x,z,dx,dz,larg){
 let mudou=false;for(let t=-larg/2;t<=larg/2;t+=CS*.5)for(let f=-.6;f<=.6;f+=CS*.6){const c=cel(x+dz*t+dx*f,z-dx*t+dz*f);
  if(c<0||S.feito[c])continue;S.feito[c]=1;S.nFeito++;mudou=true;
  const i=c%NX,j=(c/NX)|0;S.k.fillStyle=S.para;S.k.fillRect(i*CS*PPM-1,j*CS*PPM-1,CS*PPM+2,CS*PPM+2);
  if(S.celulas){for(const n of S.celulas[c])S.lavoura.setMatrixAt(n,S.some?S.zero:S.mats[n]);S.lavoura.instanceMatrix.needsUpdate=true}
  if(S.op==='colher')S.tanque=Math.min(1,S.tanque+1/(NX*NZ*.3));
  if(S.manual&&S.insumo!==null)S.insumo=Math.max(0,S.insumo-1/(NX*NZ*.55))}
 if(mudou)S.sujoChao=true}
const cobertura=()=>S.floresta?(S.floresta.fracao()>=1?1:S.floresta.fracao()*.94):S.nFeito/(NX*NZ);
/* refaz o trabalho do ajudante até a distância s do caminho */
function refazer(s){const c=S.c,atras=S.proprio?(S.proprio!=='COLHEITADEIRA'?2:-4.4):S.op==='colher'?-4.4:S.op==='rocar'?-.4:4.6;for(let q=S.sA||0;q<=s;q+=.7){const[x,z]=c.ponto(q),[x2,z2]=c.ponto(q+.3);const d=Math.hypot(x2-x,z2-z)||1;
  if(Math.abs(z)<=L/2+1&&Math.abs(x2-x)<.05)trabalhar(x,z-(z2-z)/d*atras,(x2-x)/d,(z2-z)/d,c.lw*1.04)}S.tanque=0}

/* ---------- controles ---------- */
const tecla={};
const MAPA={ArrowUp:'acel',KeyW:'acel',ArrowDown:'re',KeyS:'re',ArrowLeft:'esq',KeyA:'esq',ArrowRight:'dir',KeyD:'dir'};
addEventListener('keydown',e=>{if(!S?.manual||cv.style.display==='none')return;if(MAPA[e.code]){tecla[MAPA[e.code]]=1;e.preventDefault()}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)comando('imp')}
 else if(!e.repeat&&TECLAS[e.code]){comando(TECLAS[e.code]);e.preventDefault()}});
addEventListener('keyup',e=>{if(MAPA[e.code])tecla[MAPA[e.code]]=0});
addEventListener('blur',()=>{for(const k in tecla)tecla[k]=0});
const TECLAS={KeyV:'imp',KeyB:'ligar',KeyC:'cam',KeyH:'ajud',KeyG:'gps',KeyR:'abast',KeyI:'desc',Digit1:'menos1',Digit2:'mais1',Digit3:'cruz',F1:'ajuda',Enter:'pular'};
let aoAbastecer=null;
function comando(c){if(!S||!cv||cv.style.display==='none')return;
 if(c==='imp'){if(S.manual)S.baixo=!S.baixo}
 else if(c==='ligar'){if(S.manual)S.ligado=!S.ligado}
 else if(c==='cam'||c==='cam2'){S.cam=S.op==='ver'?({2:0,0:1,1:3,3:2})[S.cam]??2:(S.cam+1)%4;lembrar(S.cam)}
 else if(c==='p1'||c==='p3'){S.cam=c==='p1'?1:0;S.yaw=0;S.incl=0;S.ang=null;lembrar(S.cam)}
 else if(c==='dirigir')assumir(true);
 else if(c==='ajud'){if(S.op!=='ver')assumir(!S.manual)}
 else if(c==='pular')S.chega=S.chega&&{...S.chega,s:S.chega.total};
 else if(c==='ajuda')ajudaEl.style.display=ajudaEl.style.display==='none'?'block':'none';
 else if(!S.manual)return;
 else if(c==='cruz'){S.cruz=!S.cruz;if(S.cruz&&S.v>2)S.vCruz=Math.round(S.v*3.6)}
 else if(c==='mais1'||c==='menos1')S.vCruz=lim(S.vCruz+(c==='mais1'?2:-2),2,50);
 else if(c==='gps'){S.gps=!S.gps;S.linha=-1}
 else if(c==='desc'){if(S.op==='colher')S.descarregando=!S.descarregando}
 else if(c==='abast'){const[px,pz]=posto();if(Math.hypot(S.x-px,S.z-pz)>14)S.aviso='Para reabastecer, encoste no posto da fazenda (pátio do celeiro, na estrada).';
  else{const l=Math.round((1-combust)*TANQUE_L);combust=1;if(S.insumo!==null)S.insumo=1;aoAbastecer?.(l);S.aviso=`Abastecido: ${l} L de diesel${S.insumo!==null?' e carga completa':''}.`}S.avisoT=performance.now()}}
const TECLA_BT=/^(imp|ligar|cam|cam2|p1|p3|dirigir|ajud|gps|abast|desc|menos1|mais1|cruz|ajuda|pular)$/;
const BT='font:inherit;color:#fff;background:#0d1630d9;border:1px solid #6b7fc0;border-radius:14px;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;pointer-events:auto;';
function montarPainel(antes){
 lv=document.createElement('div');lv.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;display:none';lv.className='flv';antes.parentNode.append(lv);
 hud=document.createElement('div');hud.style.cssText='position:absolute;left:8px;background:#0d1630e6;border-radius:8px;padding:6px 10px;font-size:13px;color:#fff;max-width:calc(100% - 140px)';
 velo=document.createElement('div');velo.style.cssText='position:absolute;right:8px;background:#0d1630e6;border-radius:12px;padding:6px 12px;text-align:center;color:#fff;font-size:11px';
 pad=document.createElement('div');pad.style.cssText='position:absolute;left:0;right:0;bottom:0;top:0';
 const bt=(txt,css,id)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.style.cssText=BT+'position:absolute;'+css;b.dataset.c=id;pad.append(b);return b};
 const seg='width:68px;height:68px;font-size:26px;';
 bt('◀',seg+'left:10px;bottom:14px','esq');bt('▶',seg+'left:86px;bottom:14px','dir');bt('▲',seg+'right:10px;bottom:90px','acel');bt('▼',seg+'right:10px;bottom:14px','re');
bt('','left:10px;bottom:140px;padding:12px 14px;font-size:14px','imp');bt('📷 Câmera','right:10px;bottom:170px;padding:10px 14px;font-size:14px','cam');
 bt('🧑‍🌾 Chamar ajudante','left:10px;bottom:90px;padding:10px 14px;font-size:14px','ajud');
 bt('🕹️ Eu dirijo','left:50%;transform:translateX(-50%);bottom:14px;padding:12px 22px;font-size:16px;background:#2f7d3a;white-space:nowrap','dirigir');
 bt('📷','left:10px;bottom:14px;padding:12px 14px;font-size:14px','cam2');
[['⟲','gEsq'],['⟳','gDir'],['▲','sobe'],['▼','desce'],['+','mais'],['−','menos']].forEach(([t,id],n)=>bt(t,`width:42px;height:42px;font-size:20px;color:#fff;left:${8+(n%2)*48}px;top:${92+Math.floor(n/2)*48}px`,id));
 bt('1ª pessoa','right:8px;top:62px;width:98px;padding:8px 0;font-size:13px','p1');bt('3ª pessoa','right:8px;top:100px;width:98px;padding:8px 0;font-size:13px','p3');
 bt('❓','right:112px;top:62px;padding:8px 10px;font-size:13px','ajuda');bt('⏭ Pular o trajeto','left:50%;transform:translateX(-50%);top:96px;padding:9px 16px;font-size:13px;white-space:nowrap','pular');
 barra=document.createElement('div');barra.style.cssText='position:absolute;left:108px;right:150px;top:44px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center';pad.append(barra);
 for(const[t,id]of[['','ligar'],['','cruz'],['−','menos1'],['+','mais1'],['🛰️ GPS','gps'],['⛽ Abastecer','abast'],['📤 Descarregar','desc']]){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.c=id;b.style.cssText=BT+'padding:7px 9px;font-size:12px';barra.append(b)}
 pad.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!S)return;e.preventDefault();const c=b.dataset.c;
  if(c==='esq'||c==='dir'||c==='acel'||c==='re'){tecla[c]=1;b.setPointerCapture(e.pointerId);const solta=()=>{tecla[c]=0;b.onpointerup=b.onpointercancel=b.onlostpointercapture=null};b.onpointerup=b.onpointercancel=b.onlostpointercapture=solta}
  else if(TECLA_BT.test(c))comando(c);else if(c==='gEsq')S.yaw-=.4;else if(c==='gDir')S.yaw+=.4;else if(c==='sobe')S.incl=lim(S.incl+.2,-.5,1.1);else if(c==='desce')S.incl=lim(S.incl-.2,-.5,1.1);else if(c==='mais')S.zm=lim(S.zm*1.3,.3,4);else if(c==='menos')S.zm=lim(S.zm/1.3,.3,4)});
 pad.addEventListener('click',e=>e.stopPropagation());
 cabine=new Image();volante=new Image();cabine.src='faz/cabine.webp';volante.src='faz/volante.webp';
 cabine.style.cssText='position:absolute;object-fit:cover;object-position:50% 100%;display:none';volante.style.cssText='position:absolute';moldura=document.createElement('div');moldura.style.cssText='position:absolute;overflow:hidden;display:none';moldura.append(volante);
 mini=document.createElement('canvas');mini.width=mini.height=120;mini.style.cssText='position:absolute;left:auto;bottom:auto;right:8px;top:138px;width:100px;height:100px;border-radius:10px;border:1px solid #6b7fc0;display:none';
 ajudaEl=document.createElement('div');ajudaEl.style.cssText='position:absolute;left:50%;top:90px;transform:translateX(-50%);width:min(300px,90%);background:#0d1630f5;border:1px solid #6b7fc0;border-radius:12px;padding:12px;font-size:13px;color:#fff;display:none;z-index:3';
 ajudaEl.innerHTML='<b>Controles (como no Farming Simulator)</b><br>W A S D ou setas: dirigir<br>V ou espaço: baixar/levantar o implemento<br>B: ligar/desligar o implemento<br>C: trocar de câmera<br>H: chamar ou dispensar o ajudante<br>3: piloto de velocidade · 1 e 2: menos e mais<br>G: GPS, segue a faixa sozinho<br>I: descarregar a colheitadeira<br>R: reabastecer no pátio do celeiro<br>Enter: pular o trajeto · F1: esta ajuda';
 lv.append(cabine,moldura,hud,velo,mini,pad,ajudaEl);
}
function assumir(m){document.activeElement?.blur();S.manual=m;S.cam=camPref;S.ang=null;S.v=0;S.chega=null;S.cruz=false;S.gps=false;S.linha=-1;S.ligado=!m;for(const k in tecla)tecla[k]=0;
 if(m){if(S.fase==='campo'){S.x=S.veic.g.position.x;S.z=S.veic.g.position.z;S.rumo=S.veic.g.rotation.y}else{S.x=S.apoio?S.apoio.g.position.x:S.x;S.z=S.apoio?S.apoio.g.position.z:S.z}S.baixo=S.op!=='colher'?false:true}
 else{S.descarregando=false;S.sA=null;S.retomar=true}}

/* ---------- cena ---------- */
let graos,chaoFn,fundo,kFundo;
/* preso ao chão: a casa e os silos ficam parados, virados para o campo; árvores em cruz */
function fixo(arq,x,z,larg,asp,cruz){const h=larg*asp,mat=new T.MeshBasicMaterial({map:tex(arq),alphaTest:.4,side:T.DoubleSide});
 const m=new T.Mesh(cruz?cruzes(larg,h):new T.PlaneGeometry(larg,h),mat);m.position.set(x,cruz?-h*.06:h*.44,z);if(!cruz)m.rotation.y=Math.atan2(-x,-z);fundo.add(m)}
let predios;
function erguer(){if(!predios)return;for(const it of predios.itens){const[n,,x,z,,,lugares,e,plano]=it;if(!plano.parent||!modelos[n])continue;
  for(const[dx,dz]of lugares){const m=modelos[n].clone(true);m.scale.setScalar(e);m.position.set(x+dx,0,z+dz);m.rotation.y=Math.atan2(-x,-z);const s=sombra(6.5*e/(lugares.length>1?2:1),6.5*e/(lugares.length>1?2:1));s.position.set(x+dx,.02,z+dz);predios.g.add(s,m)}
  predios.g.remove(plano)}}
/* asfalto de mão dupla (imagem vista de cima, a pista no sentido vertical) */
function estradas(){const trecho=(x,z,comp,deitado,y)=>{const t=tl.load('faz/asfalto.jpg',()=>m.visible=true);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,comp/RUA);
  const m=new T.Mesh(new T.PlaneGeometry(RUA,comp),new T.MeshBasicMaterial({map:t}));m.rotation.x=-PI/2;if(deitado)m.rotation.z=PI/2;m.position.set(x,y,z);m.visible=false;fundo.add(m)};
 /* nenhuma pista acaba no campo: as duas seguem até sumir no horizonte */
 trecho(0,zRua(),1600,true,.012);
 const de=-800,ate=zRua()-RUA/2;trecho(xAcesso(),(de+ate)/2,ate-de,false,.016);
 trecho(posto()[0],zRua()+RUA/2+3,6,false,.008)}
/* o ajudante sai do pátio e vai pela estrada até a entrada do talhão, na mão direita */
function trajeto(){const c=S.c,z=zRua()+2,x=xAcesso()+2,P=[[posto()[0],z],[xAcesso()-3,z],[x,z-6],[x,c.P[0][1]+2],[xAcesso()-4,c.P[0][1]-3],[c.P[0][0],c.P[0][1]]];
 let s=0;const Q=P.map((p,i)=>{if(i)s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);return[p[0],p[1],s]});
 return{Q,total:s,s:0,ponto(d){let i=1;while(i<Q.length-1&&Q[i][2]<d)i++;const a=Q[i-1],b=Q[i],f=lim((d-a[2])/(b[2]-a[2]||1),0,1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}}}
/* batida na fazenda: celeiro, silos, árvores e a carreta são sólidos */
let solidos=[];
function encosto(x,z,h,wb){let t=0;const lista=S.fase!=='silo'&&S.apoio?[...solidos,[S.apoio.g.position.x,S.apoio.g.position.z,1.4]]:solidos;
 for(const f of[0,wb]){const px=x+Math.sin(h)*f,pz=z+Math.cos(h)*f;for(const[a,b,r]of lista)t+=Math.max(0,r+1.2-Math.hypot(px-a,pz-b))}return t}
function cenario(){if(fundo&&kFundo===K)return;if(fundo)cena.remove(fundo);kFundo=K;fundo=new T.Group();cena.add(fundo);
 chaoFn(900,900,'s-grama.jpg',112,112,-.08,0,fundo);chaoFn(W+14,L+28,'s-bruto.jpg',W/4,L/5,-.04,0xd8c0a0,fundo);
 estradas();
 solidos=[[-W/2-15,L/2+28,6.5],[W/2+4.5,L/2+27,3],[W/2+11,L/2+29.5,3],[W/2+17.5,L/2+27,3]];
 const n=Math.round(30*K);for(let i=0;i<n;i++){const a=i/n*PI*2,d=i*37%17,coco=i%3,ax=Math.cos(a)*(W/2+34+d),az=Math.sin(a)*(L/2+36+d);if(naRua(ax,az)||Math.abs(az-zRua())<9)continue;solidos.push([ax,az,.7]);fixo(coco?'p-coco.webp':'p-caju.webp',Math.cos(a)*(W/2+34+d),Math.sin(a)*(L/2+36+d),coco?7:9,coco?1.31:.77,true)}
 /* celeiro e silos: imagem plana só até o modelo 3D chegar */
 predios={g:fundo,itens:[['CELEIRO','galpao.webp',-W/2-15,L/2+28,20,.52,[[0,0]],1.25],['SILO','silos.webp',W/2+11,L/2+28,17,.76,[[-6.5,-1],[0,1.5],[6.5,-1]],1.15]]};
 for(const it of predios.itens){const[n,arq,x,z,larg,asp]=it;fixo(arq,x,z,larg,asp);it.push(fundo.children[fundo.children.length-1])}
 cena.fog.near=95*K;cena.fog.far=240*K}
function iniciar(antes){
 try{cv=document.createElement('canvas');cv.style.cssText='pointer-events:none;display:none';antes.after(cv);ren=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){erro=true;cv?.remove();return}
 ren.outputEncoding=T.sRGBEncoding;ren.setPixelRatio(Math.min(devicePixelRatio,1.75));
 cena=new T.Scene();cena.background=new T.Color(0x9fd3f2);cena.fog=new T.Fog(0xbfe0f0,95,240);
 cam=new T.PerspectiveCamera(46,1,.3,900);
 cena.add(new T.HemisphereLight(0xffffff,0x8a7a55,1.05));const sol=new T.DirectionalLight(0xfff0d0,.9);sol.position.set(30,50,20);cena.add(sol);
 const chao=(w,h,arq,rx,ry,y,cor,alvo)=>{const t=tl.load('faz/'+arq);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:cor||0xffffff}));m.rotation.x=-PI/2;m.position.y=y;(alvo||cena).add(m)};
 chaoFn=chao;
 /* grãos caindo: recortes da textura de palha */
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(270),3));
 graos=new T.Points(g,new T.PointsMaterial({map:tex('s-palhada.jpg'),color:0xffcc33,size:.3}));graos.frustumCulled=false;graos.visible=false;cena.add(graos);
 montarPainel(cv);
}
/* o que está se ouvindo no campo: veículo, força, ré e implemento */
function ouvir(){if(!cv||cv.style.display==='none'||!S||!S.pronto||S.op==='ver')return null;
 const colher=S.op==='colher',v=Math.abs(S.v),tipo=S.fase==='silo'&&colher?'trator2':colher?'colheitadeira':S.op==='rocar'?'rocadeira':'trator2';
 return{tipo,manual:S.manual,forca:S.manual?v/12+(tecla.acel||tecla.re?.25:0):S.chega?.8:.5,re:S.manual&&S.v<-.2,impl:S.fase==='campo'&&!S.chega&&S.baixo&&(S.manual?!!S.ligado&&v>.3:true)}}
function mostrar(v){if(cv){cv.style.display=v?'block':'none';lv.style.display=v?'block':'none'}if(!v&&S){S.manual=false;S.retomar=true;S.sA=null;S.ang=null}}
const dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
function jorro(de,para,t,y0=3.3,y1=1.6,arco=.5){const p=graos.geometry.attributes.position;for(let i=0;i<p.count;i++){const f=(i/p.count*3+t*1.4)%1,r=Math.sin(i*12.9)*.16;
  p.setXYZ(i,de[0]+(para[0]-de[0])*f+r,y0+Math.sin(f*PI)*arco+f*(y1-y0),de[1]+(para[1]-de[1])*f+Math.cos(i*7.1)*.16)}p.needsUpdate=true;graos.visible=true}

/* leva o trator da carreta até um ponto, fazendo a curva */
function irAte(v,tx,tz,vel,dt){const g=v.g,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);if(d<.6)return true;
 const w=lim(dif(Math.atan2(dx,dz),g.rotation.y),-1,1)*dt*(d<5?4:2.2);g.rotation.y+=w;const p=Math.min(d,vel*dt*(d<6?.6:1));
 g.position.x+=Math.sin(g.rotation.y)*p;g.position.z+=Math.cos(g.rotation.y)*p;girar(v,p,lim(w*8,-.5,.5));return false}
/* carreta graneleira: acompanha a colheitadeira o tempo todo, pelo que já foi colhido; encosta sob o tubo,
   recebe o grão andando e, quando enche, leva ao silo, descarrega e volta */
function andarAte(v,tx,tz,dt,vel,rumoFim){const g=v.g,d=Math.hypot(tx-g.position.x,tz-g.position.z);
 if(d>.01){const p=Math.min(d,Math.max(vel*dt,d*dt*3)),ux=(tx-g.position.x)/d,uz=(tz-g.position.z)/d;g.position.x+=ux*p;g.position.z+=uz*p;
  g.rotation.y+=dif(d>2.5||rumoFim===undefined?Math.atan2(ux,uz):rumoFim,g.rotation.y)*Math.min(1,dt*4);girar(v,p,0)}
 else if(rumoFim!==undefined)g.rotation.y+=dif(rumoFim,g.rotation.y)*Math.min(1,dt*4);return d}
/* ponto que a colheitadeira deixou "dist" metros atrás */
function rastro(g,dist){const T_=S.trilha;let px=g.position.x,pz=g.position.z,r=dist;
 for(let i=T_.length-1;i>=0;i--){const[x,z]=T_[i],d=Math.hypot(x-px,z-pz);if(d>=r&&d>0)return[px+(x-px)*r/d,pz+(z-pz)*r/d];r-=d;px=x;pz=z}
 return[px-Math.sin(g.rotation.y)*r,pz-Math.cos(g.rotation.y)*r]}
function carreta(o,dt,c){const g=S.veic.g,t=S.apoio.g,fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y),x=g.position.x,z=g.position.z;
 const ult=S.trilha?.[S.trilha.length-1];
 if(!ult||Math.hypot(x-ult[0],z-ult[1])>12){S.trilha=[];S.viagem=null;const a=rastro(g,11);t.position.set(a[0],0,a[1]);t.rotation.y=g.rotation.y;S.reb.eixo=null;S.trilha=[[x,z]]}
 else if(Math.hypot(x-ult[0],z-ult[1])>.5){S.trilha.push([x,z]);if(S.trilha.length>90)S.trilha.shift()}
 if(!S.viagem&&S.carga>=.9&&!S.chega&&(S.manual||o.prog<.75)){const zc=fz>0?-L/2-5:L/2+5;
  S.viagem={i:0,rota:[[t.position.x,zc],[W/2+5,zc],[W/2+5,L/2+6],SILO]};S.descarregando=false}
 const V=S.viagem;
 if(V){if(!dt)return;
  if(!V.volta){const q=V.rota[V.i];if(andarAte(S.apoio,q[0],q[1],dt,17)<1){if(V.i<V.rota.length-1)V.i++;
    else{if(S.reb.tampa)S.reb.tampa.rotation.x=-1.1;S.carga=Math.max(0,S.carga-dt*.6);const a=t.rotation.y,s0=Math.sin(a),c0=Math.cos(a);
     jorro([t.position.x-s0*7.6,t.position.z-c0*7.6],[t.position.x-s0*8.8,t.position.z-c0*8.8],performance.now()/1000,1.3,.1,.25);
     if(S.carga<=0){if(S.reb.tampa)S.reb.tampa.rotation.x=0;V.volta=true;V.i=V.rota.length-2}}}}
  else{const q=V.i>0?V.rota[V.i]:rastro(g,11);if(andarAte(S.apoio,q[0],q[1],dt,17)<1.5){if(V.i>0)V.i--;else S.viagem=null}}
  return}
 /* o tubo fica à esquerda: o ajudante encosta nas faixas de ida, quando esse lado já foi colhido */
 const ida=fz>.9&&Math.abs(z)<L/2-3;
 if(S.chega)S.descarregando=false;
 else if(!S.manual)S.descarregando=ida&&S.carga<1;
 else if(S.tanque>=.98)S.descarregando=true;
 if(S.descarregando){const lx=x+fz*5.2+fx*4.4,lz=z-fx*5.2+fz*4.4,d=andarAte(S.apoio,lx,lz,dt,18,g.rotation.y);
  if(d<1.5&&dt){const q=Math.min(S.tanque,dt*.16);S.tanque-=q;S.carga=Math.min(1,S.carga+q*.45);const bx=x+fz*4.9-fx,bz=z-fx*4.9-fz;
   if(q>0)jorro([bx,bz],[bx+fz*.3,bz-fx*.3],performance.now()/1000,3.1,1.8,0);
   if(S.manual&&S.tanque<=.01)S.descarregando=false}
  return}
 if(!dt)return;
 /* na volta o tubo dá para a cultura em pé: a carreta vai ao lado, um pouco atrás, pela faixa já colhida (lado +x) */
 const volta=!S.manual&&!S.chega&&fz<-.9&&Math.abs(z)<L/2-3&&x+6<W/2+1;
 const a=volta?[x+6.2,z+5]:rastro(g,11),dx=a[0]-t.position.x,dz=a[1]-t.position.z;
 /* se ficou à frente, espera a colheitadeira passar em vez de atravessá-la */
 if(!volta&&dx*Math.sin(t.rotation.y)+dz*Math.cos(t.rotation.y)<-1&&Math.hypot(t.position.x-x,t.position.z-z)<16)return;
 if(Math.hypot(dx,dz)>.6)andarAte(S.apoio,a[0],a[1],dt,volta?18:10,volta?g.rotation.y:undefined)}

/* transbordo da cana: trator e carreta seguem ao lado, pelo lado já colhido, e a carga vai subindo */
function acompanhar(dt,ds){const g=S.veic.g,h=g.rotation.y,t=S.acomp.g,fx=Math.sin(h),fz=Math.cos(h),
 x=S.chega?g.position.x-fx*13:g.position.x+5.5-fx*8,z=S.chega?g.position.z-fz*13:g.position.z-fz*8;
 if(!S.acPosto||Math.hypot(x-t.position.x,z-t.position.z)>25){t.position.set(x,0,z);S.acReb.eixo=null;S.acPosto=true}
 else{const f=Math.min(1,dt*3);t.position.x+=(x-t.position.x)*f;t.position.z+=(z-t.position.z)*f}
 t.rotation.y=h;girar(S.acomp,ds,0);const e=engate(S.acomp);puxar(S.acReb,e[0],e[1],h);girar(S.acReb,ds,0);
 const c=S.chega?0:(S.prog*6)%1;S.acReb.carga.visible=true;S.acReb.carga.position.y=2.12+c*.18}
function puxarCarreta(t,ds){const h=engate(t);puxar(S.reb,h[0],h[1],t.g.rotation.y);girar(S.reb,ds,0);
 S.reb.carga.visible=S.carga>.02;S.reb.carga.position.y=1.05+Math.min(1,S.carga)*.75}

function dirigir(dt){
 const colher=S.op==='colher',levando=S.fase==='silo',v=levando&&colher?S.apoio:S.veic;
 let max=S.fase==='campo'&&S.baixo&&!naRua(S.x,S.z)?(colher?4.2:5):naRua(S.x,S.z)?14:9;if(combust<=0)max=1.5;
 const ac=tecla.acel?1:0,fr=tecla.re?1:0;
 if(fr&&S.v>6&&!S.jaFreou)Som.toca('freio',.7);S.jaFreou=fr&&S.v>0;
 if(fr)S.cruz=false;
 if(ac)S.v+=dt*3.2;else if(fr)S.v-=dt*(S.v>0?7:2.5);else if(S.cruz){const alvoV=Math.min(S.vCruz/3.6,max);S.v+=lim(alvoV-S.v,-dt*4,dt*3.2)}else S.v*=Math.max(0,1-dt*1.6);
 S.v=lim(S.v,-3,S.v>max?Math.max(max,S.v-dt*8):max);if(Math.abs(S.v)<.04&&!ac&&!fr&&!S.cruz)S.v=0;
 const volta=(tecla.esq?1:0)-(tecla.dir?1:0);let alvo=volta*.52/(1+Math.abs(S.v)/9);
 /* GPS: trava na faixa mais próxima; qualquer toque no volante solta */
 S.travado=false;
 if(S.gps&&S.fase==='campo'){const n=S.c.nf,lw=S.c.lw;S.linha=lim(Math.floor((S.x+W/2)/lw),0,n-1);
  const lx=-W/2+lw*(S.linha+.5),dir=Math.cos(S.rumo)>=0?1:-1,base=dir>0?0:PI;
  if(!alvo&&Math.abs(S.z)<L/2+2&&Math.abs(dif(base,S.rumo))<.7&&Math.abs(S.x-lx)<lw*.6){S.travado=true;alvo=lim(dif(base-lim((S.x-lx)*.22,-.5,.5)*dir,S.rumo)*1.8,-.62,.62)}}
 S.leme+=(alvo-S.leme)*Math.min(1,dt*(volta?1.9:4.5));
 let ds=S.v*dt;const h=S.rumo+ds*Math.tan(S.leme)/v.wb,x=lim(S.x+Math.sin(h)*ds,-W/2-75,W/2+75),z=lim(S.z+Math.cos(h)*ds,-L/2-32,L/2+42);
 if(ds&&encosto(x,z,h,v.wb)>encosto(S.x,S.z,S.rumo,v.wb)+.001){if(Math.abs(S.v)>1.2){S.aviso='Bateu! Dê ré e desvie.';S.avisoT=performance.now();Som.toca(Math.abs(S.v)>6?'batida':'batidinha')}S.v=-S.v*.18;S.cruz=false;ds=0}
 else{S.x=x;S.z=z;S.rumo=h}
 combust=Math.max(0,combust-Math.abs(ds)/4500-dt/900);
 v.g.position.set(S.x,0,S.z);v.g.rotation.y=S.rumo;girar(v,ds,S.leme);return ds}

/* linhas do GPS: laranja = faixa escolhida, verde = travado, cinza = faixa pronta */
let linhas=null,linhasDe='';
function guias(){const ligar=S.manual&&S.gps&&S.fase==='campo';
 if(!ligar){if(linhas)linhas.visible=false;return}
 const id=S.chave+K;if(linhasDe!==id){if(linhas)cena.remove(linhas);linhas=new T.Group();linhasDe=id;cena.add(linhas);
  for(let i=0;i<S.c.nf;i++){const x=-W/2+S.c.lw*(i+.5),g=new T.BufferGeometry().setFromPoints([new T.Vector3(x,.25,-L/2),new T.Vector3(x,.25,L/2)]);linhas.add(new T.Line(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.9})))}}
 linhas.visible=true;S.ng=(S.ng||0)+1;
 linhas.children.forEach((l,i)=>{if((S.ng+i)%10===0){const x=-W/2+S.c.lw*(i+.5);let f=0,t=0;for(let z=-L/2+1;z<L/2;z+=2){const c=cel(x,z);if(c>=0){t++;f+=S.feito[c]}}l.userData.feita=f>t*.9}
  l.material.color.setHex(i===S.linha?(S.travado?0x35e04a:0xffa21f):l.userData.feita?0x777777:0xffffff)})}

/* mapa pequeno: o talhão pintado, a estrada e a máquina */
function mapa(x,z,rumo){const g=mini.getContext('2d'),R=Math.max(W,L)/2+28,e=120/(2*R),X=v=>(v+R)*e;
 g.fillStyle='#4d7a35';g.fillRect(0,0,120,120);g.drawImage(S.k.canvas,X(-W/2),X(-L/2),W*e,L*e);
 g.fillStyle='#55585e';g.fillRect(0,X(zRua()-RUA/2),120,RUA*e);g.fillRect(X(xAcesso()-RUA/2),0,RUA*e,X(zRua()));
 const[px,pz]=posto();g.font='11px sans-serif';g.fillText('⛽',X(px)-6,X(pz)+10);
 g.save();g.translate(X(x),X(z));g.rotate(-rumo);g.fillStyle='#fff';g.strokeStyle='#000';g.beginPath();g.moveTo(0,7);g.lineTo(5,-5);g.lineTo(-5,-5);g.closePath();g.fill();g.stroke();g.restore()}

/* o = {chave, op, cultura, maq, prog, parado, camera, giro, zoom, area, W, H, titulo, dt, aoAndar(prog)} */
function quadro(antes,o){
 if(erro)return false;if(!ren){iniciar(antes);if(erro)return false}
 mostrar(true);if(!S||S.chave!==o.chave)nova(o);
 pedir('CELEIRO');pedir('SILO');erguer();
 tinta.value.setHex(COR[S.maq]||COR.colG).convertSRGBToLinear();
 const sz=ren.getSize(new T.Vector2());if(sz.x!==o.W||sz.y!==o.H)ren.setSize(o.W,o.H,false);
 pad.style.top=o.area.y+'px';pad.style.bottom=Math.max(0,o.H-o.area.y-o.area.h)+'px';hud.style.top=(o.area.y+6)+'px';velo.style.top=(o.area.y+6)+'px';
 pad.style.display=S.pronto?'':'none';
 if(!S.pronto&&!montar()){velo.style.display='none';hud.textContent='Carregando as máquinas…';cam.position.set(0,40,70);cam.lookAt(0,0,0);ren.render(cena,cam);return true}
 if(S.quer){S.quer=false;S.veic.g.position.set(S.x,0,S.z);S.veic.g.rotation.y=S.rumo;assumir(true)}
 const c=S.c,colher=S.op==='colher',dt=o.parado?0:Math.min(o.dt,.1),FIMCAMPO=colher?.9:1;
 let ds=0,ativo=S.veic,sH;
 if(S.retomar){S.retomar=false;S.sA=null}
 aoAbastecer=o.aoAbastecer;
 if(S.novo){S.novo=false;if(S.imp&&S.op!=='ver')Som.toca('engate');if(S.op!=='ver'&&!S.manual&&o.prog<.03)S.chega=trajeto()}
 if(S.op==='ver'){}
 else if(S.chega){const t=S.chega,g=S.veic.g;t.s=Math.min(t.total,t.s+dt*15);const[x,z]=t.ponto(t.s),[xf,zf]=t.ponto(t.s+4),[xa,za]=t.ponto(t.s-1.5),rumo=Math.atan2(xf-xa,zf-za);
  ds=dt*15;S.x=x;S.z=z;g.position.set(x,0,z);g.rotation.y=S.rumo=S.rumo&&t.s>3?S.rumo+dif(rumo,S.rumo)*.2:rumo;girar(S.veic,ds,0);S.fase='campo';
  if(t.s>=t.total){S.chega=null;S.sA=null;S.rumo=0;S.imp&&(S.imp.eixo=null)}}
 else if(!S.manual){
  /* ----- ajudante: segue o caminho no ritmo do serviço ----- */
  const p=lim(o.prog,0,1);
  if(S.sA!==null&&p<S.prog-.3){nova(o);return true} /* demonstração recomeçou */
  S.prog=p;sH=Math.min(1,p/FIMCAMPO)*c.fim;
  if(S.sA===null){refazer(Math.max(0,sH-1));S.sA=sH;S.imp&&(S.imp.eixo=null)}
  if(S.floresta)sH=S.floresta.ajustar(sH);
  if(p<=FIMCAMPO){S.fase='campo';S.baixo=true;
   ds=Math.abs(sH-S.sA)<8?sH-S.sA:0;S.sA=sH;
   const[x,z]=c.ponto(sH),[xa,za]=c.ponto(sH-1.6),[xf,zf]=c.ponto(sH+1.6),rumo=Math.atan2(xf-xa,zf-za);
   const curva=dif(Math.atan2(c.ponto(sH+4)[0]-x,c.ponto(sH+4)[1]-z),rumo);S.leme+=(lim(curva*1.3,-.6,.6)-S.leme)*.12;
   S.x=x;S.z=z;S.rumo=rumo;S.veic.g.position.set(x,0,z);S.veic.g.rotation.y=rumo;girar(S.veic,ds,S.leme)}
  else{if(S.fase!=='silo'){S.fase='silo';S.viagem=null;S.rota=[[S.apoio.g.position.x,S.apoio.g.position.z],[W/2+5,L/2+6],SILO];refazer(c.fim)}
   /* carreta leva a safra */
   S.tanque=0;S.carga=Math.max(S.carga,.8);const f=(p-FIMCAMPO)/(1-FIMCAMPO),r=S.rota,n=r.length-1,u=Math.min(.9999,f/.85)*n,i=Math.floor(u),k=u-i,g=S.apoio.g,
    tx=r[i][0]+(r[i+1][0]-r[i][0])*k,tz=r[i][1]+(r[i+1][1]-r[i][1])*k,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
   if(d>.05){g.rotation.y+=dif(Math.atan2(dx,dz),g.rotation.y)*.12;g.position.set(tx,0,tz);ds=d;girar(S.apoio,d,0)}
   if(f>.85){S.carga=Math.max(0,.8*(1-(f-.85)/.15))}ativo=S.apoio}
 }else{
  ativo=S.fase==='silo'&&colher?S.apoio:S.veic;if(dt)ds=dirigir(dt);
 }
 /* só trabalha com o implemento baixado, ligado e com carga */
 const liga=S.baixo&&!S.chega&&(!S.manual||S.ligado&&S.insumo!==0&&!(colher&&S.tanque>=1));
 /* implemento, corte e carreta */
 if(S.floresta&&S.manual&&liga&&dt)S.floresta.manual(S.x,S.z,S.rumo,dt);
 if(S.imp){const h=engate(S.veic),noCampo=S.fase==='campo',alto=S.op==='carregar'||S.baixo&&(S.manual||Math.abs(S.veic.g.position.z)<L/2+4.5)?0:.55;
  const[dx,dz]=puxar(S.imp,h[0],h[1],S.veic.g.rotation.y,S.chega?.55:alto);girar(S.imp,ds,0);
  if(noCampo&&!alto&&liga&&(ds>0||!S.manual)){const m=S.imp.I.frente*S.imp.I.e*.8;trabalhar(h[0]-dx*m,h[1]-dz*m,dx,dz,c.lw*1.04)}}
if(S.img?.pedra&&S.op==='img'&&S.fase==='campo'&&liga&&!o.parado&&Math.abs(ds)>.001&&performance.now()-(S.tPedra||0)>3800){S.tPedra=performance.now();Som.toca('pedras',.6)}
if(S.proprio&&S.fase==='campo'&&liga&&(!S.manual||Math.abs(ds)>.001)){const g=S.veic.g,fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y),f=S.proprio==='COLHEITADEIRA'?4.4:S.veic.info?.corte??-2;
  if(Math.abs(g.position.z)<L/2+3)trabalhar(g.position.x+fx*f,g.position.z+fz*f,fx,fz,S.proprio==='COLHEITADEIRA'?5.9:c.lw*1.1);
  if(dt&&S.veic.molinete)S.veic.molinete.rotation.x+=dt*5}
if(S.op==='rocar'&&S.fase==='campo'&&liga&&(!S.manual||Math.abs(ds)>.001)){const g=S.veic.g,fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y);
  if(Math.abs(g.position.z)<L/2+1)trabalhar(g.position.x+fx*.4,g.position.z+fz*.4,fx,fz,c.lw*1.1)}
 if(colher){const g=S.veic.g,fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y);
  if(S.fase==='campo'&&liga&&(!S.manual||Math.abs(ds)>.001))trabalhar(g.position.x+fx*4.4,g.position.z+fz*4.4,fx,fz,5.9);
  if(dt&&S.veic.molinete&&liga&&S.fase==='campo')S.veic.molinete.rotation.x+=dt*5;
  graos.visible=false;
  if(S.fase==='campo')carreta(o,dt,c);
  puxarCarreta(S.apoio,ds||dt*3);
  if(S.fase==='silo'){const dist=Math.hypot(S.apoio.g.position.x-SILO[0],S.apoio.g.position.z-SILO[1]);if(S.reb.tampa)S.reb.tampa.rotation.x=dist<6?-1.1:0;
   if(dist<6&&S.carga>0){const t=S.apoio.g,s0=Math.sin(t.rotation.y),c0=Math.cos(t.rotation.y);jorro([t.position.x-s0*7.6,t.position.z-c0*7.6],[t.position.x-s0*8.8,t.position.z-c0*8.8],performance.now()/1000,1.3,.1,.25);if(S.manual)S.carga=Math.max(0,S.carga-dt*.35)}}}
 if(S.sujoChao&&(S.nq=(S.nq||0)+1)%2){S.chao.needsUpdate=true;S.sujoChao=false}

 /* ----- progresso de quem dirige ----- */
 if(S.manual){const cob=cobertura();
  if(S.fase==='campo'){S.prog=Math.min(FIMCAMPO,cob/.95*FIMCAMPO);
   if(cob>=.95){if(colher){S.fase='silo';S.descarregando=false;S.tanque=0;S.carga=Math.max(.8,S.carga);S.v=0;S.x=S.apoio.g.position.x;S.z=S.apoio.g.position.z;S.rumo=S.apoio.g.rotation.y;S.ang=null}else S.prog=1}}
  else if(S.carga<=0&&Math.hypot(S.x-SILO[0],S.z-SILO[1])<6)S.prog=1;
  o.aoAndar?.(S.prog)}

 /* ----- câmera: atrás, cabine ou de cima ----- */
 const g=ativo.g,x=g.position.x,z=g.position.z,rumo=g.rotation.y,asp=Math.max(.45,o.area.w/o.area.h);
 const modo=S.cam===0&&!S.manual&&!o.camera&&!S.chega?2:S.cam;
 /* arrastar: gira e inclina; na câmera livre, passeia pelo campo */
 const ax=o.pan[0]-S.pan[0],ay=o.pan[1]-S.pan[1];S.pan=o.pan.slice();
 if(modo!==3){S.yaw+=ax*.008;S.incl=lim(S.incl+ay*.006,-.5,1.1)}
 const mc=MouseCam.ler();S.yaw-=mc.dx*.004;S.incl=lim(S.incl+mc.dy*(modo===1?-.002:.003),-.5,1.1);S.zm=lim(S.zm*mc.z,.3,4);
 const zoom=lim(o.zoom*S.zm,.25,6),longe=(asp<1.2?1.2/asp:1)/zoom;
 if(S.apoio?.vidro)S.apoio.vidro.visible=true;if(S.veic.vidro)S.veic.vidro.visible=true;
 /* órbita em volta de um ponto: distância d, elevação e */
 const orbita=(tx,ty,tz,a,d,e)=>{e=lim(e,.08,1.5);cam.position.set(tx+Math.sin(a)*d*Math.cos(e),ty+d*Math.sin(e),tz+Math.cos(a)*d*Math.cos(e));cam.lookAt(tx,ty,tz);cam.fov=46};
  if(modo===1){S.yaw=lim(S.yaw,-1.9,1.9);const cb=!!ativo.molinete,f=cb?2.45:ativo.olho?ativo.olho[0]:-.12,h=cb?4.25:ativo.olho?ativo.olho[1]:2.5;if(ativo.vidro)ativo.vidro.visible=false;
  const px=x+Math.sin(rumo)*f,pz=z+Math.cos(rumo)*f,a=rumo+S.yaw;cam.position.set(px,h,pz);cam.lookAt(px+Math.sin(a)*10,h-(cb?4:1.9)+S.incl*7,pz+Math.cos(a)*10);cam.fov=lim(62/zoom,25,85)}
 else if(modo===0&&S.veic.sprite&&ativo===S.veic&&!S.manual){/* a colhedora é uma foto de três quartos: a câmera acompanha pela frente e de lado, para ela andar para onde aponta */
  const s=S.chega||Math.cos(rumo)>0?-1:1,alvo=rumo-s*(S.veic.info.costas?PI-.96:.96);S.ang=S.ang===null?alvo:S.ang+dif(alvo,S.ang)*Math.min(1,o.dt*2.5);
  /* com a carreta, o quadro pega a colhedora e o transbordo */
  const a=S.acomp&&!S.chega?S.acomp.g.position:null;
  orbita(a?x+(a.x-x)*.22:x,1.6,a?z+(a.z-z)*.22:z,S.ang+S.yaw,(a?22:16)*longe*(o.W<=700?1.35:1),.34+S.incl)}
 else if(modo===0){const reboca=!!S.imp&&ativo===S.veic,frente=reboca?-1.5:3.5,alvo=rumo+PI+(reboca?.4:0);S.ang=S.ang===null?alvo:S.ang+dif(alvo,S.ang)*Math.min(1,o.dt*(S.manual?3.5:2.2));
  orbita(x+Math.sin(rumo)*frente,1.2,z+Math.cos(rumo)*frente,S.ang+S.yaw,(reboca?18:15)*longe*(o.W<=700?(ativo.molinete?1.6:1.25):1),(o.W<=700?.42:reboca?.4:.32)+S.incl)}
 else if(modo===2)orbita(0,0,0,PI+.5+S.yaw,(S.op==='ver'?70:88)*K*longe,.64+S.incl);
 else{const a=PI+S.yaw,d=38*longe,p=d/o.area.h*1.1;
  /* o chão acompanha o dedo */
  S.foco[0]=lim(S.foco[0]-ax*p*Math.cos(a)-ay*p*Math.sin(a),-W/2-25,W/2+25);S.foco[1]=lim(S.foco[1]+ax*p*Math.sin(a)-ay*p*Math.cos(a),-L/2-25,L/2+25);
  orbita(S.foco[0],1,S.foco[1],a,d,.6+S.incl)}
 /* a câmera não entra no celeiro nem nos silos: passa por cima */
 if(modo===0&&solidos.some(([a,b,r])=>r>2&&Math.hypot(cam.position.x-a,cam.position.z-b)<r+5)&&cam.position.y<17){cam.position.y=17;cam.lookAt(x,1.6,z)}
 /* 1ª pessoa: moldura da cabine e volante que gira com a direção */
 const naCabine=modo===1&&cabine.complete&&cabine.naturalWidth>0,A=o.area;
 cabine.style.display=moldura.style.display=naCabine?'block':'none';
 if(naCabine){Object.assign(cabine.style,{left:A.x+'px',top:A.y+'px',width:A.w+'px',height:A.h+'px'});Object.assign(moldura.style,{left:A.x+'px',top:A.y+'px',width:A.w+'px',height:A.h+'px'});const d=Math.min(A.w*.44,A.h*.55);
  Object.assign(volante.style,{left:(A.w-d)/2+'px',top:A.h-d*.56+'px',width:d+'px',height:d+'px',transform:`rotate(${-S.leme*150}deg)`})}
 if(S.veic.sprite){const v=S.veic,a=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),g=S.veic.g.rotation.y,frente=Math.sin(g)*a.x+Math.cos(g)*a.z,paraDireita=Math.abs(frente)>.2?frente>0:-a.x>0;v.sprite.material.map=v.foto.tex[paraDireita?0:1];v.sprite.center.x=paraDireita?.45:.55;
  /* a sombra vai para baixo das rodas: na foto elas ficam acima da borda de baixo, ou seja, mais longe da câmera */
  const d=cam.getWorldDirection(new T.Vector3()),k=.22*v.sprite.scale.y/Math.max(.3,-d.y)/(Math.hypot(d.x,d.z)||1),ox=d.x*k,oz=d.z*k;v.sombra.position.x=ox*Math.cos(g)-oz*Math.sin(g);v.sombra.position.z=ox*Math.sin(g)+oz*Math.cos(g);v.sprite.visible=S.cam!==1}
 guias();
 cam.aspect=o.W/o.H;cam.setViewOffset(o.W,o.H,o.W/2-(o.area.x+o.area.w/2),o.H/2-(o.area.y+o.area.h/2),o.W,o.H);cam.updateProjectionMatrix();

 /* ----- textos e botões ----- */
 let txt=S.op==='ver'?o.titulo:`${o.titulo} · ${Math.round(S.prog*100)}%`;
 if(S.op==='ver'){}
 else if(S.chega)txt=`${o.titulo} · a caminho do talhão pela estrada: ${Math.round(S.chega.total-S.chega.s)} m`;
 else if(S.fase==='silo'){const d=Math.hypot(x-SILO[0],z-SILO[1]),rel=dif(Math.atan2(SILO[0]-x,SILO[1]-z),rumo);
  txt+=S.manual?(d<6?' · descarregando no silo…':` · leve a carreta ao silo: ${Math.round(d)} m ${Math.abs(rel)<.4?'⬆️':Math.abs(rel)>2.6?'⬇️':rel>0?'⬅️':'➡️'}`):' · levando a safra ao silo'}
 else{if(S.floresta)txt+=` · ${S.floresta.cortadas()} de ${S.floresta.total} árvores`;
  if(colher)txt+=` · tanque ${Math.min(100,Math.round(S.tanque*100))}%${S.descarregando&&S.tanque>.01?' · descarregando na carreta':''}${S.viagem?S.viagem.volta?' · carreta voltando do silo':' · carreta cheia indo ao silo':''}`;
  else if(!S.manual)txt+=Math.abs(S.veic.g.position.z)>L/2+4.5?' · manobrando':` · faixa ${Math.min(c.nf,c.ini.filter(s=>s<=(S.sA||0)).length||1)} de ${c.nf}`;
  if(S.manual){if(!S.baixo)txt+=` · abaixe ${S.cfg.nome} (V)`;else if(!S.ligado)txt+=' · ligue o implemento (B)';
   if(S.insumo===0)txt+=' · carga vazia: reabasteça no pátio (R)';if(colher&&S.tanque>=1&&!S.descarregando)txt+=' · tanque cheio: descarregue (I)'}}
 if(S.manual&&combust<.15)txt+=combust<=0?' · sem diesel: vá devagar até o pátio e aperte R':' · pouco diesel';
 if(S.aviso&&performance.now()-S.avisoT<4000)txt+=' · '+S.aviso;
 if(hud.textContent!==txt)hud.textContent=txt;
 const pilotando=S.op!=='ver';velo.style.display=pilotando?'block':'none';
 if(pilotando){const kmh=Math.round(S.manual?Math.abs(S.v)*3.6:S.chega?54:0),html=`<b style="font-size:22px;display:block;line-height:1">${S.manual||S.chega?kmh:'AUTO'}</b>${S.manual||S.chega?'km/h':'ajudante'}${S.v<0&&S.manual?' · ré':''}${S.manual?(S.cruz?' · piloto '+S.vCruz:' · manual'):''}<br>⛽ ${Math.round(combust*100)}%${S.insumo!==null&&S.manual?` · carga ${Math.round(S.insumo*100)}%`:''}`;if(velo.innerHTML!==html)velo.innerHTML=html}
 /* velocímetro, câmeras e mapa ficam juntos no canto de cima; o botão Esconder limpa a tela */
 const estreito=o.area.w<560,dirR=8,topo=o.area.y,sem=!!lv.closest('#faz')?.classList.contains('fsem'),cima=estreito?96:8,esq=estreito?dirR:dirR+112;
 mini.style.display=pilotando&&!estreito&&!sem?'block':'none';mini.style.right=dirR+'px';mini.style.top=(topo+8)+'px';
 if(sem)velo.style.display='none';hud.style.display=sem?'none':'';if(!estreito&&pilotando&&(S.nm=(S.nm||0)+1)%4===0)mapa(x,z,rumo);
 for(const b of pad.children){const id=b.dataset.c;if(id==='p1'||id==='p3'){b.style.right=esq+'px';b.style.top=(cima+(id==='p3'?38:0))+'px'}else if(id==='ajuda'){b.style.right=(esq+104)+'px';b.style.top=cima+'px'}else if(id==='pular')b.style.top=(estreito?176:96)+'px'}
 velo.style.right=(estreito?dirR:esq+150)+'px';hud.style.maxWidth=Math.max(160,o.area.w-(estreito?140:280))+'px';
 barra.style.display=S.manual?'flex':'none';barra.style.top=(estreito?174:52)+'px';barra.style.left=estreito?'112px':'108px';barra.style.right=estreito?'8px':'370px';
 for(const b of barra.children){const c=b.dataset.c;if(c==='ligar'){b.textContent=S.ligado?'⏻ Ligado':'⏻ Ligar';b.style.background=S.ligado?'#2f7d3a':'#0d1630d9'}
  if(c==='cruz'){b.textContent=`🎯 Piloto ${S.vCruz} km/h`;b.style.background=S.cruz?'#2f7d3a':'#0d1630d9'}
  if(c==='gps')b.style.background=S.gps?(S.travado?'#2f7d3a':'#9a6a12'):'#0d1630d9';
  if(c==='desc'){b.style.display=colher?'':'none';b.style.background=S.descarregando?'#2f7d3a':'#0d1630d9'}}
 for(const b of pad.children){const id=b.dataset.c;if(b===barra)continue;
  if(/^(p1|p3|ajuda|pular)$/.test(id)){b.style.display=id==='pular'?(S.chega?'':'none'):'';if(id==='p1'||id==='p3')b.style.background=S.cam===(id==='p1'?1:0)?'#c8862a':'#0d1630d9';continue}
  const olhar=/^(gEsq|gDir|sobe|desce|mais|menos)$/.test(id),vis=olhar||(S.manual?id!=='dirigir'&&id!=='cam2':id==='dirigir'||id==='cam2');b.style.display=vis?'':'none';if(S.op==='ver'&&(id==='dirigir'||id==='imp'))b.style.display='none';
  if(id==='cam'||id==='cam2')b.textContent='📷 '+['3ª pessoa','1ª pessoa','De cima','Livre'][S.cam];
  if(id==='imp'){if(S.fase!=='campo')b.style.display='none';b.textContent=(S.baixo?'⬆️ Levantar ':'⬇️ Abaixar ')+(colher?'plataforma':({arar:'arado',plantar:'plantadeira',enfardar:'ancinho',rocar:'lâmina',carregar:'colheita',img:'máquina'})[S.op])}
  if(id==='dirigir'&&S.prog>=1)b.style.display='none'}
 {const a=S.img?.arq,v=a==='m22'?S.imp:a==='m10'?S.veic:null;
  if(v){const liga=S.fase==='campo'&&S.baixo&&!S.chega,alto=a==='m22'?Math.max(2.2,(S.lav?.h||0)*.85):1.4;
   if(liga)jato(v,performance.now()/1000,BICOS[a],alto);v.jatos?.forEach(s=>s.visible=liga)}
  if(S.acomp)acompanhar(dt,ds);
  if(S.veic)perto.value.set(S.veic.g.position.x,S.veic.g.position.z)}
 for(const b of pad.children)if(/^(p1|p3|ajuda|cam|cam2|gEsq|gDir|sobe|desce|mais|menos)$/.test(b.dataset.c)){if(sem)b.style.display='none';else if(/^(gEsq|gDir|sobe|desce|mais|menos)$/.test(b.dataset.c))b.style.display=''}
 ren.render(cena,cam);return true;
}
return{quadro,mostrar,falhou:()=>erro,manual:()=>!!S?.manual&&cv?.style.display!=='none',chegando:()=>!!S?.chega&&cv?.style.display!=='none',pronto:()=>!!S?.pronto,estado:()=>S,ouvir};
})();
