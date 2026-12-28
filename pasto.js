/* Locais de criação de cada fazenda, para andar entre eles a pé (1ª pessoa), como no simulador. Modelos 3D livres (CC0). */
const Pasto=(()=>{
const T=window.THREE,PI=Math.PI;
let msg,msgT,el,cv,ren,cena,cam,painel,aberta=false,api,mini,topo,montada='',antes=0,pos=[0,30],yaw=PI,incl=-.05,perto=null,fechado=false,bichos=[],ultimo='';
const tecla={},modelos={},pedidos={},tex={};
/* lugar de cada criação (x,z em metros) e o modelo que aparece quando ela é construída */
const LUGAR={curral:{x:-20,z:8,m:'curral'},bufaleira:{x:20,z:8,m:'curral'},estabulo:{x:-20,z:-18,m:'curral'},aprisco:{x:20,z:-18,m:'curral'},
 galinheiro:{x:-17,z:-42,m:'galinheiro'},chiqueiro:{x:18,z:-42,m:'chiqueiro'},apiario:{x:-18,z:-64,m:'apiario'},tanque:{x:23,z:-68,m:'tanque'}};
function pedir(n){const arq=/^(celeiro|silo3d)$|^e-/.test(n)?n:'e-p-'+n,k='MODELO_'+(n==='silo3d'?'SILO':n==='celeiro'?'CELEIRO':arq.replace(/-/g,'_').toUpperCase());
 if(!pedidos[n])pedidos[n]=new Promise(ok=>{const sc=document.createElement('script');sc.src=`faz/${arq}-modelo.js`;sc.onload=()=>{if(!window[k]){ok();return}const b=Uint8Array.from(atob(window[k]),c=>c.charCodeAt(0)).buffer;delete window[k];
 const cib=window.createImageBitmap;window.createImageBitmap=undefined;
 try{new T.GLTFLoader().parse(b,'',g=>{g.scene.traverse(o=>{if(o.isMesh){o.material.metalness=Math.min(o.material.metalness,.15);o.material.roughness=Math.max(o.material.roughness,.6)}});modelos[n]=g.scene;ok()},e=>{console.error(e);ok()})}finally{window.createImageBitmap=cib}};
 sc.onerror=()=>{console.error('modelo '+n);ok()};document.head.append(sc)});return pedidos[n]}
/* põe o modelo com o centro da base em (x,z) */
function poe(pai,n,x,z,{gira=0,larg=0,escuro=false,projeto=false}={}){return pedir(n).then(()=>{if(!modelos[n]||pai!==cena)return;const o=modelos[n].clone(true),c=new T.Box3().setFromObject(o),m=c.getCenter(new T.Vector3()),t=c.getSize(new T.Vector3()),e=larg?larg/t.x:1,g=new T.Group();
 o.position.set(-m.x,-c.min.y,-m.z);if(escuro)o.traverse(q=>{if(q.isMesh){q.material=q.material.clone();q.material.color.multiplyScalar(.09)}});
 o.traverse(q=>{if(!q.isMesh)return;if(projeto){q.material=q.material.clone();q.material.transparent=true;q.material.opacity=.34;q.material.depthWrite=false}else q.castShadow=q.receiveShadow=true});
 if(ren)setTimeout(()=>ren.shadowMap.needsUpdate=true,50);
 g.add(o);g.scale.setScalar(e);g.rotation.y=gira;g.position.set(x,0,z);pai.add(g)})}
function chao(nome,w,h,x,z,y,rep){const t=tex[nome]||(tex[nome]=new T.TextureLoader().load('faz/'+nome+'.jpg'));const c=t.clone();c.wrapS=c.wrapT=T.RepeatWrapping;c.repeat.set(w/rep,h/rep);
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:c,color:nome==='s-grama'?0x8fa56c:0xffffff}));if(t.image)c.needsUpdate=true;else{const i=setInterval(()=>{if(t.image){c.image=t.image;c.needsUpdate=true;clearInterval(i)}},200)}
 m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;cena.add(m)}
function placa(texto,meu,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle=meu?'#1f6b33':'#0d1630';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
 let f=40;do{g.font=`600 ${f}px sans-serif`;f-=2}while(g.measureText(texto).width>490&&f>16);g.fillText(texto,256,50);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(4.6,.86,1);s.position.set(x,y,z);cena.add(s)}
/* bicho animado: folha de 4 poses, sempre de frente para quem olha */
function bicho(folha,alt,x,z,rx,rz,sd,escuro){const t=new T.TextureLoader().load('faz/'+folha+'.webp',t=>{const a=t.image.width/4/t.image.height;s.scale.set(alt*a,alt,1)});
 t.repeat.set(.25,1);const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,alphaTest:.3,color:escuro?0x333333:0xffffff}));s.center.set(.5,0);s.scale.set(alt,alt,1);cena.add(s);bichos.push({s,t,x,z,rx,rz,sd})}
const ALT={bufalo:1.9,cavalo:2.3,vaca:1.9,boi:2,cabra:1.1,carneiro:1.1,ovelha:1.1};
function ceu(){const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),d=g.createLinearGradient(0,0,0,256);d.addColorStop(0,'#3f86d6');d.addColorStop(.38,'#8cc2ee');d.addColorStop(.52,'#e4f1f8');g.fillStyle=d;g.fillRect(0,0,4,256);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
/* sede da fazenda e mata em volta */
function paisagem(){
 poe(cena,'celeiro',-36,27,{gira:PI/2});poe(cena,'silo3d',-37,11);poe(cena,'silo3d',-37,4);poe(cena,'e-casa-a',31,31,{larg:9,gira:-PI/2});poe(cena,'e-casa-b',34,17,{larg:8,gira:-PI/2});
 poe(cena,'e-moinho',36,-38,{larg:8,gira:-PI/2});poe(cena,'feno',-32,-5,{larg:8});poe(cena,'feno',32,-5,{larg:7,gira:PI/2});
 for(let i=0;i<46;i++){const r=Math.abs(Math.sin(i*91.7)*4375.5)%1,lado=i%2?1:-1;
  if(i<32)poe(cena,'e-arvores',lado*(47+r*14),46-Math.floor(i/2)*9+r*4,{larg:8+r*5,gira:r*6});else poe(cena,'e-arvores',-52+(i-32)*8,-91-r*9,{larg:9+r*5,gira:r*6})}}
const bocal=(l)=>l.x-Math.sign(l.x)*9;
const LARG={curral:17,tanque:19,chiqueiro:12,galinheiro:7,apiario:12};
function montar(){const dist=api.dist(),f=Sitio.fazenda(dist),chave=dist+JSON.stringify([f.inst,f.nivel,Object.entries(f.reb).map(([k,r])=>[k,Math.min(6,r.n)])]);if(chave===montada)return;montada=chave;
 cena=new T.Scene();bichos=[];cena.background=ceu();cena.fog=new T.Fog(0xcfe4f2,80,210);
 cena.add(new T.HemisphereLight(0xdcecff,0x6b7a45,.95));const sol=new T.DirectionalLight(0xfff0d0,1);sol.position.set(34,60,26);sol.castShadow=true;sol.target.position.set(0,0,-18);cena.add(sol,sol.target);
 const sh=sol.shadow;sh.mapSize.set(2048,2048);sh.bias=-.0006;Object.assign(sh.camera,{left:-62,right:62,top:78,bottom:-78,near:1,far:180});
 chao('s-grama',520,520,0,-20,0,4.5);chao('s-gradeado',7,130,0,-24,.03,6);chao('s-gradeado',76,6,0,24,.035,6);
 paisagem();
 poe(cena,'porteira',-4.6,41,{gira:PI/2});poe(cena,'porteira',4.6,41,{gira:PI/2});
 for(const[k,l]of Object.entries(LUGAR)){const i=Sitio.INST[k],tem=!!f.inst[k],nv=f.nivel?.[k]||1,lado=Math.sign(l.x),vira=lado<0?0:PI;
  chao('s-gradeado',19,17,l.x,l.z,.02,6);chao('s-gradeado',l.x>0?l.x-9:-l.x-9,3.4,(l.x-lado*9)/2,l.z,.028,5);
  placa(tem?`✔ ${i.n}${nv>1?' · tamanho '+nv:''}`:`${i.n} · construir por ${api.R(i.p)}`,tem,bocal(l),3.9,l.z+7.6);{const p=cena.children[cena.children.length-1];p.scale.multiplyScalar(.55)}
  /* o que ainda não foi comprado aparece como projeto, transparente */
  const p={projeto:!tem};
  poe(cena,l.m,l.x,l.z,{larg:LARG[l.m]||11,gira:l.m==='curral'?vira:0,...p});
  const n=b=>f.reb[b]?.n||0;
  if(k==='estabulo'||k==='aprisco'||k==='curral'||k==='bufaleira')poe(cena,'cocho',l.x+lado*4,l.z-5,{larg:4.2,...p});
  if(!tem)continue;
  if(k==='curral'&&(n('vaca')||n('boi'))){poe(cena,'rebanho',l.x-lado*2,l.z+1,{larg:8,gira:vira});if(n('vaca'))poe(cena,'ordenha',l.x+lado*2,l.z+15,{larg:12})}
  if(k==='estabulo'&&n('cavalo'))poe(cena,'cavalos',l.x,l.z+1,{larg:8,gira:vira});
  for(const[b,q]of Object.entries(f.reb)){if(Sitio.BICHOS[b]?.casa!==k||!ALT[b]||/^(vaca|boi|cavalo)$/.test(b))continue;const fo=b==='ovelha'?'a-carneiro':'a-'+b;
   for(let j=0;j<Math.min(6,q.n);j++){const sd=j*1.7+b.length;bicho(fo,ALT[b],l.x+Math.sin(sd*3.1)*3,l.z+Math.cos(sd*2.3)*3.5,2,1.2,sd)}}}}
const CSS=`#pas{position:fixed;inset:0;z-index:60;background:#9ccdf0;display:none;color:#eef2ff;font:14px system-ui,sans-serif}
#pas canvas.g{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#pas .a{position:absolute}
#pas button{background:#1b2a52ee;color:#eef2ff;border:1px solid #6b7fc0;border-radius:10px;padding:9px 12px;font:inherit;cursor:pointer}
#pas button small{display:block;opacity:.75}#pas button.on{background:#c98a2b}
#pas .pad{width:58px;height:58px;font-size:22px;touch-action:none;user-select:none}
#pas .cx{right:8px;top:56px;box-sizing:border-box;width:min(330px,calc(100% - 16px));max-height:calc(100% - 220px);overflow:auto;background:#0d1630f0;border-radius:12px;padding:10px 12px}
#pas .cx .ops{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#pas .cx small{opacity:.85;display:block}#pas .cx p{margin:8px 0 2px}
#pas .topo{right:8px;top:8px;background:#0d1630e6;border-radius:999px;padding:8px 14px;font-weight:700}
#pas .ir{left:140px;right:74px;bottom:12px;display:flex;gap:6px;overflow-x:auto;justify-content:safe center;padding:4px}#pas .ir button{flex:none}
#pas .mini{left:8px;bottom:80px;width:110px;height:139px;border-radius:12px;border:2px solid #ffffff66}
#pas .pbar:first-of-type{margin-right:46px}#pas .pbar{display:grid;grid-template-columns:118px 1fr 78px;gap:8px;align-items:center;font-size:12px;margin:5px 0}#pas .pbar i{height:8px;background:#ffffff22;border-radius:4px;overflow:hidden}#pas .pbar u{display:block;height:100%}#pas .pbar b{text-align:right}
@media(max-width:700px){#pas .cx{top:auto;bottom:186px;max-height:36%}#pas .topo{top:56px;left:8px;right:auto;font-size:13px}#pas .mini{left:auto;right:8px;top:56px;bottom:auto;width:84px;height:106px}#pas .ir{left:8px;right:8px;bottom:132px;justify-content:flex-start}}@media(hover:none){#pas [data-p="mouse"]{display:none}}`;
function criar(){const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 el=document.createElement('div');el.id='pas';document.body.append(el);cv=document.createElement('canvas');cv.className='g';el.append(cv);
 ren=new T.WebGLRenderer({canvas:cv,antialias:true});ren.setPixelRatio(Math.min(2,devicePixelRatio));ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
 cam=new T.PerspectiveCamera(68,1,.2,400);
 const add=(cls,h,css='')=>{const d=document.createElement('div');d.className='a '+cls;d.innerHTML=h;d.style.cssText=css;el.append(d);return d};
 add('','<button data-p="sair">← Voltar para a fazenda</button> <button data-p="mouse">🖱️ Mouse</button>','left:8px;top:8px;display:flex;gap:6px');
 topo=add('topo','');mini=document.createElement('canvas');mini.width=150;mini.height=190;mini.className='a mini';el.append(mini);
 const ir=add('ir',Object.keys(LUGAR).map(k=>`<button data-ir="${k}">${Sitio.INST[k].n}</button>`).join(''));
 painel=add('cx','');msg=add('','','left:50%;transform:translateX(-50%);bottom:150px;background:#0d1630f0;border-radius:10px;padding:8px 14px;display:none;max-width:90%');
 for(const[id,t,css]of[['esq','◀','left:8px;bottom:12px'],['dir','▶','left:74px;bottom:12px'],['frente','▲','right:8px;bottom:78px'],['tras','▼','right:8px;bottom:12px']]){const b=document.createElement('button');b.type='button';b.className='a pad';b.dataset.p=id;b.textContent=t;b.style.cssText=css;el.append(b)}
 el.addEventListener('pointerdown',e=>{const k=e.target.closest('button')?.dataset.p;if(!/^(esq|dir|frente|tras)$/.test(k||''))return;e.preventDefault();tecla[k]=1;const solta=()=>{tecla[k]=0;removeEventListener('pointerup',solta);removeEventListener('pointercancel',solta)};addEventListener('pointerup',solta);addEventListener('pointercancel',solta)});
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.blur();if(b.dataset.p==='sair')return fechar();if(b.dataset.ir){irPara(b.dataset.ir);ultimo='';return}if(b.dataset.p==='mouse')return MouseCam.alternar();if(b.dataset.p==='x'){fechado=true;painel.style.display='none';return}
  if(b.dataset.s){const a=b.dataset.s;if(a.startsWith('foco:')||a==='estoque'){fechar();return api.acao(a)}api.acao(a);ultimo=''}});
 const MAPA={ArrowLeft:'vesq',ArrowRight:'vdir',KeyA:'esq',KeyD:'dir',ArrowUp:'frente',KeyW:'frente',ArrowDown:'tras',KeyS:'tras',ShiftLeft:'corre',ShiftRight:'corre'};
 addEventListener('keydown',e=>{if(!aberta)return;const k=MAPA[e.code];if(k){tecla[k]=1;e.preventDefault()}else if(e.code==='Escape'&&!MouseCam.ligado)fechar();e.stopImmediatePropagation()},true);
 addEventListener('keyup',e=>{const k=MAPA[e.code];if(aberta&&k)tecla[k]=0},true);addEventListener('blur',()=>{for(const k in tecla)tecla[k]=0})}
const barra=(t,v,txt)=>`<div class="pbar"><span>${t}</span><i><u style="width:${Math.max(0,Math.min(100,v))}%;background:${v>60?'#6fe39a':v>30?'#ffc857':'#ff6b6b'}"></u></i><b>${txt}</b></div>`;
function estado(k){const f=Sitio.fazenda(api.dist()),lista=Object.entries(f.reb).filter(([b,r])=>Sitio.BICHOS[b]?.casa===k&&r.n>0);if(!f.inst[k]||!lista.length)return'';
 const tot=lista.reduce((t,[,r])=>t+r.n,0),cap=lista.reduce((t,[b])=>t+Sitio.BICHOS[b].cap*(f.nivel[k]||1),0),come=lista.reduce((t,[b,r])=>t+Sitio.BICHOS[b].come*r.n,0),milho=api.milho()*1000,dias=come?milho/come:0;
 const media=c=>lista.reduce((t,[,r])=>t+c(r)*r.n,0)/tot,limpo=media(r=>100-(r.limpo||0)/30*100),saude=media(r=>r.saude??100);
 return barra('🐾 Lotação',tot/cap*100,`${tot}/${cap}`)+(come?barra('🌽 Milho no silo',dias/30*100,dias>=1?Math.floor(dias)+' dias':'compra diária'):'')+barra('💧 Água',100,'automática')+barra('🧹 Limpeza',limpo,Math.max(0,Math.round(limpo))+'%')+barra('❤️ Saúde',saude,Math.round(saude)+'%')}
/* mapa pequeno e data */
function mapa(){const g=mini.getContext('2d'),f=Sitio.fazenda(api.dist()),X=x=>75+x*1.6,Z=z=>95+(z+19)*1.3;g.clearRect(0,0,150,190);g.fillStyle='#3f6b2ccc';g.fillRect(0,0,150,190);
 g.fillStyle='#b9945f';g.fillRect(X(-3.5),0,11,190);for(const[k,l]of Object.entries(LUGAR)){g.fillStyle=f.inst[k]?'#ffd75e':'#ffffff55';g.fillRect(X(l.x)-11,Z(l.z)-8,22,16)}
 g.save();g.translate(X(pos[0]),Z(pos[1]));g.rotate(Math.atan2(Math.sin(yaw),-Math.cos(yaw)));g.fillStyle='#fff';g.strokeStyle='#000';g.beginPath();g.moveTo(0,-8);g.lineTo(6,6);g.lineTo(-6,6);g.closePath();g.fill();g.stroke();g.restore();
 const t=`${api.data()} · ${api.R(api.din())}`;if(topo.textContent!==t)topo.textContent=t}
function irPara(k){const l=LUGAR[k],lado=Math.sign(l.x);pos=[lado*4,l.z+3];yaw=Math.atan2(l.x-pos[0],l.z-pos[1]);incl=-.08;perto=null;fechado=false}
function cartao(){if(!perto||fechado){painel.style.display='none';ultimo='';return}
 const h='<button data-p="x" style="float:right;padding:4px 9px">✕</button>'+estado(perto)+Sitio.cartao(perto);if(h!==ultimo){const y=painel.scrollTop;painel.innerHTML=ultimo=h;painel.scrollTop=y}painel.style.display='block'}
let conta=0;
function quadro(agora){if(!aberta)return;requestAnimationFrame(quadro);const dt=Math.min(.1,(agora-antes)/1000||0);antes=agora;
 const W=el.clientWidth,H=el.clientHeight;if(cv._w!==W||cv._h!==H){ren.setSize(W,H,false);cv._w=W;cv._h=H;cam.aspect=W/H;cam.updateProjectionMatrix()}
 montar();
 const mc=MouseCam.ler();yaw-=mc.dx*.004;incl=Math.max(-.9,Math.min(.7,incl-mc.dy*.0028));
 yaw+=((tecla.vesq||tecla.esq?1:0)-(tecla.vdir||tecla.dir?1:0))*dt*1.9;
 const v=((tecla.frente?1:0)-(tecla.tras?1:0))*dt*(tecla.corre?15:8);
 pos[0]=Math.max(-40,Math.min(40,pos[0]+Math.sin(yaw)*v));pos[1]=Math.max(-84,Math.min(46,pos[1]+Math.cos(yaw)*v));
 const passo=v?Math.sin(agora/95)*.05:0;cam.position.set(pos[0],2.3+passo,pos[1]);cam.lookAt(pos[0]+Math.sin(yaw)*10,2.3+passo+Math.tan(incl)*10,pos[1]+Math.cos(yaw)*10);
 for(const b of bichos){const u=agora/4200+b.sd,x=b.x+Math.sin(u)*b.rx,z=b.z+Math.sin(u*.63)*b.rz;
  const vx=Math.cos(u)*b.rx,vz=Math.cos(u*.63)*b.rz*.63,dir=vx*Math.cos(yaw)-vz*Math.sin(yaw)>0?-1:1,q=Math.floor(agora/190+b.sd)%4;
  b.s.position.set(x,0,z);b.t.repeat.x=dir*.25;b.t.offset.x=(q+(dir<0?1:0))*.25}
 let n=null,d0=14;for(const[k,l]of Object.entries(LUGAR)){const d=Math.hypot(pos[0]-(l.x-Math.sign(l.x)*8),pos[1]-l.z);if(d<d0){d0=d;n=k}}
 if(n!==perto){perto=n;fechado=false;ultimo='';painel.scrollTop=0}
 if(conta++%20===0||ultimo==='')cartao();
 if(conta%4===0)mapa();ren.render(cena,cam)}
function abrir(a){api=a;if(!T||!T.GLTFLoader){api.aviso('O 3D não carregou. Verifique a internet e tente de novo.');return}
 if(!el)criar();aberta=true;el.style.display='block';montada='';pos=[0,32];yaw=PI;incl=-.05;perto=null;ultimo='';fechado=false;antes=performance.now();requestAnimationFrame(quadro)}
function fechar(){aberta=false;MouseCam.ligar(false);for(const k in tecla)tecla[k]=0;if(el)el.style.display='none';api?.voltar()}
return{avisar:t=>{msg.textContent=t;msg.style.display='block';clearTimeout(msgT);msgT=setTimeout(()=>msg.style.display='none',3500)},abrir,fechar,ativa:()=>aberta,ir:(x,z,y)=>{pos=[x,z];yaw=y}};
})();
