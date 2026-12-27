/* Sons do jogo: cliques, um motor para cada veículo, ré, implemento, batida, engate e trânsito. Só arquivos gravados. */
const Som=(()=>{
const AC=window.AudioContext||window.webkitAudioContext,vol={motor:.7,efeitos:.8};
let ctx=null,mudo=false;const buf={},ped={},lacos={},reserva={};
try{const s=JSON.parse(localStorage.getItem('safra-volumes')||'{}');for(const k in vol)if(s[k]!==undefined)vol[k]=s[k]}catch(e){}
function ligar(){if(!ctx&&AC)ctx=new AC();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}
function carregar(n){if(!ped[n])ped[n]=fetch(`audio/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))).then(b=>buf[n]=b).catch(()=>{reserva[n]=true});return ped[n]}
function toca(n,v=1,grupo='efeitos'){if(mudo)return;const c=ligar(),g=v*vol[grupo];if(g<=0)return;
 const simples=()=>{const a=new Audio(`audio/${n}.mp3`);a.volume=Math.min(1,g);a.play().catch(()=>{})};
 if(!c||reserva[n])return simples();
 const tocar=()=>{if(!buf[n])return simples();const s=c.createBufferSource(),gn=c.createGain();s.buffer=buf[n];gn.gain.value=g;s.connect(gn).connect(c.destination);s.start()};
 buf[n]?tocar():carregar(n).then(tocar)}
/* som contínuo: chame a cada quadro com o volume e a rotação desejados; volume 0 desliga */
function laco(id,n,v,rot=1,grupo='motor'){let L=lacos[id];const g=mudo?0:v*vol[grupo];
 if(L&&(L.n!==n||g<=0)){parar(id);L=null}if(g<=0||!n)return;
 const c=ligar();if(!c)return;
 if(!L){if(!buf[n]){if(!reserva[n])carregar(n);return}
  const s=c.createBufferSource(),gn=c.createGain();s.buffer=buf[n];s.loop=true;
  /* o mp3 tem um respiro de silêncio nas pontas: repete só o miolo */
  s.loopStart=.05;s.loopEnd=buf[n].duration-.05;gn.gain.value=0;s.connect(gn).connect(c.destination);s.start(0,.05);L=lacos[id]={n,s,gn}}
 L.gn.gain.setTargetAtTime(g,c.currentTime,.08);L.s.playbackRate.setTargetAtTime(rot,c.currentTime,.12);L.t=performance.now()}
function parar(id){const L=lacos[id];if(!L)return;delete lacos[id];try{L.gn.gain.setTargetAtTime(0,ctx.currentTime,.05);L.s.stop(ctx.currentTime+.25)}catch(e){}}
function parar_tudo(){Object.keys(lacos).forEach(parar)}
/* se quem pediu o som parou de atualizar (tela fechada, jogo em segundo plano), ele se cala */
setInterval(()=>{const a=performance.now();for(const k in lacos)if(a-lacos[k].t>1500)parar(k)},300);
/* motor do veículo: rotação sobe com a velocidade e com o acelerador */
const MOTOR={picape:['motor-picape',1],trator1:['motor-trator',1.12],trator2:['motor-trator',1],trator3:['motor-trator',.86],colheitadeira:['motor-colheitadeira',1],rocadeira:['motor-rocadeira',1],
 picape_t:['motor-picape',.95],picape_4:['motor-picape',.85],picape_l:['motor-picape',1.12],sedan:['motor-carro',1.05],compacto:['motor-carro',1.2],van:['motor-caminhao',1.25],kombi:['motor-carro',.85],buggy:['motor-picape',1.2],caminhao:['motor-caminhao',.9]};
function motor(tipo,forca,volume=1){const m=MOTOR[tipo];if(!m)return parar('motor');const f=Math.max(0,Math.min(1,forca));laco('motor',m[0],(.45+.55*f)*volume,m[1]*(.82+.6*f))}
/* clique em qualquer botão do jogo */
addEventListener('pointerdown',()=>{ligar();if(ctx)['clique','engate','batida','batidinha'].forEach(carregar)},{once:true,capture:true});
addEventListener('click',e=>{const b=!(e.target.closest&&e.target.closest('[data-e="buzina"]'))&&e.target.closest&&e.target.closest('button,a,[role=button],summary,label,select,input[type=checkbox]');if(b&&!b.closest('.pad,[data-mudo]')&&!b.classList.contains('pad'))toca('clique',.8)},true);
return{toca,laco,parar,parar_tudo,motor,MOTOR,vol,
 set mudo(v){mudo=!!v;if(mudo)parar_tudo()},get mudo(){return mudo},
 ativos:()=>Object.keys(lacos).map(k=>k+':'+lacos[k].n)};
})();
