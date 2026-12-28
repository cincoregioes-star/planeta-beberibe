/* Modo estrada: os distritos de Beberibe ligados por estradas de mão dupla, com trânsito, trem e pontos turísticos. */
const Estrada=(()=>{
const T=window.THREE;if(!T||!T.GLTFLoader)return{abrir(){return false},ativa:()=>false,peca:async()=>null};
const PI=Math.PI,lim=(v,a,b)=>Math.min(b,Math.max(a,v)),dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),dist2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const K=3.2,M=(x,y)=>[(x-500)*K,(y-430)*K]; /* coordenadas do mapa do planeta → mundo (norte = z negativo) */
const RUA=10;

/* ---------- traçado ---------- */
const DP={};for(const d of DISTRITOS)DP[d.id]=d.mapa;
const ESTRADAS=[
 [DP.sede,[408,226],DP.sucatinga,[540,360],DP.paripueira,DP.parajuru],
 [DP.sede,[352,292],DP.itapeim,[336,500],DP.serra,[396,668],DP.forquilha],
 [DP.itapeim,[470,388],[545,408],DP.paripueira],
 [DP.sucatinga,[428,352],DP.itapeim],
 /* fecha o anel: antes a pista morria na Forquilha e no Parajuru */
 [DP.forquilha,[590,640],[668,545],DP.parajuru]];
const TRILHO=[[190,250],[300,338],[420,452],[520,520],[640,545],[800,600]];
const COSTA=[[230,20],[300,112],[420,168],[520,238],[600,320],[680,378],[760,425],[860,470]];
const RIOS=[[[190,330],[258,230],[322,162],[352,112]],[[240,560],[380,455],[505,500],[640,505],[735,448],[775,412]]];
const curva=pts=>new T.CatmullRomCurve3(pts.map(p=>{const[x,z]=M(...p);return new T.Vector3(x,0,z)}),false,'centripetal');
const amostrar=(c,passo)=>c.getSpacedPoints(Math.max(2,Math.round(c.getLength()/passo))).map(v=>[v.x,v.z]);

/* grafo das estradas, para o piloto automático e o trânsito */
const nos=[],ruas=[];
function no(p){for(let i=0;i<nos.length;i++)if(dist2(nos[i].p,p)<7)return i;nos.push({p,v:[]});return nos.length-1}
for(const e of ESTRADAS){const pts=amostrar(curva(e),9);ruas.push(pts);let a=-1;for(const p of pts){const b=no(p);if(a>=0&&a!==b&&!nos[a].v.includes(b)){nos[a].v.push(b);nos[b].v.push(a)}a=b}}
const perto=p=>{let m=0,d=1e9;nos.forEach((n,i)=>{const x=dist2(n.p,p);if(x<d){d=x;m=i}});return m};
function caminho(a,b){const D=nos.map(()=>1e9),de=nos.map(()=>-1),f=new Set(nos.keys());D[a]=0;
 while(f.size){let u=-1;for(const i of f)if(u<0||D[i]<D[u])u=i;f.delete(u);if(u===b)break;for(const v of nos[u].v){const d=D[u]+dist2(nos[u].p,nos[v].p);if(d<D[v]){D[v]=d;de[v]=u}}}
 const c=[];for(let i=b;i>=0;i=de[i])c.unshift(nos[i].p);return c}
/* faixa da mão direita */
function faixa(c,lado=2.4){return c.map((p,i)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(c.length-1,i+1)],r=Math.atan2(b[0]-a[0],b[1]-a[1]);return[p[0]-Math.cos(r)*lado,p[1]+Math.sin(r)*lado]})}

const trilhoC=curva(TRILHO),trilhoL=trilhoC.getLength(),trilhoP=amostrar(trilhoC,6);
const costaP=amostrar(curva(COSTA),14);
const noMar=(x,z)=>{for(let i=1;i<costaP.length;i++){const a=costaP[i-1],b=costaP[i];if(x>=a[0]&&x<=b[0])return z<a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]||1)-6}return false};
const longeDe=(p,listas,m)=>listas.every(l=>l.every(q=>Math.abs(q[0]-p[0])>m||Math.abs(q[1]-p[1])>m));
const cruzamentos=[];
{let sm=0;for(let j=1;j<trilhoP.length;j++){const c=trilhoP[j-1],d=trilhoP[j],tl_=dist2(c,d);
  for(const r of ruas)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],den=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(!den)continue;
    const u=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/den,v=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/den;
    if(u<0||u>1||v<0||v>1)continue;const p=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
    if(!cruzamentos.some(x=>dist2(x.p,p)<30))cruzamentos.push({p,s:sm+tl_*v,rumo:Math.atan2(b[0]-a[0],b[1]-a[1])})}
  sm+=tl_}}
/* estação perto de Itapeim, longe dos cruzamentos */
const estacaoS=(()=>{const alvo=M(...DP.itapeim);let melhor=1e9,res=trilhoL/2;for(let s=60;s<trilhoL-60;s+=8){const v=trilhoC.getPointAt(s/trilhoL);
  if(cruzamentos.some(c=>Math.abs(c.s-s)<55))continue;const d=dist2([v.x,v.z],alvo);if(d<melhor){melhor=d;res=s}}return res})();

/* ---------- destinos ---------- */
const fazendas={},pontos=[],vendas=[];let patio=null;
const VENDAS={sede:'Mercado de Beberibe',parajuru:'Porto de Parajuru',itapeim:'Cooperativa do Itapeim'};
for(const d of DISTRITOS){const c=M(...d.mapa);
 const redor=[];for(const r of ruas)for(let i=1;i<r.length-1;i++){const dd=dist2(r[i],c);if(dd<190)redor.push({p:r[i],a:r[i-1],b:r[i+1],d:dd})}
 redor.sort((a,b)=>a.d-b.d);
 const usados=[];const vaga=(afast,min)=>{for(const s of redor){const r=Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1]);for(const l of[1,-1]){
    const q=[s.p[0]+Math.cos(r)*afast*l,s.p[1]-Math.sin(r)*afast*l];
    if(noMar(...q)||!longeDe(q,[trilhoP],14)||!longeDe(q,ruas,RUA*.8+3)||usados.some(u=>dist2(u,q)<min))continue;
    usados.push(q);return{q,rumo:Math.atan2(s.p[0]-q[0],s.p[1]-q[1]),no:perto(s.p)}}}return null};
 const f=vaga(26,30);if(f)fazendas[d.id]={...f,d};
 if(d.id==='sede')patio=vaga(30,44)||f;
 for(const l of d.lugares){const v=vaga(15,34);if(v)pontos.push({...v,d,id:d.id+'-'+l[0],nome:l[1],texto:l[4]})}
 if(VENDAS[d.id]){const v=vaga(24,38)||vaga(30,60)||fazendas[d.id];vendas.push({q:v.q,rumo:v.rumo,no:v.no,d,pv:d.id,nome:VENDAS[d.id]})}
 fazendas[d.id].casas=[];for(let i=0;i<13;i++){const v=i<5?vaga(21+(i%2)*6,25):vaga(19+(i%3)*9,15);if(v)fazendas[d.id].casas.push({...v,i})}}

/* ---------- cena ---------- */
let el,cv,ren,cena,cam,pronta=false,aberta=false,antes=0,op=null;
const modelos={},pedidos={},tl=new T.TextureLoader();
function tex(u,rx,ry){const t=tl.load(u);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t}
function modelo(nome,arq,glob){if(!pedidos[nome])pedidos[nome]=new Promise(ok=>{const sc=document.createElement('script');sc.src=`faz/${arq}-modelo.js`;
  sc.onload=()=>{const bruto=window[glob];delete window[glob];const b=Uint8Array.from(atob(bruto),c=>c.charCodeAt(0)).buffer;
   const cib=window.createImageBitmap;window.createImageBitmap=undefined;
   try{new T.GLTFLoader().parse(b,'',g=>{g.scene.traverse(o=>{if(o.isMesh){o.material.metalness=Math.min(o.material.metalness,.15);o.material.roughness=Math.max(o.material.roughness,.55)}});modelos[nome]=g.scene;ok(g.scene)},e=>{console.error(e);ok(null)})}finally{window.createImageBitmap=cib}};
  sc.onerror=()=>ok(null);document.head.append(sc)});return pedidos[nome]}
const E=n=>modelo(n,'e-'+n,'MODELO_E_'+n.toUpperCase().replace('-','_'));
const DO_CAMPO={trator:['trator','MODELO_TRATOR'],colheitadeira:['colheitadeira','MODELO_COLHEITADEIRA'],rocadeira:['rocadeira','MODELO_ROCADEIRA'],celeiro:['celeiro','MODELO_CELEIRO']};
const C=n=>modelo(n,...DO_CAMPO[n]);

function fita(pts,larg,y,mat,rep){const pos=[],uv=[],idx=[];let s=0;
 pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],r=Math.atan2(b[0]-a[0],b[1]-a[1]),dx=Math.cos(r)*larg/2,dz=-Math.sin(r)*larg/2;
  if(i)s+=dist2(p,pts[i-1]);pos.push(p[0]+dx,y,p[1]+dz,p[0]-dx,y,p[1]-dz);uv.push(1,s/(rep||larg),0,s/(rep||larg));
  if(i){const k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 mat.side=T.DoubleSide;const m=new T.Mesh(g,mat);cena.add(m);return m}
const espelhar=t=>{t.wrapS=t.wrapT=T.MirroredRepeatWrapping;return t};
const plano=(map,cor)=>new T.MeshBasicMaterial({map,color:cor||0xffffff});
function fixar(nome,x,z,rumo,escala,dy=0){E(nome).then(m=>{if(!m)return;const c=m.clone(true);c.scale.setScalar(escala);solidoDe(c,x,z,rumo);c.position.set(x,dy,z);c.rotation.y=rumo;cena.add(c)})}
const mapasSprite={};
function arvore(arq,x,z,h,asp){const m=mapasSprite[arq]||(mapasSprite[arq]=new T.SpriteMaterial({map:tex('faz/'+arq),alphaTest:.4}));const s=new T.Sprite(m);s.center.set(.5,0);s.scale.set(h*asp,h,1);s.position.set(x,0,z);cena.add(s);solidos.push(caixa(x,z,0,.6,.6))}
function rotulo(txt,x,y,z,larg,cor){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle=cor||'#0d1630e6';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
 let f=48;do{g.font=`bold ${f}px system-ui,sans-serif`;f-=2}while(g.measureText(txt).width>490&&f>18);g.fillText(txt,256,50);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:t}));s.scale.set(larg,larg*96/512,1);s.position.set(x,y,z);cena.add(s)}

/* concessionária com o pátio onde se retira o veículo */
/* prédio da concessionária: a fachada gerada no Flow na frente e o galpão atrás */
function fachada(x,z,h){const L=38,A=L*600/1341,g=new T.Group();g.position.set(x,0,z);g.rotation.y=h;
 const paredes=new T.Mesh(new T.BoxGeometry(L*.86,A*.74,10),new T.MeshLambertMaterial({color:0x8e9194}));paredes.position.set(0,A*.37,-5.1);g.add(paredes);
 const tx=new T.TextureLoader().load('faz/loja-fachada.webp');tx.encoding=T.sRGBEncoding;
 const f=new T.Mesh(new T.PlaneGeometry(L,A),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.4}));f.position.set(0,A/2,0);g.add(f);
 solidoDe(paredes,x,z,h);cena.add(g)}
/* cada ponto de venda tem a sua fachada gerada no Flow: [arquivo, largura na tela, largura e altura da imagem] */
const PREDIO={sede:['venda-sede',24,1329,673],parajuru:['venda-parajuru',34,1326,570],itapeim:['venda-itapeim',38,1302,447]};
function montarVendas(){for(const v of vendas){const[x,z]=v.q,h=v.rumo,[arq,L,w,a]=PREDIO[v.pv],A=L*a/w,bx=x-Math.sin(h)*13,bz=z-Math.cos(h)*13;
 const chao=new T.Mesh(new T.CircleGeometry(12,24),new T.MeshLambertMaterial({color:0x3d3b37}));chao.rotation.x=-PI/2;chao.position.set(x,.07,z);cena.add(chao);
 const g=new T.Group();g.position.set(bx,0,bz);g.rotation.y=h;
 const corpo=new T.Mesh(new T.BoxGeometry(L*(v.pv==='sede'?.82:.5),A*(v.pv==='itapeim'?.4:.6),8),new T.MeshLambertMaterial({color:{sede:0xc9bda4,parajuru:0x4d7398,itapeim:0xd8d8d4}[v.pv]}));
 corpo.position.set(v.pv==='sede'?0:-L*.17,corpo.geometry.parameters.height/2,-4.1);g.add(corpo);
 const tx=new T.TextureLoader().load('faz/'+arq+'.webp');tx.encoding=T.sRGBEncoding;
 const f=new T.Mesh(new T.PlaneGeometry(L,A),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.4,side:T.DoubleSide}));f.position.set(0,A/2,0);g.add(f);
 const muro=new T.Mesh(new T.BoxGeometry(L*.9,4,9));muro.position.set(0,2,-4.1);solidoDe(muro,bx,bz,h);cena.add(g);
 rotulo('Venda da safra · '+v.nome,bx,A+2.5,bz,13,'#2f6b2f')}}
function montarPatio(){const[x,z]=patio.q,h=patio.rumo,em=(lado,frente)=>[x+Math.cos(h)*lado+Math.sin(h)*frente,z-Math.sin(h)*lado+Math.cos(h)*frente];
 const chao=new T.Mesh(new T.PlaneGeometry(36,30),new T.MeshLambertMaterial({color:0x34363a}));chao.rotation.set(-PI/2,0,h);chao.position.set(x,.06,z);cena.add(chao);
 const[lx,lz]=em(0,-24);fachada(lx,lz,h);
 
 /* máquinas em exposição nas laterais */
 [['trator1',-13,-5],['trator2',-13,5],['picape_t',-13,13],['picape_4',13,13],['picape_l',13,5],['trator3',13,-5],['colheitadeira',23,4]].forEach(([tipo,l,f])=>{const v=veiculo(tipo),[px,pz]=em(l,f);v.g.position.set(px,0,pz);v.g.rotation.y=h;solidos.push(caixa(px,pz,h,tipo==='colheitadeira'?5:2.6,tipo==='colheitadeira'?3:1.4))})}

function montar(){
 ren=new T.WebGLRenderer({canvas:cv,antialias:true});ren.outputEncoding=T.sRGBEncoding;ren.setPixelRatio(Math.min(devicePixelRatio,1.5));
 cena=new T.Scene();cena.background=new T.Color(0x9fd3f2);cena.fog=new T.Fog(0xbfe0f0,220,620);
 cam=new T.PerspectiveCamera(55,1,.4,1500);
 cena.add(new T.HemisphereLight(0xffffff,0x8a7a55,1.05));const sol=new T.DirectionalLight(0xfff0d0,.9);sol.position.set(30,50,20);cena.add(sol);
 const chao=new T.Mesh(new T.PlaneGeometry(2600,3000),plano(tex('faz/s-grama.jpg',320,370)));chao.rotation.x=-PI/2;chao.position.y=-.1;cena.add(chao);
 /* mar, praia e rios */
 {const p=[],u=[],id=[];costaP.forEach(([x,z],i)=>{p.push(x,.02,z,x,.02,-2200);u.push(x/60,z/60,x/60,-2200/60);if(i){const k=i*2;id.push(k-2,k-1,k,k-1,k+1,k)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);
  const m=plano(espelhar(tex('img/oceano.jpg')));m.side=T.DoubleSide;cena.add(new T.Mesh(g,m));
  fita(costaP,26,.035,plano(tex('faz/s-bruto.jpg'),0xffe9b0))}
 RIOS.forEach(r=>fita(amostrar(curva(r),12),22,.03,plano(espelhar(tex('img/rio.jpg'))),30));
 /* estradas */
 const asf=tex('faz/asfalto.jpg');ruas.forEach((r,i)=>fita(r,RUA,.09+i*.004,plano(asf)));
 /* ferrovia: lastro, dormentes e trilhos */
 fita(trilhoP,5.6,.14,plano(tex('faz/s-bruto.jpg'),0x8d8d8d),6);
 {const n=Math.round(trilhoL/1.5),d=new T.InstancedMesh(new T.BoxGeometry(4,.14,.55),new T.MeshLambertMaterial({color:0x4a3626}),n),o=new T.Object3D();
  for(let i=0;i<n;i++){const v=trilhoC.getPointAt(i/n),t=trilhoC.getTangentAt(i/n);o.position.set(v.x,.2,v.z);o.rotation.y=Math.atan2(t.x,t.z);o.updateMatrix();d.setMatrixAt(i,o.matrix)}cena.add(d);
  const aco=new T.MeshLambertMaterial({color:0xaab0b8});for(const l of[1.15,-1.15]){const pts=trilhoP.map((p,i)=>{const a=trilhoP[Math.max(0,i-1)],b=trilhoP[Math.min(trilhoP.length-1,i+1)],r=Math.atan2(b[0]-a[0],b[1]-a[1]);return[p[0]+Math.cos(r)*l,p[1]-Math.sin(r)*l]});fita(pts,.18,.34,aco)}}
 E('trilho').then(m=>{if(!m)return;let malha=null;m.traverse(o=>{if(o.isMesh&&!malha)malha=o});pool=new T.InstancedMesh(malha.geometry,malha.material,70);pool.frustumCulled=false;pool.n=-99;cena.add(pool)});
 /* vilas, fazendas e placas */
 const casas=['casa-a','casa-b','casa-a','casa-b','mercado','taverna'];
 for(const d of DISTRITOS){const f=fazendas[d.id];
  C('celeiro').then(m=>{if(!m)return;const c=m.clone(true);c.scale.setScalar(.95);solidoDe(c,f.q[0],f.q[1],f.rumo);c.position.set(f.q[0],0,f.q[1]);c.rotation.y=f.rumo;cena.add(c)});
  rotulo('Fazenda de '+d.nome,f.q[0],15,f.q[1],24,d.cor);
  const grandes=[['igreja',.42],['sobrado',.85],['casario',.75],['mercearia',.7],['posto',.9]];
  f.casas.forEach(v=>{if(vendas.some(p=>Math.hypot(v.q[0]-p.q[0]+Math.sin(p.rumo)*13,v.q[1]-p.q[1]+Math.cos(p.rumo)*13)<30))return;if(v.i<5){const[n,e]=grandes[v.i];fixar(n,v.q[0],v.q[1],v.rumo,e)}else{const n=casas[v.i%casas.length];fixar(n,v.q[0],v.q[1],v.rumo,v.i%casas.length>3?6:9)}})}
 montarPatio();montarVendas();
 /* cabanas na praia e cata-ventos no litoral */
 costaP.forEach(([x,z],i)=>{const livre=longeDe([x,z+30],ruas,14)&&longeDe([x,z+30],[trilhoP],14)&&longeDe([x,z+30],[pontos.map(p=>p.q)],14);
  if(livre&&i%5===2)fixar('praia',x,z+22,PI,1.3);
  if(x>300&&i%4===0&&longeDe([x,z+55],ruas,20)&&longeDe([x,z+55],[trilhoP],20))E('eolica').then(m=>{if(!m)return;const c=m.clone(true);c.scale.setScalar(2);c.position.set(x,0,z+55);c.rotation.y=PI*.75;c.traverse(o=>{if(/rotor/.test(o.name)&&!o.isMesh||/rotor$/.test(o.name))rotores.push(o)});cena.add(c);solidos.push(caixa(x,z+55,0,2,2))})});
 /* plataforma da estação */
 {const u=estacaoS/trilhoL,v=trilhoC.getPointAt(u),t=trilhoC.getTangentAt(u),h=Math.atan2(t.x,t.z);
  for(const k of[-1,0,1])E('estacao').then(m=>{if(!m)return;const c=m.clone(true);const px=v.x+t.x*12*k+t.z*5,pz=v.z+t.z*12*k-t.x*5;solidoDe(c,px,pz,h);c.position.set(px,0,pz);c.rotation.y=h;cena.add(c)});
  rotulo('Estação Itapeim',v.x+t.z*7,10,v.z-t.x*7,18)}
 /* cancelas nos cruzamentos */
 for(const c of cruzamentos){c.cancelas=[];for(const l of[1,-1]){const hx=Math.sin(c.rumo)*l,hz=Math.cos(c.rumo)*l;
   E('cancela').then(m=>{if(!m)return;const g=m.clone(true);
    const piv=[c.p[0]-hx*7-hz*5.8,c.p[1]-hz*7+hx*5.8],braco=[hz,-hx];g.rotation.y=Math.atan2(-braco[1],braco[0]);
    g.position.set(piv[0]+braco[0]*2.97,0,piv[1]+braco[1]*2.97);g.traverse(o=>{if(/_boom$/.test(o.name))c.cancelas.push(o)});cena.add(g);
    solidos.push(caixa(piv[0],piv[1],0,.5,.5));(c.bracos||(c.bracos=[])).push(caixa(piv[0]+braco[0]*3.2,piv[1]+braco[1]*3.2,Math.atan2(braco[0],braco[1]),3.2,.25))})}}
 for(const p of pontos){const[x,z]=p.q;const foto=new T.Mesh(new T.PlaneGeometry(12,6.75),new T.MeshBasicMaterial({map:tex((op.fotos||{})[p.id]||'img/'+p.id+'.jpg'),side:T.DoubleSide}));
  foto.position.set(x,6,z);foto.rotation.y=p.rumo;cena.add(foto);
  for(const l of[-5,5]){const h=new T.Mesh(new T.CylinderGeometry(.22,.22,2.8,8),new T.MeshLambertMaterial({color:0x6b4a2c}));h.position.set(x+Math.cos(p.rumo)*l,1.4,z-Math.sin(p.rumo)*l);cena.add(h)}
  solidos.push(caixa(x,z,p.rumo,.5,6.2));
  rotulo(p.nome,x,11,z,13)}
 /* coqueiros e cajueiros pela paisagem */
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const ocupado=[...pontos.map(p=>p.q),...Object.values(fazendas).flatMap(f=>[f.q,...f.casas.map(c=>c.q)])];
 ruas.forEach(rua=>rua.forEach((p,i)=>{if(i%3)return;for(const l of[1,-1]){const a=rua[Math.max(0,i-1)],b=rua[Math.min(rua.length-1,i+1)],h=Math.atan2(b[0]-a[0],b[1]-a[1]),af=13+r()*55,q=[p[0]+Math.cos(h)*af*l,p[1]-Math.sin(h)*af*l];
   if(noMar(...q)||!longeDe(q,ruas,RUA)||!longeDe(q,[trilhoP],8)||!longeDe(q,[ocupado],11))continue;const c=r()<.6;arvore(c?'p-coco.webp':'p-caju.webp',q[0],q[1],c?9+r()*4:5+r()*2,c?.77:1.31)}}));
 montarMoveis();pronta=true}

/* ---------- batida: tudo é sólido, como no jogo original (sem amassar) ---------- */
const caixa=(x,z,h,hl,hw)=>({x,z,h,hl,hw});
/* quanto uma caixa entrou na outra (0 = não encostou) */
function entrou(a,b){const dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>a.hl+a.hw+b.hl+b.hw||Math.abs(dz)>a.hl+a.hw+b.hl+b.hw)return 0;let m=1e9;
 for(const h of[a.h,a.h+PI/2,b.h,b.h+PI/2]){const ex=Math.sin(h),ez=Math.cos(h),raio=c=>c.hl*Math.abs(Math.sin(c.h)*ex+Math.cos(c.h)*ez)+c.hw*Math.abs(Math.cos(c.h)*ex-Math.sin(c.h)*ez),
   o=raio(a)+raio(b)-Math.abs(dx*ex+dz*ez);if(o<=0)return 0;m=Math.min(m,o)}return m}
const caixaDe=(v,x,z,h)=>{const d=v.dim;return caixa(x+Math.cos(h)*d.cx+Math.sin(h)*d.cz,z-Math.sin(h)*d.cx+Math.cos(h)*d.cz,h,d.hl,d.hw)};
/* só impede o movimento que aumenta o encosto: dá sempre para sair de ré */
const bate=(antes,depois,caixas)=>caixas.find(c=>{const d=entrou(depois,c);return d>.001&&d>entrou(antes,c)+.001});
const vagoes=()=>trem.ativo?trem.carros.filter(c=>c.g.visible).map(c=>caixa(c.g.position.x,c.g.position.z,c.g.rotation.y,c.c/2,1.8)):[];
function solidoDe(obj,x,z,h){const b=new T.Box3().setFromObject(obj),tam=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
 solidos.push(caixa(x+Math.cos(h)*c.x+Math.sin(h)*c.z,z-Math.sin(h)*c.x+Math.cos(h)*c.z,h,tam.z/2*.92,tam.x/2*.92))}

/* ---------- veículos ---------- */
const FROTA={1:0xc22a1e,2:0x2e8b2e,3:0x1f55c4};
function pintar(m,cor){const t={value:new T.Color(cor).convertSRGBToLinear()};
 m.traverse(o=>{if(!o.isMesh||!/body_pbr/.test(o.material.name))return;const mat=o.material=o.material.clone();mat.onBeforeCompile=sh=>{sh.uniforms.tintaT=t;sh.fragmentShader='uniform vec3 tintaT;\n'+sh.fragmentShader.replace('#include <map_fragment>',
  `#include <map_fragment>
   { vec3 c=diffuseColor.rgb; float am=smoothstep(1.02,1.15,c.g/max(c.r,.001))*smoothstep(1.0,1.08,c.g/max(c.b,.001));
     diffuseColor.rgb=mix(c,tintaT*(c.g*1.6),am); }`)};mat.customProgramCacheKey=()=>'trator-e'})}
const TIPOS={
 picape:{n:'Picape da fazenda',max:28,fora:12,wb:3.2,olho:[2.2,.6],cam:13,cabine:false,dar:()=>E('picape')},
 trator1:{n:'Trator familiar',max:11,fora:8,wb:2.45,olho:[2.5,-.12],cam:15,cabine:true,cor:1,esc:.88,dar:()=>C('trator')},
 trator2:{n:'Trator médio cabinado',max:13,fora:9,wb:2.45,olho:[2.6,-.12],cam:15,cabine:true,cor:2,esc:1,dar:()=>C('trator')},
 trator3:{n:'Trator grande',max:14,fora:10,wb:2.6,olho:[2.95,-.12],cam:17,cabine:true,cor:3,esc:1.16,dar:()=>C('trator')},
 colheitadeira:{n:'Colheitadeira',max:9,fora:6,wb:3.2,olho:[4.25,2.45],cam:20,cabine:true,dx:1.09,dar:()=>C('colheitadeira')},
 rocadeira:{n:'Roçadeira',max:7,fora:5,wb:2.1,olho:[2.3,0],cam:11,cabine:false,esc:1.9,dar:()=>C('rocadeira')}};
for(const[k,n,wb]of[['sedan','Sedã',2.8],['compacto','Carro compacto',2.3],['van','Van',3],['kombi','Kombi',2.6],['buggy','Buggy',2.2],['caminhao','Caminhão de entregas',3.9]])TIPOS[k]={n,max:28,fora:12,wb,olho:[2,.4],cam:13,cabine:false,dar:()=>E(k)};
for(const[k,h,f]of[['sedan',1.8,.4],['compacto',1.75,.3],['van',2.2,1.5],['kombi',2.25,1.4],['buggy',1.75,0],['caminhao',3.2,1.9]])TIPOS[k].olho=[h,f];
/* caminhonetes à venda: mesmo modelo, cores e desempenho diferentes */
for(const[k,n,tinta,max,fora]of[['picape_t','Caminhonete Sertão 4x2',0xc0392b,28,13],['picape_4','Caminhonete Jangada 4x4',0x2563c9,30,21],['picape_l','Caminhonete Falésia Top',0x23262d,36,18]])TIPOS[k]={...TIPOS.picape,n,tinta,max,fora};
function colorir(m,cor){m.traverse(o=>{if(o.isMesh&&!/wheel|window|glass/.test(o.name)){o.material=o.material.clone();o.material.color=new T.Color(cor)}})}
/* cópia solta do modelo, para o salão da concessionária */
async function peca(tipo){const t=TIPOS[tipo],base=t&&await t.dar();if(!base)return null;const m=base.clone(true);if(t.cor)pintar(m,FROTA[t.cor]);m.scale.setScalar(t.esc||1);if(t.tinta!==undefined)colorir(m,t.tinta);return m}
function veiculo(tipo,cor){const t=TIPOS[tipo],g=new T.Group(),sombra=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));
 sombra.rotation.x=-PI/2;sombra.scale.set(1.6,3,1);sombra.position.y=.12;g.add(sombra);cena.add(g);
 const v={g,t,tipo,rodas:[],vidro:null,dim:{hl:2.6,hw:1.1,cx:0,cz:0}};
 t.dar().then(base=>{if(!base)return;const m=base.clone(true);if(t.cor)pintar(m,FROTA[t.cor]);m.scale.setScalar(t.esc||1);m.position.x=t.dx||0;m.position.y=.08;
  const tinta=cor!==undefined?cor:t.tinta;if(tinta!==undefined)colorir(m,tinta);
  {const b=new T.Box3().setFromObject(m),tam=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());v.dim={hl:tam.z/2*.95,hw:tam.x/2*.92,cx:c.x,cz:c.z}}
  m.traverse(o=>{if(/wheel_/.test(o.name)){o.rotation.order='YXZ';v.rodas.push(o)}if(/windows|cab_glass/.test(o.name))v.vidro=o});g.add(m)});
 return v}
const girar=(v,ds)=>v.rodas.forEach(o=>o.rotation.x+=ds/.6);

/* ---------- jogador, trânsito, trem ---------- */
const rotores=[],solidos=[];let pool=null,preso=0;
let convite=true,jaFreou=false,modoEu=false,passados=new Set(),trovaoEm=0,bichoEm=0,tremAntes=false,paradoAntes=false;
let eu=null,pos=[0,0],rumo=0,vel=0,leme=0,camera=0,olhar=null,auto=true,rota=null,iRota=0,destino=null,farol,transito=[],trem=null,espera=6,navio,aviso='',avisoT=0,perto1=null;
const tecla={};
try{camera=+localStorage.getItem('safra-cam')===1?1:0}catch(e){}

function montarMoveis(){
 let s=99;const r=()=>(s=(s*48271)%2147483647)/2147483647;
 const frota=['sedan','compacto','van','kombi','buggy','caminhao','picape','sedan','compacto','picape','caminhao','kombi','trator1','trator2','trator3','colheitadeira','trator2','van'];
 const cores=[0xffffff,0xc9ced6,0x6fa8ff,0xffd34d,0x8be08b,0xff8a8a,0x777777];
 transito=frota.map((t,i)=>{const v=veiculo(t,t==='picape'?cores[i%cores.length]:undefined),a=Math.floor(r()*nos.length);
  const o={v,no:a,rota:null,i:0,x:nos[a].p[0],z:nos[a].p[1],h:0,vel:/trator|colhe/.test(t)?5+r()*2:12+r()*7,parado:0,rand:r};novaRota(o);return o});
 /* trem: locomotiva e vagões */
 const carros=[['loco',17],['vagao',14],['container',18],['vagao',14],['caboose',10]];let atras=0;
 trem={ativo:false,s:0,carros:carros.map(([n,c])=>{const g=new T.Group();g.visible=false;cena.add(g);E(n).then(m=>{if(!m)return;const k=m.clone(true);k.position.y=.38;g.add(k)});const o={g,c,atras:atras+c/2};atras+=c+.8;return o}),total:atras};
 navio=new T.Group();cena.add(navio);E('navio').then(m=>{if(m){const k=m.clone(true);k.scale.setScalar(1.4);navio.add(k)}});
 farol=new T.Mesh(new T.CylinderGeometry(3,3,60,16,1,true),new T.MeshBasicMaterial({color:0xffc23a,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide}));farol.visible=false;cena.add(farol)}
function novaRota(o){let b=o.no;for(let t=0;t<8&&(b===o.no||dist2(nos[b].p,nos[o.no].p)<150);t++)b=Math.floor(o.rand()*nos.length);
 o.rota=faixa(caminho(o.no,b));o.i=0;o.no=b}
/* anda por uma lista de pontos; devolve false quando acaba */
function seguir(o,passo){while(passo>0){const p=o.rota[o.i];if(!p)return false;const dx=p[0]-o.x,dz=p[1]-o.z,d=Math.hypot(dx,dz);
  if(d<=passo){o.x=p[0];o.z=p[1];o.i++;passo-=d}else{o.x+=dx/d*passo;o.z+=dz/d*passo;o.h+=dif(Math.atan2(dx,dz),o.h)*Math.min(1,passo/3);passo=0}}return true}
const tremPerto=(x,z,hx,hz)=>trem.ativo&&cruzamentos.some(c=>{const dx=c.p[0]-x,dz=c.p[1]-z,d=Math.hypot(dx,dz);return d<20&&d>9&&dx*hx+dz*hz>0&&trem.s>c.s-110&&trem.s-trem.total<c.s+8});
const bloqueado=(x,z,h,quem)=>{const hx=Math.sin(h),hz=Math.cos(h);if(tremPerto(x,z,hx,hz))return 'trem';
 const outros=transito.filter(o=>o!==quem).map(o=>[o.x,o.z]);if(quem)outros.push(pos);
 return outros.some(([a,b])=>{const dx=a-x,dz=b-z,f=dx*hx+dz*hz,l=Math.abs(dx*hz-dz*hx);return f>1&&f<11&&l<2.6})?'carro':null};

function irPara(d){destino=d;const c=caminho(perto(pos),d.no);rota=faixa(c);iRota=0;auto=!modoEu;if(modoEu)dizer('Siga a seta e a linha amarela do mapa');
 if(rota.length>1&&dist2(pos,rota[1])<dist2(rota[0],rota[1]))iRota=1;
 farol.position.set(d.q[0],30,d.q[1]);farol.visible=true;olhar=null;painelFechar()}
function chegar(){const d=destino;rota=null;destino=null;farol.visible=false;vel=0;
 if(d.lote){mostrarCartao(`<b>Você chegou: ${d.lote.n}</b><p>${d.lote.ha} ha em ${d.d.nome}.</p><button data-e="trabalhar:${d.lote.id}">🌾 Trabalhar neste talhão</button>`,true)}
 else dizer('Você chegou: '+d.nome)}
/* ponto de venda: mostra o que dá para descarregar */
let naVenda=null,vendaDispensada=null;
function cartaoVenda(p){const v=op.venda(p.pv,eu.tipo),R=x=>'R$ '+Math.round(x).toLocaleString('pt-BR');
 mostrarCartao(`<b>🌽 ${v.nome}</b>`+(v.motivo?`<p>${v.motivo}</p>`:v.itens.length?`<p>Seu veículo leva ${v.cap} t por viagem.</p>`+v.itens.map(i=>`<button data-e="vender:${p.pv}:${i.k}">Vender ${i.leva} t de ${i.n} · ${R(i.leva*i.preco)}</button> `).join(''):'<p>O silo está vazio. Colha e volte para vender.</p>'),true)}
function nosPontos(){const p=vendas.find(v=>Math.hypot(pos[0]-v.q[0],pos[1]-v.q[1])<22)||null;
 if(!p){if(naVenda){naVenda=null;cartao.style.display='none';cartaoPreso=false}vendaDispensada=null;return}
 if(!naVenda&&p!==vendaDispensada&&Math.abs(vel)<4){naVenda=p;cartaoVenda(p)}}
/* perto da loja aparece o convite para entrar */
function naLoja(){const perto=Math.hypot(pos[0]-patio.q[0],pos[1]-patio.q[1])<26&&Math.abs(vel)<4;
 if(perto&&!convite&&!cartaoPreso){convite=true;mostrarCartao('<b>🏬 Concessionária Beberibe</b><p>Tratores, colheitadeiras e caminhonetes.</p><button data-e="loja">🛒 Entrar na loja</button>',true)}
 else if(!perto&&convite){convite=false;cartao.style.display='none';cartaoPreso=false}}
const dizer=t=>{aviso=t;avisoT=performance.now()};

function andar(dt){
 const t=eu.t,naRua=nos.some(n=>Math.abs(n.p[0]-pos[0])<9&&Math.abs(n.p[1]-pos[1])<9);let ds=0;
 if(auto&&rota){
  let trava=bloqueado(pos[0],pos[1],rumo,null);vel+=lim((trava?0:t.max)-vel,-dt*30,dt*6);ds=vel*dt;
  const o={rota,i:iRota,x:pos[0],z:pos[1],h:rumo};const vai=seguir(o,ds);
  if(bate(caixaDe(eu,pos[0],pos[1],rumo),caixaDe(eu,o.x,o.z,o.h),[...transito.filter(c=>Math.cos(c.h-o.h)>-.6).map(c=>caixaDe(c.v,c.x,c.z,c.h)),...vagoes()])){trava=trava||'carro';vel=0;ds=0}
  else{leme=lim(dif(o.h,rumo)*6,-.6,.6);pos=[o.x,o.z];rumo=o.h;iRota=o.i;if(!vai)chegar()}
  /* trânsito parado um esperando o outro: o carro da frente segue para outro lugar */
  if(trava==='trem'||vel>4)preso=0;else preso+=dt;if(preso>6){preso=0;tirarDaFrente()}
  if(trava==='trem')dizer('Aguardando o trem passar')}
 else if(!auto){
  const max=naRua?t.max:t.fora;
  const freando=tecla.re&&vel>9;if(freando&&!jaFreou)Som.toca('freio',.8);jaFreou=freando;
  if(tecla.acel)vel+=dt*7;else if(tecla.re)vel-=dt*(vel>0?16:4);else vel*=Math.max(0,1-dt*.9);
  vel=lim(vel,-5,vel>max?Math.max(max,vel-dt*14):max);if(Math.abs(vel)<.05&&!tecla.acel&&!tecla.re)vel=0;
  /* volante macio: gira devagar e gira menos quanto mais rápido */
  const volta=(tecla.esq?1:0)-(tecla.dir?1:0),giroMax=.46/(1+Math.abs(vel)/11);
  leme+=(volta*giroMax-leme)*Math.min(1,dt*(volta?1.7:4.5));
  ds=vel*dt;const h=rumo+ds*Math.tan(leme)/t.wb;
  const x=lim(pos[0]+Math.sin(h)*ds,-1150,1150),z=lim(pos[1]+Math.cos(h)*ds,-1350,1350);
  if(noMar(x,z)){vel=0;ds=0;dizer('Aí é o mar!')}
  else if(ds&&bate(caixaDe(eu,pos[0],pos[1],rumo),caixaDe(eu,x,z,h),obstaculos(x,z))){if(Math.abs(vel)>2){dizer('Bateu! Dê ré e desvie.');Som.toca(Math.abs(vel)>9?'batida':'batidinha')}vel=-vel*.18;ds=0}
  else{pos=[x,z];rumo=h}}
 else vel=0;
 eu.g.position.set(pos[0],0,pos[1]);eu.g.rotation.y=rumo;girar(eu,ds)}
function obstaculos(x,z){const l=[];for(const c of solidos)if(Math.abs(c.x-x)<40&&Math.abs(c.z-z)<40)l.push(c);
 for(const o of transito)if(Math.abs(o.x-x)<30&&Math.abs(o.z-z)<30)l.push(caixaDe(o.v,o.x,o.z,o.h));
 for(const c of cruzamentos)if(c.cancelas&&c.cancelas[0]&&c.cancelas[0].rotation.z<.4)l.push(...c.bracos||[]);
 return l.concat(vagoes())}
function tirarDaFrente(){let m=null,d=26;for(const o of transito){const q=Math.hypot(o.x-pos[0],o.z-pos[1]);if(q<d){d=q;m=o}}if(!m)return;
 let a=m.no;for(let t=0;t<20&&dist2(nos[a].p,pos)<400;t++)a=Math.floor(m.rand()*nos.length);m.no=a;m.x=nos[a].p[0];m.z=nos[a].p[1];m.parado=0;novaRota(m)}
function outros(dt){
 for(const o of transito){const trava=bloqueado(o.x,o.z,o.h,o);o.parado=trava?o.parado+dt:0;
  if(!trava||o.parado>7&&trava!=='trem'){const antes={x:o.x,z:o.z,h:o.h,i:o.i},vai=seguir(o,o.vel*dt);
   /* nunca empurra nem atravessa quem está dirigindo */
   if(Math.cos(o.h-rumo)>-.6&&bate(caixaDe(o.v,antes.x,antes.z,antes.h),caixaDe(o.v,o.x,o.z,o.h),[caixaDe(eu,pos[0],pos[1],rumo)])){Object.assign(o,antes);if(performance.now()>(o.buzinou||0)){o.buzinou=performance.now()+9000;Som.toca(/caminhao|van/.test(o.v.tipo)?'buzina-grave':'buzina',.6)}}
   else{if(!vai)novaRota(o);girar(o.v,o.vel*dt)}}
  o.v.g.position.set(o.x,0,o.z);o.v.g.rotation.y=o.h;o.v.g.visible=Math.abs(o.x-pos[0])<560&&Math.abs(o.z-pos[1])<560}
 if(!trem.ativo){espera-=dt;if(espera<=0){trem.ativo=true;trem.s=0}}
 else{const meio=trem.s-trem.total/2;
  if(!trem.parou&&meio>=estacaoS){trem.parou=true;trem.parada=7}
  if(trem.parada>0)trem.parada-=dt;else trem.s+=26*dt;
  if(trem.s-trem.total>trilhoL){trem.ativo=false;trem.parou=false;espera=25+Math.random()*45}}
 for(const c of cruzamentos){const fecha=trem.ativo&&trem.s>c.s-110&&trem.s-trem.total<c.s+8;for(const b of c.cancelas||[])b.rotation.z+=((fecha?0:1.4)-b.rotation.z)*Math.min(1,dt*2)}
 for(const r of rotores)r.rotation.z+=dt*1.6;
 if(pool){let perto=0,m=1e9;trilhoP.forEach((p,i)=>{const d=dist2(p,pos);if(d<m){m=d;perto=i}});const n=Math.round(perto/(trilhoP.length-1)*trilhoL/4);
  if(Math.abs(n-pool.n)>4){pool.n=n;const o=new T.Object3D();for(let i=0;i<70;i++){const u=(n-35+i)*4/trilhoL;
     if(u<0||u>1){o.scale.setScalar(0)}else{o.scale.set(1,1,1.04);const v=trilhoC.getPointAt(u),t=trilhoC.getTangentAt(u);o.position.set(v.x,.12,v.z);o.rotation.y=Math.atan2(t.x,t.z)}o.updateMatrix();pool.setMatrixAt(i,o.matrix)}pool.instanceMatrix.needsUpdate=true}}
 for(const c of trem.carros){const s=trem.s-c.atras,v=trem.ativo&&s>0&&s<trilhoL;c.g.visible=v;if(!v)continue;
  const u=s/trilhoL,p=trilhoC.getPointAt(u),tg=trilhoC.getTangentAt(u);c.g.position.copy(p);c.g.rotation.y=Math.atan2(tg.x,tg.z);
  const dx=pos[0]-p.x,dz=pos[1]-p.z,f=dx*tg.x+dz*tg.z,l=dx*tg.z-dz*tg.x;
  if(Math.abs(f)<c.c/2+2&&Math.abs(l)<2.5&&!(auto&&rota)){const s2=l<0?-1:1;pos=[pos[0]+tg.z*(3.5*s2-l),pos[1]-tg.x*(3.5*s2-l)];if(Math.abs(vel)>.5)Som.toca('batida');vel=0;dizer('Cuidado com o trem!')}}
 const u=(performance.now()/1000*4)%1600-800;navio.position.set(u,0,(()=>{let m=1e9;for(const p of costaP)if(Math.abs(p[0]-u)<80)m=Math.min(m,p[1]);return m<1e9?m-190:-900})());navio.rotation.y=PI/2}

/* ---------- interface ---------- */
let hud,velo,mini,painel,cartao,cabine,volante,botoes={},cartaoPreso=false,fundoMapa;
const CSS=`#est{position:fixed;inset:0;z-index:8;display:none;background:#9fd3f2;color:#fff;font:13px system-ui,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
#est canvas.g{position:absolute;inset:0;width:100%;height:100%}#est button{font:inherit;font-weight:600;color:#fff;background:#0d1630e0;border:1px solid #6b7fc0;border-radius:10px;padding:9px 12px}
#est .a{position:absolute}#est .cx{background:#0d1630f2;border:1px solid #6b7fc0;border-radius:12px;padding:12px}#est button.on{background:#c8862a}
#est .pad{width:58px;height:58px;font-size:22px;padding:0}#est h4{margin:10px 0 6px}@media (max-width:560px){#est .dados{top:100px!important}#est .dados2{top:162px!important}#est button{padding:8px 9px}}#est .op{display:flex;flex-wrap:wrap;gap:6px}
#est .cartao{left:8px;bottom:78px;width:min(240px,60%);max-height:52%;overflow:auto;display:none;z-index:3;font-size:12px}#est .cartao img{width:100%;border-radius:8px;display:block;margin-bottom:6px}#est .cartao p{margin:6px 0}`;
function interface_(){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 el=document.createElement('div');el.id='est';document.body.append(el);
 cv=document.createElement('canvas');cv.className='g';el.append(cv);
 const add=(tag,css,cls)=>{const e=document.createElement(tag);e.className='a '+(cls||'');e.style.cssText=css;el.append(e);return e};
 cabine=add('img','left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;pointer-events:none;display:none');cabine.src='faz/cabine.webp';
 volante=add('img','left:50%;bottom:calc(min(44vw,55vh) * -.44);width:min(44vw,55vh);margin-left:calc(min(44vw,55vh) / -2);pointer-events:none;display:none');volante.src='faz/volante.webp';
 hud=add('div','left:8px;top:58px;max-width:calc(100% - 150px);background:#0d1630e6;border-radius:8px;padding:6px 10px','dados');
 velo=add('div','right:8px;top:58px;background:#0d1630e6;border-radius:12px;padding:6px 12px;text-align:center;font-size:11px','dados');
 mini=add('canvas','right:8px;top:118px;width:128px;height:128px;border-radius:10px;border:1px solid #6b7fc0','dados2');mini.width=mini.height=256;
 const barra=add('div','left:8px;right:8px;top:8px;display:flex;gap:6px;flex-wrap:wrap');
 const bt=(pai,id,txt,cls,css)=>{const b=document.createElement('button');b.type='button';b.dataset.e=id;b.textContent=txt;if(cls)b.className=cls;if(css)b.style.cssText=css;pai.append(b);botoes[id]=b;return b};
 bt(barra,'sair','← Voltar para a fazenda');bt(barra,'destinos','📍 Destinos');bt(barra,'veiculos','🚜 Veículo');bt(barra,'cam','📷 3ª pessoa');bt(barra,'mouse','🖱️ Mouse');bt(barra,'buzina','📯 Buzina');
 bt(el,'auto','🕹️ Eu dirijo','a','left:50%;transform:translateX(-50%);bottom:12px;background:#2f7d3a');
 bt(el,'esq','◀','a pad','left:8px;bottom:12px');bt(el,'dir','▶','a pad','left:74px;bottom:12px');bt(el,'acel','▲','a pad','right:8px;bottom:78px');bt(el,'re','▼','a pad','right:8px;bottom:12px');
 painel=add('div','left:8px;top:54px;width:min(340px,calc(100% - 16px));max-height:calc(100% - 140px);overflow:auto;display:none;z-index:4','cx');
 cartao=add('div','','cx cartao');
 el.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.e;if(/^(esq|dir|acel|re)$/.test(c)){tecla[c]=1;const solta=()=>{tecla[c]=0;removeEventListener('pointerup',solta);removeEventListener('pointercancel',solta)};addEventListener('pointerup',solta);addEventListener('pointercancel',solta);e.preventDefault()}});
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const[c,p]=(b.dataset.e||'').split(/:(.*)/);b.blur();acao(c,p)});
 const MAPA={ArrowLeft:'esq',KeyA:'esq',ArrowRight:'dir',KeyD:'dir',ArrowUp:'acel',KeyW:'acel',ArrowDown:'re',KeyS:'re'};
 addEventListener('keydown',e=>{if(!aberta)return;const k=MAPA[e.code];if(k){tecla[k]=1;if(auto){auto=false}e.preventDefault()}else if(e.code==='KeyC'&&!e.repeat)acao('cam');else if(e.code==='KeyB'&&!e.repeat)acao('buzina');else if(e.code==='KeyH'&&!e.repeat)acao('auto');else if(e.code==='Escape')painelFechar();e.stopImmediatePropagation()},true);
 addEventListener('keyup',e=>{if(!aberta)return;const k=MAPA[e.code];if(k)tecla[k]=0},true);
 addEventListener('blur',()=>{for(const k in tecla)tecla[k]=0})}
const painelFechar=()=>{painel.style.display='none'};
/* o painel começa abaixo dos botões de cima, mesmo quando eles ocupam duas linhas */
function abaixo(){const b=el.querySelector('[data-e="sair"]').parentElement,y=b.offsetTop+b.offsetHeight+6;painel.style.top=y+'px';painel.style.maxHeight=`calc(100% - ${y+86}px)`}
function mostrarCartao(h,preso){cartao.innerHTML=h+(preso?' <button data-e="fechar">Fechar</button>':'');cartao.style.display='block';cartaoPreso=preso}
const todos=()=>[...vendas.map(v=>({...v,id:'v:'+v.pv})),{id:'c:patio',nome:'Concessionária Beberibe',...patio},...op.lotes().map(l=>({id:'l:'+l.id,nome:l.n,lote:l,...fazendas[l.d]})),...DISTRITOS.map(d=>({id:'f:'+d.id,nome:'Fazenda de '+d.nome,...fazendas[d.id]})),...pontos.map(p=>({...p,id:'p:'+p.id}))];
function acao(c,p){
 if(c==='sair'){MouseCam.ligar(false);return fechar()}
 if(c==='vender'){const[pv,k]=p.split(':');const ok=op.entregar(pv,eu.tipo,k);cartaoVenda(vendas.find(v=>v.pv===pv));if(ok)cartao.insertAdjacentHTML('afterbegin','<p>✅ Entrega feita.</p><button data-e="sair">← Voltar para a fazenda</button>');return}
 if(c==='fechar'&&naVenda){vendaDispensada=naVenda;naVenda=null}
 if(c==='loja'){MouseCam.ligar(false);painelFechar();for(const k in tecla)tecla[k]=0;vel=0;auto=false;rota=null;destino=null;farol.visible=false;Som.parar_tudo();return op.loja()}
 if(c==='buzina')return Som.toca(/^(trator|colhe|roca|caminhao|van)/.test(eu.tipo)?'buzina-grave':'buzina');
 if(c==='mouse'){MouseCam.alternar();if(MouseCam.ligado)mostrarAviso();return}
 if(c==='cam'){mYaw=mIncl=0;mZoom=1;camera=1-camera;try{localStorage.setItem('safra-cam',camera)}catch(e){}olhar=null}
 else if(c==='auto'){if(auto&&rota){auto=false}else if(rota){auto=true;const c2=caminho(perto(pos),destino.no);rota=faixa(c2);iRota=0}else auto=!auto;vel=lim(vel,-5,8);if(!rota&&auto){auto=false;acao('destinos')}}
 else if(c==='fechar'){cartao.style.display='none';cartaoPreso=false}
 else if(c==='trabalhar'){fechar(p)}
 else if(c==='destinos'){MouseCam.ligar(false);if(painel.style.display==='block')return painelFechar();const l=op.lotes();
  painel.innerHTML=`<b>Para onde?</b><div class="op" style="margin-top:8px"><button data-e="modo:eu" class="${modoEu?'on':''}">🕹️ Eu dirijo</button><button data-e="modo:auto" class="${modoEu?'':'on'}">🤖 Piloto leva</button></div><h4>Minhas terras</h4><div class="op">${l.length?l.map(x=>`<button data-e="ir:l:${x.id}">${x.n} · ${x.ha} ha</button>`).join(''):'<span>Você ainda não comprou terra. Compre na vista aérea.</span>'}</div>`+
   '<h4>Vender a safra</h4><div class="op">'+vendas.map(v=>`<button data-e="ir:v:${v.pv}">🌽 ${v.nome}</button>`).join('')+'</div>'+
   '<h4>Concessionária</h4><div class="op"><button data-e="loja">🛒 Abrir a loja</button><button data-e="ir:c:patio">🚗 Ir até a loja</button></div>'+
   DISTRITOS.map(d=>`<h4>${d.nome}</h4><div class="op"><button data-e="ir:f:${d.id}">🏡 Fazenda</button>${pontos.filter(x=>x.d===d).map(x=>`<button data-e="ir:p:${x.id}">${x.nome}</button>`).join('')}</div>`).join('');painel.style.display='block';painel.scrollTop=0;abaixo()}
 else if(c==='veiculos'){if(painel.style.display==='block')return painelFechar();
  painel.innerHTML=`<b>Qual veículo?</b><div class="op" style="margin-top:8px">${['picape',...op.veiculos()].map(k=>`<button data-e="pegar:${k}" class="${eu.tipo===k?'on':''}">${TIPOS[k].n}</button>`).join('')}</div><p>Aparecem a picape e o que você comprou em 🚜 Máquinas e equipe.</p>`;painel.style.display='block';abaixo()}
 else if(c==='pegar'){cena.remove(eu.g);eu=veiculo(p);vel=0;painelFechar();Som.toca('engate')}
 else if(c==='modo'){modoEu=p==='eu';painelFechar();acao('destinos')}
 else if(c==='ir'){const d=todos().find(x=>x.id===p);if(d){cartao.style.display='none';cartaoPreso=false;irPara(d)}}}

/* mapa pequeno: fundo desenhado uma vez */
const R=1250,mx=x=>(x+R*.9)*256/(R*1.8),mz=z=>(z+R)*256/(R*2);
function linha(g,pts,cor,larg){g.strokeStyle=cor;g.lineWidth=larg;g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](mx(p[0]),mz(p[1])));g.stroke()}
function mapaMini(){if(!fundoMapa){fundoMapa=document.createElement('canvas');fundoMapa.width=fundoMapa.height=256;const g=fundoMapa.getContext('2d');g.fillStyle='#4d7a35';g.fillRect(0,0,256,256);
  g.fillStyle='#2a7fb5';g.beginPath();g.moveTo(mx(costaP[0][0]),0);costaP.forEach(p=>g.lineTo(mx(p[0]),mz(p[1])));g.lineTo(256,mz(costaP[costaP.length-1][1]));g.lineTo(256,0);g.fill();
  RIOS.forEach(r=>linha(g,amostrar(curva(r),20),'#5fb6e0',3));ruas.forEach(r=>linha(g,r,'#222',5));ruas.forEach(r=>linha(g,r,'#ddd',2));linha(g,trilhoP,'#7a4a20',3);
  for(const d of DISTRITOS){const f=fazendas[d.id];g.fillStyle=d.cor;g.beginPath();g.arc(mx(f.q[0]),mz(f.q[1]),5,0,2*PI);g.fill()}}
 const g=mini.getContext('2d');g.drawImage(fundoMapa,0,0);if(rota)linha(g,rota.slice(iRota),'#ffc23a',3);
 if(destino){g.fillStyle='#ffc23a';g.beginPath();g.arc(mx(destino.q[0]),mz(destino.q[1]),6,0,2*PI);g.fill()}
 if(trem.ativo){const c=trem.carros[0].g.position;g.fillStyle='#ff4a3a';g.fillRect(mx(c.x)-4,mz(c.z)-4,8,8)}
 g.save();g.translate(mx(pos[0]),mz(pos[1]));g.rotate(-rumo);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,10);g.lineTo(7,-7);g.lineTo(-7,-7);g.closePath();g.fill();g.stroke();g.restore()}

function sons(){
 const agora=performance.now(),chove=op.chove?op.chove():0;
 Som.laco('chuva','chuva',chove?(chove>1?.9:.55):0,1,'efeitos');
 if(chove>1&&agora>trovaoEm){trovaoEm=agora+12000+Math.random()*12000;Som.toca('trovao',.7)}
 /* trem: barulho pela distância, apito ao chegar e ao sair da estação, sino na passagem de nível */
 let dt2=1e9;if(trem.ativo)for(const c of trem.carros)if(c.g.visible)dt2=Math.min(dt2,Math.hypot(c.g.position.x-pos[0],c.g.position.z-pos[1]));
 Som.laco('trem','trem',dt2<170?(trem.parada>0?.25:1)*(1-dt2/170):0,1,'efeitos');
 if(trem.ativo&&!tremAntes)Som.toca('apito',.35);tremAntes=trem.ativo;
 const parado=trem.parada>0;if(paradoAntes&&!parado&&dt2<260)Som.toca('apito',Math.max(.3,1-dt2/260));paradoAntes=parado;
 let sino=0;for(const c of cruzamentos){const fecha=trem.ativo&&trem.s>c.s-110&&trem.s-trem.total<c.s+8,d=Math.hypot(c.p[0]-pos[0],c.p[1]-pos[1]);
  if(fecha&&!c.apitou&&d<190){Som.toca('apito-longo',Math.max(.3,1-d/190))}c.apitou=fecha;if(fecha&&d<110)sino=Math.max(sino,1-d/110)}
 Som.laco('sino','sino',sino*.8,1,'efeitos');
 /* bichos das fazendas por onde se passa */
 if(agora>bichoEm){bichoEm=agora+5000+Math.random()*7000;
  if(Object.values(fazendas).some(f=>Math.hypot(f.q[0]-pos[0],f.q[1]-pos[1])<75))Som.toca(['galo','vaca','galinha','cabra','carneiro','porco'][Math.random()*6|0],.45)}
 const v=Math.abs(vel),acel=auto&&rota?v>.5:!!(tecla.acel||tecla.re);
 Som.motor(eu.tipo,v/eu.t.max*.8+(acel?.2:0));
 Som.laco('re','re',vel<-.3?.8:0,1,'efeitos');
 /* o veículo mais perto também tem o motor dele, e quem cruza rápido faz o som de passagem */
 let m=null,d=55;for(const o of transito){const q=Math.hypot(o.x-pos[0],o.z-pos[1]);if(q<d){d=q;m=o}
  if(q<9&&!passados.has(o)&&Math.abs(Math.cos(o.h-rumo))>.5&&(Math.cos(o.h-rumo)<0||v>o.vel+3)){passados.add(o);Som.toca('passa',.5)}else if(q>30)passados.delete(o)}
 const s=m&&Som.MOTOR[m.v.tipo];Som.laco('perto',s?s[0]:null,m?.45*(1-d/55):0,s?s[1]*1.05:1)}
let nq=0,mYaw=0,mIncl=0,mZoom=1;
const mostrarAviso=()=>{aviso='Mexa o mouse para olhar em volta. Roda aproxima; Esc ou M solta.';avisoT=performance.now()};
function quadro(agora){if(!aberta)return;requestAnimationFrame(quadro);const dt=Math.min(.1,(agora-antes)/1000||0);antes=agora;
 const W=el.clientWidth,H=el.clientHeight;if(cv._w!==W||cv._h!==H){ren.setSize(W,H,false);cv._w=W;cv._h=H;cam.aspect=W/H;cam.updateProjectionMatrix()}
 if(typeof Loja!=='undefined'&&Loja.ativa())return; /* dentro da loja a estrada espera */
 andar(dt);outros(dt);naLoja();nosPontos();
 const t=eu.t,[x,z]=pos,fx=Math.sin(rumo),fz=Math.cos(rumo);
 const mc=MouseCam.ler();mYaw-=mc.dx*.004;mIncl=lim(mIncl+mc.dy*(camera===1?-.0025:.003),-.5,1);mZoom=lim(mZoom*mc.z,.4,3);
 if(camera===1){mYaw=lim(mYaw,-1.9,1.9);const[h,f]=t.olho,a=rumo+mYaw;if(eu.vidro)eu.vidro.visible=false;cam.position.set(x+fx*f,h,z+fz*f);cam.lookAt(x+fx*f+Math.sin(a)*20,h-1.6+mIncl*14,z+fz*f+Math.cos(a)*20)}
 else{if(eu.vidro)eu.vidro.visible=true;olhar=olhar===null?rumo:olhar+dif(rumo,olhar)*Math.min(1,dt*3.5);let d=t.cam/mZoom,alt=d*lim(.42+mIncl*.8,.06,1.3);const ol=olhar+mYaw;for(let k=0;k<8&&solidos.some(c=>entrou(caixa(x-Math.sin(ol)*d,z-Math.cos(ol)*d,0,1.5,1.5),c)>0);k++){d*=.82;alt+=1.6} /* não deixa a câmera entrar numa casa */
  cam.position.set(x-Math.sin(ol)*d,alt,z-Math.cos(ol)*d);cam.lookAt(x+fx*(mYaw?0:5),1.5,z+fz*(mYaw?0:5))}
 cabine.style.display=camera===1&&t.cabine?'block':'none';volante.style.display=camera===1?'block':'none';volante.style.transform=`rotate(${-leme*150}deg)`;
 ren.render(cena,cam);
 sons();
 /* placas de ponto turístico: mostra o cartão ao passar */
 if(!cartaoPreso){let p=null;for(const q of pontos)if(Math.abs(q.q[0]-x)<26&&Math.abs(q.q[1]-z)<26){p=q;break}
  if(p!==perto1){perto1=p;if(p)mostrarCartao(`<img src="${(op.fotos||{})[p.id]||'img/'+p.id+'.jpg'}" alt=""><b>${p.nome}</b><p>${p.texto}</p>`,false);else cartao.style.display='none'}}
 if(++nq%5===0){mapaMini();
  let seta='';if(destino&&!auto&&rota){let d=1e9;for(let i=iRota;i<Math.min(rota.length,iRota+12);i++){const q=dist2(rota[i],pos);if(q<d){d=q;iRota=i}}
   const p=rota[Math.min(rota.length-1,iRota+3)],rel=dif(Math.atan2(p[0]-pos[0],p[1]-pos[1]),rumo);seta=' '+(Math.abs(rel)<.35?'⬆️':Math.abs(rel)>2.5?'⬇️':rel>0?'⬅️':'➡️')}
  let txt=destino?`Indo para ${destino.nome}: ${Math.round(restante())} m${seta}`:'Escolha um destino em 📍 ou dirija à vontade';
  if(destino&&!auto&&dist2(pos,destino.q)<34)chegar();
  if(performance.now()-avisoT<2500)txt=aviso;hud.textContent=txt;
  velo.innerHTML=`<b style="font-size:22px;display:block;line-height:1">${Math.round(Math.abs(vel)*3.6)}</b>km/h<br>${auto&&rota?'piloto':'manual'}`;
  botoes.auto.textContent=auto&&rota?'🕹️ Eu dirijo':'🤖 Piloto automático';botoes.cam.textContent=camera?'📷 1ª pessoa':'📷 3ª pessoa'}}
function restante(){if(!rota)return dist2(pos,destino.q);let s=0,a=pos;for(let i=iRota;i<rota.length;i++){s+=dist2(a,rota[i]);a=rota[i]}return s}

/* op = {distrito, lotes(), veiculos(), fotos, aoSair(lote)} */
function abrir(o){op=o;if(!el)interface_();
 el.style.display='block';
 if(!pronta){try{montar()}catch(e){console.error(e);el.style.display='none';return false}eu=veiculo('picape')}
 if(!['picape',...op.veiculos()].includes(eu.tipo)){cena.remove(eu.g);eu=veiculo('picape')}
 const f=fazendas[op.distrito]||fazendas.sede,c=faixa(caminho(f.no,nos[f.no].v[0]));pos=c[0].slice();rumo=Math.atan2(c[1][0]-c[0][0],c[1][1]-c[0][1]);
 convite=true;cartao&&(cartao.style.display='none');cartaoPreso=false;
 if(op.patio){cena.remove(eu.g);eu=veiculo(op.patio);pos=patio.q.slice();rumo=patio.rumo;modoEu=true;Som.toca('engate');dizer('Veículo retirado. Escolha a terra e dirija até lá.')}
 vel=0;leme=0;rota=null;destino=null;farol.visible=false;olhar=null;auto=false;perto1=null;cartao.style.display='none';cartaoPreso=false;painelFechar();
 aberta=true;antes=performance.now();requestAnimationFrame(quadro);acao('destinos');return true}
function fechar(lote){aberta=false;el.style.display='none';for(const k in tecla)tecla[k]=0;Som.parar_tudo();op.aoSair(lote,eu&&eu.tipo)}
/* retira no pátio um veículo comprado enquanto a estrada está aberta */
function retirar(tipo){cena.remove(eu.g);eu=veiculo(tipo);pos=patio.q.slice();rumo=patio.rumo;vel=0;leme=0;auto=false;rota=null;destino=null;farol.visible=false;modoEu=true;convite=true;cartao.style.display='none';cartaoPreso=false;Som.toca('engate');dizer('Veículo retirado. Escolha o destino em 📍.')}
return{abrir,peca,retirar,sair:()=>fechar(),ativa:()=>aberta,estado:()=>({estacao:(()=>{const v=trilhoC.getPointAt(estacaoS/trilhoL),t=trilhoC.getTangentAt(estacaoS/trilhoL);return{p:[v.x,v.z],h:Math.atan2(t.x,t.z)}})(),pos,rumo,vel,auto,rota,destino,trem,transito,pontos,fazendas,vendas,cruzamentos,nos,eu,set(o){if(o.pos)pos=o.pos;if(o.rumo!==undefined){rumo=o.rumo;olhar=null}if(o.cartao)cartaoPreso=true;if(o.vel!==undefined)vel=o.vel;if(o.espera!==undefined)espera=o.espera}})};
})();
