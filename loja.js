/* Concessionária: salão de vendas com os veículos em 3D.
   Loja.abrir({itens:()=>[{id,aba,tipo,nome,preco,ficha:[[rótulo,valor]],meu}],saldo:()=>n,comprar:id=>bool,retirar:id=>{},implementos:()=>{},sair:()=>{}}) */
const Loja=(()=>{
const T=window.THREE;
const ABAS=[['carros','🛻 Caminhonetes e carros'],['tratores','🚜 Tratores'],['colheita','🌾 Colheitadeiras e roçadeira']];
let el,cv,ren,cena,cam,palco,op,aberta=false,aba='carros',sel=null,giro=.7,arrasto=null,vez=0,antes=0;
const fotos={},R=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
const CSS=`#loj{position:fixed;inset:0;z-index:9;display:none;flex-direction:column;background:#101a30;color:#fff;font:14px system-ui,sans-serif}
#loj button{font:inherit;font-weight:600;color:#fff;background:#1b2747;border:1px solid #6b7fc0;border-radius:10px;padding:9px 12px;cursor:pointer}
#loj button.on{background:#c98a2b;border-color:#ffd27a}#loj .topo{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:8px}
#loj .topo b{font-size:17px}#loj .topo span{margin-left:auto}#loj .meio{flex:1;display:flex;min-height:0}
#loj .vitrine{flex:1;position:relative;min-width:0;background:linear-gradient(#e9eef6 0 58%,#8d939d 58%,#b9bec7);touch-action:none}
#loj canvas{position:absolute;inset:0;width:100%;height:100%}
#loj .ficha{width:min(330px,40%);overflow:auto;padding:14px;background:#14203c}#loj .ficha h3{margin:0 0 4px}
#loj .ficha p{display:flex;justify-content:space-between;gap:8px;margin:0;padding:6px 0;border-bottom:1px solid #ffffff1c}
#loj .preco{font-size:22px;font-weight:800;color:#ffd27a;margin:6px 0}#loj .ficha button{width:100%;margin-top:10px}
#loj .comprar{background:#2f7d3a!important;font-size:16px}#loj .fila{display:flex;gap:8px;overflow-x:auto;padding:8px;background:#0d1630;flex:none}
#loj .fila button{flex:0 0 132px;padding:4px;display:flex;flex-direction:column;align-items:center;font-size:12px;text-align:center}
#loj .fila img{width:120px;height:76px;object-fit:contain;background:#dfe5ee;border-radius:7px}
@media(max-width:640px){#loj .meio{flex-direction:column}#loj .ficha{width:auto;max-height:44%}#loj .vitrine{min-height:200px}}`;
function montar(){const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 el=document.createElement('div');el.id='loj';
 el.innerHTML='<div class="topo"></div><div class="meio"><div class="vitrine"><canvas></canvas></div><div class="ficha"></div></div><div class="fila"></div>';
 document.body.append(el);cv=el.querySelector('canvas');
 ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});ren.outputEncoding=T.sRGBEncoding;
 cena=new T.Scene();cena.add(new T.HemisphereLight(0xffffff,0x8a8a90,1.1));const sol=new T.DirectionalLight(0xffffff,.8);sol.position.set(4,8,6);cena.add(sol);
 cam=new T.PerspectiveCamera(34,1,.1,200);palco=new T.Group();cena.add(palco);
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const[a,p]=(b.dataset.l||'').split(/:(.*)/);
  if(a==='sair'){fechar();op.sair&&op.sair()}else if(a==='aba'){aba=p;sel=null;pintar()}else if(a==='sel'){sel=p;pintar()}
  else if(a==='comprar'){if(op.comprar(p))pintar();else{b.textContent='❌ Saldo insuficiente';setTimeout(()=>{b.textContent='🛒 Comprar'},1600)}}else if(a==='vender'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toque de novo para vender'}else if(op.vender(p))pintar()}
  else if(a==='revisar'){if(op.revisar(p))pintar()}
  else if(a==='retirar'){fechar();op.retirar(p)}else if(a==='implementos'){fechar();op.implementos(aba)}});
 cv.addEventListener('pointerdown',e=>{arrasto=e.clientX;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(arrasto===null)return;giro+=(e.clientX-arrasto)*.012;arrasto=e.clientX});
 cv.onpointerup=cv.onpointercancel=()=>arrasto=null}
/* enquadra o veículo no centro do salão */
function enquadrar(obj,prop){const b=new T.Box3().setFromObject(obj),c=b.getCenter(new T.Vector3()),t=b.getSize(new T.Vector3());
 obj.position.x-=c.x;obj.position.z-=c.z;obj.position.y-=b.min.y;
 const raio=Math.hypot(t.x,t.z)/2,meio=Math.tan(cam.fov*Math.PI/360),d=Math.max(raio/(meio*Math.min(1.6,prop)),t.y/meio*.8)*1.12+raio*.3;
 cam.position.set(0,t.y*.5+d*.28,d);cam.lookAt(0,t.y*.42,0)}
const chao=()=>{const s=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.y=.01;return s};
async function mostrar(it){const v=++vez;const obj=await Estrada.peca(it.tipo);if(v!==vez||!obj||!aberta)return;
 palco.clear();const s=chao(),g=new T.Group();g.add(obj);const b=new T.Box3().setFromObject(obj),t=b.getSize(new T.Vector3());
 tamanho();enquadrar(obj,cam.aspect);s.scale.set(t.x*.62,t.z*.55,1);g.add(s);palco.add(g)}
function tamanho(){const W=cv.clientWidth||300,H=cv.clientHeight||200;ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
/* fotos pequenas tiradas dos próprios modelos 3D */
let tirando=Promise.resolve();
function foto(tipo,img){if(fotos[tipo]){img.src=fotos[tipo];return}
 tirando=tirando.then(async()=>{if(!fotos[tipo]){const obj=await Estrada.peca(tipo);if(!obj||!aberta)return;
   const antigos=palco.children.splice(0),ry=palco.rotation.y;ren.setPixelRatio(1);ren.setSize(240,152,false);cam.aspect=240/152;cam.updateProjectionMatrix();
   const g=new T.Group();g.add(obj);palco.add(g);palco.rotation.y=.75;enquadrar(obj,240/152);ren.render(cena,cam);fotos[tipo]=cv.toDataURL();
   palco.remove(g);palco.children.push(...antigos);palco.rotation.y=ry;tamanho();const it=op.itens().find(i=>i.id===sel);if(it)mostrar(it)}
  el.querySelectorAll(`img[data-tipo="${tipo}"]`).forEach(i=>i.src=fotos[tipo])})}
function pintar(){const todos=op.itens(),lista=todos.filter(i=>i.aba===aba);if(!lista.some(i=>i.id===sel))sel=lista[0]&&lista[0].id;
 el.querySelector('.topo').innerHTML=`<button data-l="sair">← Voltar para a fazenda</button><b>Concessionária Beberibe</b>`+ABAS.map(([k,n])=>`<button data-l="aba:${k}" class="${k===aba?'on':''}">${n}</button>`).join('')+`<button data-l="implementos">🔧 ${aba==='colheita'?'Outras colheitadeiras e plataformas':'Implementos'}</button><span>Saldo: <b>${R(op.saldo())}</b></span>`;
 const it=lista.find(i=>i.id===sel);if(!it)return;
 el.querySelector('.ficha').innerHTML=`<h3>${it.nome}</h3><div class="preco">${R(it.preco)}</div>`+it.ficha.map(([a,b])=>`<p><span>${a}</span><b>${b}</b></p>`).join('')+
  (it.meu?`<p><span>Situação</span><b>✔ é seu</b></p><button class="comprar" data-l="retirar:${it.id}">🔑 Retirar no pátio e dirigir</button><button data-l="sair">← Voltar para a fazenda</button>`+(it.revisao>=1?`<button data-l="revisar:${it.id}">🔧 Revisar ${R(it.revisao)}</button>`:'')+`<button data-l="vender:${it.id}">Vender ${R(it.venda)}</button>`:`<button class="comprar" data-l="comprar:${it.id}">🛒 Comprar</button>${op.saldo()<it.preco?'<p><span>Falta</span><b>'+R(it.preco-op.saldo())+'</b></p>':''}`);
 el.querySelector('.fila').innerHTML=lista.map(i=>`<button data-l="sel:${i.id}" class="${i.id===sel?'on':''}"><img data-tipo="${i.tipo}" alt=""><span>${i.meu?'✔ ':''}${i.nome}</span></button>`).join('');
 mostrar(it);lista.forEach(i=>foto(i.tipo,el.querySelector(`img[data-tipo="${i.tipo}"]`)))}
function quadro(t){if(!aberta)return;requestAnimationFrame(quadro);const dt=Math.min(.1,(t-antes)/1000||0);antes=t;
 if(cv.clientWidth&&(cv._w!==cv.clientWidth||cv._h!==cv.clientHeight)){cv._w=cv.clientWidth;cv._h=cv.clientHeight;const it=op.itens().find(i=>i.id===sel);tamanho();if(it)mostrar(it)}
 if(arrasto===null)giro+=dt*.45;palco.rotation.y=giro;ren.render(cena,cam)}
function abrir(o){op=o;try{if(!el)montar()}catch(e){console.error(e);el&&el.remove();el=null;return false}
 aberta=true;el.style.display='flex';sel=o.sel||null;const it=sel&&o.itens().find(i=>i.id===sel);aba=it?it.aba:'carros';cv._w=0;pintar();requestAnimationFrame(quadro);return true}
function fechar(){aberta=false;vez++;el.style.display='none'}
return{abrir,fechar,ativa:()=>aberta};
})();
