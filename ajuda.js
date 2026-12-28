/* Ajudante de dúvidas (responde pela lista abaixo, sem internet) e botão de instalar o app. */
(()=>{
/* [pergunta para os botões, palavras-chave, resposta] */
const P=[
['Como começo a jogar?','comecar começo inicio iniciar jogar como primeiro','Toque num distrito, depois em 🚜 Fazendas. O guia verde mostra o passo a passo: compre um lote pequeno, faça a análise de solo, prepare, plante, colha e venda.'],
['Como compro animais?','animal animais vaca boi galinha porco cabra carneiro ovelha bufalo cavalo peixe tilapia abelha criar criador criadouro curral comprar','Na fazenda, toque em 🐄 Animais no menu de baixo. Primeiro construa o local (curral, galinheiro, chiqueiro…) e depois toque em Comprar. O barato para começar é o galinheiro (R$ 8.000) ou o apiário (R$ 6.000).'],
['Como compro terra?','terra lote talhao terreno fazenda comprar','Toque em 🗺️ Terras, escolha o distrito e o lote. Ou toque direto no terreno na vista 🛩️ Aérea.'],
['Como planto?','plantar plantio semente solo arar gradear preparar','Abra o lote, faça a análise de solo e vá à garagem. Are ou gradeie e depois escolha a plantadeira e a semente.'],
['Como colho?','colher colheita safra colheitadeira','Quando a lavoura estiver pronta, abra o lote, vá à garagem e escolha a colhedora. Toque em 🕹️ Eu dirijo ou deixe o ajudante fazer.'],
['Como corto o eucalipto?','eucalipto arvore madeira toras cortar floresta serraria','O eucalipto é cortado pela colhedora florestal, uma árvore por vez. Depois leve as toras ao pátio com o caminhão toreiro e venda ou serre em 🌽 Silo e mercado.'],
['Onde vendo a safra?','vender venda silo mercado preco dinheiro porto cooperativa','Em 🌽 Silo e mercado. Levando a carga ao Mercado de Beberibe, ao Porto de Parajuru ou à Cooperativa do Itapeim, você recebe o preço do local.'],
['Estou sem dinheiro, e agora?','sem dinheiro saldo pobre emprestimo banco ganhar','Faça serviços para os vizinhos em 🤝 Serviços, cumpra 🏅 Missões, venda o que está no estoque ou veja o 🏦 Banco.'],
['Como compro máquinas?','maquina trator caminhonete veiculo loja concessionaria alugar','Toque em 🏬 Concessionária. Escolha o tipo, veja a ficha e toque em Comprar.'],
['Como dirijo?','dirigir controle teclas volante estrada acelerar','Toque em 🕹️ Eu dirijo. No computador: setas ou W A S D; V baixa o implemento; C troca a câmera; H chama o ajudante. No celular, use os botões da tela.'],
['O jogo fica salvo?','salvar salvo guardar perdi progresso outro celular computador','Fica salvo só neste navegador. Para levar a outro aparelho: ❓ Ajuda → 💾 Guardar ou levar o jogo.'],
['Como instalo o app?','app aplicativo baixar instalar celular download','Toque em ⬇️ Baixar app na tela do planeta. No iPhone, use Compartilhar → Adicionar à Tela de Início.'],
['Como volto ao planeta?','voltar planeta sair mapa distrito','Toque em ← Planeta, no alto da tela.']];
const limpo=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function responder(q){const w=limpo(q).split(/[^a-z0-9]+/).filter(x=>x.length>2&&!/^(como|onde|que|para|uma|meu|minha|faco|posso|quero)$/.test(x));let melhor=null,n=0;
 for(const p of P){const chaves=limpo(p[1]).split(' ');const s=w.reduce((t,x)=>t+(chaves.some(c=>c===x||x.length>3&&c.startsWith(x.slice(0,5)))?1:0),0);if(s>n){n=s;melhor=p}}
 return melhor?melhor[2]:'Ainda não sei responder isso. Toque numa das perguntas abaixo ou tente com outras palavras, como “animais”, “plantar” ou “vender”.'}
const cx=document.createElement('div');cx.id='duvidas';cx.hidden=true;
cx.innerHTML='<header><b>🤖 Ajudante de dúvidas</b><button type="button" data-x>✕</button></header><div class="falas" role="log" aria-live="polite"></div><div class="chips"></div><form><input placeholder="Escreva sua dúvida" aria-label="Sua dúvida" maxlength="120"><button>Enviar</button></form>';
document.body.append(cx);
const falas=cx.querySelector('.falas'),chips=cx.querySelector('.chips'),entrada=cx.querySelector('input');
const diz=(t,eu)=>{const p=document.createElement('p');p.className=eu?'eu':'';p.textContent=t;falas.append(p);falas.scrollTop=falas.scrollHeight};
for(const[t,,r]of P){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{diz(t,true);diz(r)};chips.append(b)}
diz('Olá! Pergunte sobre o jogo.');
cx.querySelector('[data-x]').onclick=()=>cx.hidden=true;
cx.querySelector('form').onsubmit=e=>{e.preventDefault();const q=entrada.value.trim();if(!q)return;diz(q,true);diz(responder(q));entrada.value=''};
/* as teclas digitadas aqui não podem dirigir a máquina */
for(const ev of['keydown','keyup'])cx.addEventListener(ev,e=>{e.stopPropagation();if(e.key==='Escape')cx.hidden=true});
window.Duvidas={abrir(){cx.hidden=!cx.hidden;if(!cx.hidden&&matchMedia('(hover:hover)').matches)entrada.focus()}};
const robo=document.createElement('button');robo.id='bDuvidas';robo.type='button';robo.textContent='🤖 Dúvidas';robo.onclick=Duvidas.abrir;document.body.append(robo);

/* ---------- instalar ---------- */
const bt=document.getElementById('bApp');let pedido=null;
if(matchMedia('(display-mode: standalone)').matches)bt.hidden=true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e});
addEventListener('appinstalled',()=>bt.hidden=true);
bt.onclick=async()=>{if(pedido){pedido.prompt();await pedido.userChoice;pedido=null;return}
 cx.hidden=false;diz(/iphone|ipad|ipod/i.test(navigator.userAgent)?'Para instalar no iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.':'Para instalar: abra o menu do navegador (⋮) e toque em “Instalar app” ou “Adicionar à tela inicial”. No Chrome do computador, há um ícone de instalar na barra de endereço.')};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
