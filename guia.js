/* Passo a passo para iniciantes: do primeiro lote até a primeira venda. Mostra o que fazer e acende o botão certo. */
(()=>{
const CHAVE='safra-guia';
const ler=()=>{try{return JSON.parse(localStorage.getItem(CHAVE))||{}}catch(e){return{}}};
let G=ler(),pequeno=false,ultimo='';
const gravar=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(G))}catch(e){}};
const css=document.createElement('style');
css.textContent=`.fguia{position:absolute;z-index:3;left:8px;bottom:64px;width:min(330px,calc(100% - 16px));background:#123522f5;border:2px solid #5fd18a;border-radius:14px;padding:10px 12px;color:#fff;font-size:14px;line-height:1.35;max-height:45%;overflow:auto}
.fguia b{display:block;margin-bottom:4px}.fguia p{margin:4px 0 8px}.fguia button,.fdica button{font:inherit;font-size:13px;color:#fff;background:#1e5c39;border:1px solid #5fd18a;border-radius:9px;padding:6px 10px;margin:0 6px 0 0;cursor:pointer}
.fguia.min p,.fguia.min .g2{display:none}.fguia.min b{margin:0}
.fdica{background:#123522;border:2px solid #5fd18a;border-radius:12px;padding:8px 10px;margin:0 0 10px;font-size:14px}
@keyframes guiapisca{50%{box-shadow:0 0 0 7px #ffd23f55}}
#faz .guiaaqui{outline:3px solid #ffd23f!important;outline-offset:1px;animation:guiapisca 1s infinite}
@media(min-width:701px){.fguia.volante{left:50%;transform:translateX(-50%);bottom:14px}}
@media(max-width:700px){.fguia{bottom:auto;font-size:13px;width:calc(100% - 16px);max-height:30%}}`;
document.head.append(css);

/* qual é o passo agora: {n, titulo, texto, alvos (botões que acendem), ir (lote a abrir)} */
function passo(S){
 const meus=Object.keys(S.lotes);
 if(!meus.length)return{n:1,t:'Compre seu primeiro lote',x:'Comece pelo <b style="display:inline">Quintal do Choró</b> (1 ha), o mais barato. Toque em <i>Levar até lá</i> e depois em <i>Comprar</i>.',a:['[data-a="comprar"]'],ir:'sede0'};
 /* o guia fala do lote que está na tela; fora de um lote, do último visto */
 const tela=Fazenda.naTela();if(S.lotes[tela])G.lote=tela;
 const id=S.lotes[G.lote]?G.lote:meus[0];G.lote=id;
 const s=S.lotes[id],colheu=S.hist.length>(G.ini||0),job=S.jobs.find(j=>j.l===id);
 const P=(n,t,x,a)=>({n,t,x,a,ir:id});
 if(job)return P(job.op.startsWith('colher')?9:job.op.startsWith('plantar')?6:0,'Serviço em andamento','O ajudante está trabalhando. Espere terminar (ou toque em ⏩). Se quiser dirigir você mesmo, toque em <i>🕹️ Eu dirijo</i>.',['[data-a="vel4"]']);
 if(colheu){const tem=Object.values(S.silo).some(v=>v>=.05);
  return tem?P(10,'Venda a colheita','Abra <i>🌽 Silo e mercado</i> e toque em <i>Transportadora</i>. Para ganhar o preço cheio, leve a carga pela estrada.',['[data-a="silo"]','[data-a^="venderg:"]']):{n:11,fim:true,t:'Parabéns, primeira safra concluída!',x:'Agora você já sabe o ciclo: preparar, plantar, cuidar, colher e vender. Depois do milho, mandioca ou cana, lembre de arar antes de plantar de novo.',a:[]}}
 if(!s.cult){
  if(!s.analise)return P(2,'Faça a análise de solo','Ela mostra a acidez (pH) e os nutrientes da terra. Toque em <i>Análise de solo</i>.',['[data-a="analise"]']);
  if(s.pedra)return P(3,'Cate as pedras','Na garagem, escolha o trator de classe 2 e toque na <i>Catadora de pedras</i>.',['[data-a="garagem"]','[data-a="tsel:2"]','[data-op="pedra"]']);
  if(!s.calcado&&s.ph<6.8)return P(3,'Corrija a acidez com calcário','Vá à garagem, toque em <i>Distribuidor de calcário</i> e em <i>Usar</i> na Calagem.',['[data-a="garagem"]','[data-a="carga:calc"]','[data-op="calc"]']);
  if(s.solo==='bruto')return P(4,'Are a terra','Na garagem, toque em <i>Arado de discos</i>. O aluguel já está no preço.',['[data-a="garagem"]','[data-op="arar"]']);
  if(s.solo==='arado')return P(5,'Passe a grade','A grade quebra os torrões e deixa a terra pronta. Na garagem, toque em <i>Grade aradora</i>.',['[data-a="garagem"]','[data-op="grade"]']);
  return P(6,'Plante feijão-de-corda','Na garagem, escolha primeiro o <i>Trator médio</i> (a plantadeira pede classe 2), depois <i>Plantadeira</i> e <i>Feijão-de-corda</i>, que colhe rápido.',['[data-a="garagem"]','[data-a="tsel:2"]:not(.on)','[data-a="plantar"]','[data-op="plantar:feijao"]'])}
 if(s.prog>=1)return P(9,'Hora de colher!','Vá à garagem e toque na <i>Colheitadeira</i>. Se estiver chovendo ou em carência de defensivo, espere.',['[data-a="garagem"]','[data-op^="colher:"]']);
 if(!(s.adubos>0)&&s.prog<.6)return P(7,'Adube a lavoura','A adubação aumenta a safra. Na garagem, toque em <i>Adubadora a lanço</i>.',['[data-a="garagem"]','[data-op="adubar"]']);
 if(s.praga){const inset=/inset|Pulg|Lagarta|caro|Broca/i.test(s.praga);return P(8,'Apareceu praga: '+s.praga,'Na garagem, toque no <i>Pulverizador</i> e escolha o '+(inset?'<i>Inseticida</i>':'<i>Fungicida</i>')+'.',['[data-a="garagem"]','[data-a="carga:pulv"]',`[data-op="${inset?'inset':'fung'}"]`])}
 if(s.mato>35)return P(8,'Controle o mato',s.mato<=65?'Na garagem, toque na <i>Capinadeira mecânica</i>.':'O mato está grande: na garagem, use o <i>Pulverizador</i> com <i>Herbicida</i>.',s.mato<=65?['[data-a="garagem"]','[data-op="capinar"]']:['[data-a="garagem"]','[data-a="carga:pulv"]','[data-op="herb"]']);
 return P(8,'Deixe a lavoura crescer',`Crescimento: ${Math.round(s.prog*100)}%. Toque em ⏩ para o tempo passar e fique de olho em mato e praga.`,['[data-a="vel4"]']);
}

function tirar(f){f.querySelectorAll('.guiaaqui').forEach(e=>e.classList.remove('guiaaqui'))}
function atualizar(){
 const f=document.getElementById('faz');if(!f||!window.Fazenda)return;
 const S=Fazenda.estado();let card=f.querySelector('.fguia');
 const fora=!S||G.off||!f.getClientRects().length||(typeof Estrada!=='undefined'&&Estrada.ativa())||(typeof Loja!=='undefined'&&Loja.ativa());
 const mod=f.querySelector('.fmod'),cx=f.querySelector('.fcx'),aberto=mod&&mod.style.display==='grid';
 /* botão para refazer o guia, dentro da Ajuda */
 if(aberto&&/Como jogar/.test(cx.querySelector('h3')?.textContent||'')&&!cx.querySelector('.grefaz')){const b=document.createElement('button');b.type='button';b.className='grefaz';b.textContent='🧭 Passo a passo para iniciantes';
  b.onclick=()=>{G={ini:Fazenda.estado().hist.length};gravar();pequeno=false;mod.style.display='none'};cx.querySelector('h3').after(b)}
 if(S&&G.ini===undefined&&!G.off){G.ini=0;if(S.hist.length){G.off=true}gravar()}
 if(fora){card?.remove();tirar(f);return}
 const dirige=f.classList.contains('fdir');
 const p=dirige?{n:0,t:'Você está no volante',x:'Toque em <i>🧑‍🌾 Chamar ajudante</i> para ele fazer o serviço. Para dirigir você mesmo: <i>Abaixar máquina</i> e use as setas até cobrir todo o talhão.',a:['[data-c="ajud"]']}:passo(S);
 tirar(f);let primeiro=null;for(const sel of p.a)(aberto&&sel==='[data-a="garagem"]'?[]:(aberto?mod:f).querySelectorAll(sel)).forEach(e=>{if(!e.disabled){e.classList.add('guiaaqui');primeiro=primeiro||e}});
 const chave=p.n+p.t+(aberto?cx.querySelector('h3')?.textContent:'');
 if(aberto){card&&(card.style.display='none');
  if(!cx.querySelector('.fdica')&&/Garagem|plantar|Silo|calcário|Pulverizador/i.test(cx.querySelector('h3')?.textContent||'')){const d=document.createElement('div');d.className='fdica';d.innerHTML=`🧭 <b>${p.t}</b><br>${p.x}`;cx.prepend(d)}
  if(primeiro&&chave!==ultimo){primeiro.scrollIntoView({block:'nearest'});ultimo=chave}return}
 if(!card){card=document.createElement('div');card.className='fguia';f.append(card);card.dataset.h='';
  card.addEventListener('click',e=>{const g=e.target.closest('button')?.dataset.g;if(!g)return;
   if(g==='ir'){const q=passo(Fazenda.estado());if(q.ir)Fazenda.ver(q.ir)}
   else if(g==='min')pequeno=!pequeno;else{G.off=true;gravar()}
   card.dataset.h='';atualizar()})}
 card.style.display='';card.classList.toggle('min',pequeno);card.classList.toggle('volante',dirige);
 card.style.top=matchMedia('(max-width:700px)').matches?f.querySelector('.fbar').offsetHeight+(dirige?190:4)+'px':'';
 const h=`<b>🧭 ${p.n?`Passo ${Math.min(p.n,10)} de 10 · `:''}${p.t}</b>${p.ir&&S.lotes[p.ir]?`<small>📍 ${Fazenda.nome(p.ir)}</small>`:''}<p>${p.x}</p><button data-g="min">${pequeno?'Abrir':'Encolher'}</button><span class="g2">${p.fim?'<button data-g="off">Concluir o guia</button>':`${p.ir?'<button data-g="ir">Levar até lá</button>':''}<button data-g="off">Pular o guia</button>`}</span>`;
 if(card.dataset.h!==h){card.innerHTML=h;card.dataset.h=h}
}
setInterval(atualizar,400);
})();
