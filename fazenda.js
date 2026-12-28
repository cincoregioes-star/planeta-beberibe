/* Safra Beberibe: modo fazenda. Valores, lotes e preços são fictícios, para o jogo. */
(()=>{
const R=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
const rnd=(a,b)=>a+Math.random()*(b-a), lim=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const CHUVA=[.3,.55,.7,.75,.55,.3,.12,.04,.02,.02,.04,.12];
const SOLOS={arenoso:{n:'Arenoso',seca:1.35},misto:{n:'Franco (misto)',seca:1},argiloso:{n:'Argiloso',seca:.75}};
/* tratores: classe 1,2,3 */
const TRATORES={1:{m:1,n:'Trator familiar',preco:90000},2:{m:2,n:'Trator médio cabinado',preco:220000},3:{m:3,n:'Trator grande rodagem dupla',preco:480000}};
/* preco=compra do implemento; alug=R$/ha (inclui operador e trator); trator=classe mínima; vel=ha por dia; L=diesel por ha */
const MAQ={
 arado:{m:4,n:'Arado de discos',preco:28000,alug:260,trator:1,vel:6,L:22},
 grade:{m:5,n:'Grade aradora',preco:35000,alug:190,trator:1,vel:10,L:12},
 calc:{m:6,n:'Distribuidor de calcário',preco:30000,alug:110,trator:1,vel:20,L:5},
 sub:{m:7,n:'Subsolador',preco:25000,alug:210,trator:2,vel:8,L:18},
 plant:{m:8,n:'Semeadora adubadora de precisão',preco:140000,alug:240,trator:2,vel:14,L:9},
 adub:{m:9,n:'Adubadora a lanço',preco:22000,alug:80,trator:1,vel:30,L:3},
 pulv:{m:10,n:'Pulverizador autopropelido',preco:320000,alug:90,trator:0,vel:45,L:2},
 colG:{m:11,n:'Colheitadeira de grãos grande',preco:950000,alug:520,trator:0,vel:25,L:18},
 colM:{m:12,n:'Colheitadeira de grãos média',preco:520000,alug:450,trator:0,vel:12,L:15},
 colA:{m:13,n:'Colheitadeira de arroz de esteiras',preco:680000,alug:560,trator:0,vel:10,L:20},
 colC:{m:14,n:'Colhedora de cana',preco:1200000,alug:1400,trator:0,vel:9,L:40},
 colMd:{m:15,n:'Colhedora de mandioca',preco:85000,alug:700,trator:2,vel:4,L:25},
 plantMd:{m:16,n:'Plantadeira de mandioca',preco:45000,alug:300,trator:1,vel:5,L:10},
 carreta:{m:17,n:'Carreta transbordo',preco:60000,alug:150,trator:1,vel:15,L:6},
 caminhao:{m:18,n:'Caminhão graneleiro',preco:380000,alug:0,trator:0,vel:0,L:0},
 enfard:{m:19,n:'Enfardadeira',preco:110000,alug:220,trator:2,vel:10,L:8},
 pedra:{m:20,n:'Catadora de pedras',preco:48000,alug:300,trator:2,vel:5,L:14},
 roca:{m:21,n:'Roçadeira',preco:12000,alug:120,trator:1,vel:10,L:8},
 irrig:{m:22,n:'Carretel de irrigação',preco:75000,alug:180,trator:0,vel:30,L:12},
 rolo:{m:23,n:'Rolo compactador',preco:18000,alug:90,trator:1,vel:14,L:6},
 tritur:{m:24,n:'Triturador de palha',preco:45000,alug:150,trator:1,vel:10,L:9},
 capin:{m:25,n:'Capinadeira mecânica',preco:26000,alug:130,trator:1,vel:9,L:7},
 colF:{m:26,n:'Colhedora florestal (harvester)',preco:850000,alug:900,trator:0,vel:5,L:35},
 toreiro:{m:27,n:'Caminhão toreiro',preco:420000,alug:260,trator:0,vel:12,L:14}};
/* dias até colher, t/ha, R$/t, pH ideal, água ideal, semente R$/ha */
const CULT={
 milho:{n:'Milho',dias:120,t:6,preco:1500,ph:6,agua:55,sem:900,col:['colM','colG'],plant:'plant',img:['p-milho1','p-milho2'],silo:1,praga:['Lagarta-do-cartucho','inseticida']},
 feijao:{n:'Feijão-de-corda',dias:80,t:1.3,preco:6500,ph:5.8,agua:45,sem:450,col:['colM','colG'],plant:'plant',img:['p-feijao1','p-feijao2'],silo:1,praga:['Pulgão','inseticida']},
 arroz:{n:'Arroz irrigado',dias:130,t:6.5,preco:1800,ph:5.8,agua:80,sem:700,col:['colA'],plant:'plant',img:['p-arroz1','p-arroz2'],silo:1,praga:['Brusone (fungo)','fungicida']},
 mandioca:{n:'Mandioca',dias:300,t:18,preco:620,ph:5.5,agua:35,sem:1100,col:['colMd'],plant:'plantMd',img:['p-mandioca1','p-mandioca2'],praga:['Ácaro-verde','inseticida']},
 melancia:{n:'Melancia',dias:75,t:28,preco:850,ph:6.2,agua:60,sem:2600,col:['carreta'],plant:'plant',img:['p-melancia1','p-melancia2'],praga:['Oídio (fungo)','fungicida']},
 cana:{n:'Cana-de-açúcar',dias:360,t:70,preco:260,ph:5.8,agua:60,sem:3800,col:['colC'],plant:'plant',img:['p-cana1','p-cana2'],soca:1,praga:['Broca-da-cana','inseticida']},
 caju:{n:'Caju (cajueiro-anão)',dias:420,t:1.6,preco:7500,ph:5.3,agua:30,sem:2200,col:['carreta'],plant:'plant',img:['p-caju','p-caju'],perene:1,praga:['Antracnose (fungo)','fungicida']},
 coco:{n:'Coqueiro-anão',dias:720,t:14,preco:900,ph:5.8,agua:55,sem:3500,col:['carreta'],plant:'plant',img:['p-coco','p-coco'],perene:1,praga:['Broca-do-olho','inseticida']},
 eucalipto:{n:'Eucalipto',dias:900,t:150,preco:170,ph:5.5,agua:40,sem:4200,col:['colF'],plant:null,img:['p-eucalipto1','p-eucalipto2'],toras:1,praga:['Formiga-cortadeira','inseticida']}};
/* [nome,ha,solo,água,fator de preço] */
const D=DISTRITOS;
const BASE={sede:[18000,'arenoso'],sucatinga:[14000,'arenoso'],parajuru:[15000,'misto'],paripueira:[12000,'arenoso'],itapeim:[10000,'argiloso'],serra:[8000,'misto'],forquilha:[9000,'argiloso']};
const NOMES={sede:['Quintal do Choró','Sítio Uruanda','Roça do Lucas','Várzea das Falésias','Fazenda Morro Branco','Fazenda Sede Grande'],
 sucatinga:['Chão do Jangadeiro','Sítio Mamoeiro','Roça da Penha','Várzea do Uruaú','Fazenda Barra','Fazenda Lagoa Grande'],
 parajuru:['Quintal da Barrinha','Sítio Navegantes','Roça dos Ventos','Várzea do Pirangi','Fazenda Parajuru','Fazenda Catavento'],
 paripueira:['Quintal do Pesqueiro','Sítio Canto Verde','Roça das Dunas','Várzea da Lagoa','Fazenda Paripueira','Fazenda Carnaubal'],
 itapeim:['Quintal do Cruzeiro','Sítio São Sebastião','Roça do Vale','Várzea Verde','Fazenda Itapeim','Fazenda Rio Pirangi'],
 serra:['Quintal da Pedra','Sítio do Félix','Roça da Serra','Baixio do Açude','Fazenda Mandacaru','Fazenda Sertão Alto'],
 forquilha:['Quintal da Forquilha','Sítio Encruzilhada','Roça do Caju','Várzea Funda','Fazenda Cajueiral','Fazenda Três Caminhos']};
const HA=[[1,2,4,12,30,80],[1,3,5,10,25,70],[2,3,4,15,35,90],[1,2,5,12,28,60],[2,3,5,15,40,100],[3,4,6,20,45,120],[2,3,5,18,36,95]];
const LOTES=[];D.forEach((d,i)=>HA[i].forEach((ha,j)=>{const[p,solo]=BASE[d.id];
 LOTES.push({id:d.id+j,d:d.id,n:NOMES[d.id][j],ha,solo:j==3?'argiloso':solo,agua:j==3?'lagoa/várzea':j%2?'poço':'só chuva',preco:Math.round(ha*p*(j==3?1.2:1)/500)*500,
 ph0:+(4.6+((i*7+j*3)%9)/10).toFixed(1),n0:25+((i*11+j*13)%30),pedra:(i>=4&&j%2==0)||j==5})}));

/* ---------- estado ---------- */
const CHAVE='safra-beberibe-1';
const novo=()=>({v:1,dia:0,din:250000,divida:0,lotes:{},frota:{},trat:{},func:0,silo:{},capSilo:200,precos:{},epi:false,hist:[],jobs:[],msg:[]});
let S;try{S=JSON.parse(localStorage.getItem(CHAVE))}catch(e){}
if(!S||S.v!==1)S=novo();
const salvar=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch(e){}};
for(const k in CULT)S.precos[k]??=CULT[k].preco;
/* jogos salvos com o caminhão antigo da concessionária */
const migrar=()=>{if(S.carros&&S.carros.caminhao!==undefined){S.frota.caminhao??=100;delete S.carros.caminhao;salvar()}};
migrar();
const PLAT={graos:{n:'Plataforma de grãos (feijão)',preco:60000},milho:{n:'Plataforma de milho',preco:85000},arroz:{n:'Plataforma de arroz',preco:70000}};
const PLAT_DE={milho:'milho',feijao:'graos',arroz:'arroz'};
const ESTEIRA=90000;
/* quem já tinha colheitadeira de uma versão anterior recebe as plataformas que ela usava */
const completar=()=>{S.patio??=0;if(!S.plat){S.plat={};if(S.frota.colM!==undefined||S.frota.colG!==undefined)S.plat.graos=S.plat.milho=true;if(S.frota.colA!==undefined)S.plat.arroz=true}
 S.esteira??={};S.prev??=[];S.seguro??=false;S.hprec??={};if(S.tabela!==2){for(const k of['milho','feijao','arroz','cana','caju'])if(S.precos?.[k])S.precos[k]=Math.max(S.precos[k],CULT[k].preco);S.tabela=2}S.contr??=null};
completar();
const sorteio=dia=>{const c=Math.random()<CHUVA[Math.floor(dia/30)%12];return c?(Math.random()<.08?2:1):0};
const prever=()=>{while(S.prev.length<6)S.prev.push(sorteio(S.dia+1+S.prev.length))};
prever();
const data=()=>{const d=S.dia,m=Math.floor(d/30)%12;return{m,d:d%30+1,a:2027+Math.floor(d/360)}};
const aviso=t=>{S.msg.unshift(`${data().d}/${MESES[data().m]}: ${t}`);S.msg.length=Math.min(S.msg.length,30);toast(t)};
const lote=id=>LOTES.find(l=>l.id===id);
const criar=l=>({solo:'bruto',ph:l.ph0,N:l.n0,P:l.n0-5,K:l.n0+5,um:40,mato:55,pedra:l.pedra,compact:true,mo:2,analise:false,cult:null,prog:0,saude:100,praga:null,carencia:0,soma:0,dias:0,custo:l.preco*0,maduro:0});

/* ---------- operações ---------- */
const OPS={
 rolar:{n:'Passar o rolo (assentar a semente)',maq:'rolo',pode:s=>s.cult&&s.prog<.1&&!s.rolado,fim:s=>{s.rolado=true;s.miudas=false}},
 triturar:{n:'Triturar a palha (cobertura do solo)',maq:'tritur',pode:s=>!s.cult&&s.solo==='palhada'&&!s.triturado,fim:s=>{s.triturado=true;s.coberto=true;s.mo=Math.min(5,s.mo+.25);s.mato=Math.min(s.mato,8)}},
 capinar:{n:'Capina mecânica (entre as linhas)',maq:'capin',pode:s=>s.cult&&s.mato>10&&s.mato<=65&&!CULT[s.cult].perene,fim:s=>{s.mato=8}},
 toras:{n:'Carregar e levar as toras ao pátio',maq:'toreiro',pode:s=>s.toras>0,fim:(s,l)=>{S.patio=(S.patio||0)+s.toras;aviso(`${l.n}: ${s.toras.toFixed(0)} t de toras no pátio. Venda ou serre em Silo e mercado.`);s.toras=0}},
 pedra:{n:'Catar pedras',maq:'pedra',pode:s=>(s.pedra||s.miudas)&&!s.cult,fim:s=>{s.pedra=false;s.miudas=false;Som.toca('pedras')}},
 roca:{n:'Roçar o mato',maq:'roca',pode:s=>s.mato>15&&!s.cult,fim:s=>{s.mato=12}},
 sub:{n:'Subsolar (descompactar)',maq:'sub',pode:s=>(s.compact||s.precisaArar)&&!s.cult&&!s.pedra,fim:s=>{s.compact=false;s.precisaArar=false}},
 calc:{n:'Calagem (calcário)',maq:'calc',ins:420,pode:s=>s.ph<6.8||(s.semCalc||0)>=3,fim:s=>{s.ph=Math.min(7,+(s.ph+.6).toFixed(1));s.calcado=true;s.semCalc=0}},
 gesso:{n:'Gessagem',maq:'calc',ins:260,pode:s=>!s.gesso,fim:s=>{s.gesso=true}},
 arar:{n:'Arar',maq:'arado',pode:s=>!s.cult&&!s.toras&&!s.pedra&&(s.solo!=='arado'||s.precisaArar),fim:s=>{s.solo='arado';s.precisaArar=false;pedrinhas(s,.3);s.mato=3;s.mo=Math.max(0,s.mo-.25)}},
 grade:{n:'Gradear',maq:'grade',pode:s=>!s.cult&&!s.toras&&!s.pedra&&s.solo!=='gradeado',fim:s=>{s.solo='gradeado';pedrinhas(s,.12);s.mato=Math.min(s.mato,5)}},
 adubar:{n:'Adubar (NPK)',maq:'adub',ins:950,pode:s=>(s.adubos||0)<2,fim:s=>{s.adubos=(s.adubos||0)+1;s.N=lim(s.N+30);s.P=lim(s.P+25);s.K=lim(s.K+25)}},
 organ:{n:'Adubo orgânico (esterco)',maq:'calc',ins:600,pode:s=>(s.adubos||0)<2,fim:s=>{s.adubos=(s.adubos||0)+1;s.N=lim(s.N+12);s.K=lim(s.K+8);s.mo=Math.min(5,s.mo+.6)}},
 herb:{n:'Herbicida (mato)',maq:'pulv',ins:190,car:15,pode:s=>s.mato>10,fim:s=>{s.mato=3}},
 inset:{n:'Inseticida (inseto/ácaro)',maq:'pulv',ins:170,car:14,tipo:'inseticida',pode:s=>s.cult},
 fung:{n:'Fungicida (doença)',maq:'pulv',ins:210,car:14,tipo:'fungicida',pode:s=>s.cult},
 bio:{n:'Controle biológico',maq:'pulv',ins:260,car:0,pode:s=>s.cult&&s.praga,fim:s=>{if(Math.random()<.7){s.praga=null;s.protegido=120}else aviso('O controle biológico não bastou, repita.')}},
 capina:{n:'Capina manual (sem veneno)',maq:null,ins:320,vel:4,pode:s=>s.mato>10,fim:s=>{s.mato=8}},
 irrig:{n:'Irrigar',maq:'irrig',ins:60,pode:(s,l)=>l.agua!=='só chuva',fim:s=>{s.um=lim(s.um+35)}},
 enfardar:{n:'Enfardar a palha (vender)',maq:'enfard',pode:s=>!s.cult&&s.solo==='palhada',fim:(s,l)=>{const v=l.ha*260;S.din+=v;s.solo='bruto';aviso('Fardos vendidos por '+R(v))}}};
OPS.inset.fim=OPS.fung.fim=null;
function opPlantar(k){const c=CULT[k];return{n:'Plantar '+c.n,maq:c.plant,ins:c.sem,cult:k,
 fim:(s,l)=>{s.foraEpoca=!CULT[k].perene&&l?.agua==='só chuva'&&!naEpoca(data().m);if(s.foraEpoca)aviso(`${l.n}: plantio fora de época (janeiro a maio) em terra de sequeiro. A safra vai render menos.`);s.direto=s.solo==='palhada';if(s.direto){s.mo=Math.min(5,s.mo+.3);s.mato=Math.min(100,s.mato+12)}s.semArar=!!s.precisaArar;s.cult=k;s.rolado=false;s.triturado=false;s.prog=0;s.soma=0;s.dias=0;s.maduro=0;s.saude=100;s.praga=null;s.solo='plantado';
  }}}
const opColher=c=>({n:'Colher '+CULT[c].n,maq:CULT[c].col[0],colher:c});
const pedrinhas=(s,p)=>{if(!s.miudas&&Math.random()<p){s.miudas=true;aviso('Apareceram pedras miúdas: passe o rolo depois de plantar ou cate antes. Elas gastam as máquinas.')}};
/* o mato cresce em 3 fases, como nos simuladores: quanto maior, mais rouba da safra */
const faseMato=m=>m<=10?0:m<=35?1:m<=65?2:3, MATOS=['limpo','mato pequeno','mato médio','mato grande'];
const naEpoca=m=>m<=4;
const getOp=(j)=>j.op.startsWith('plantar:')?opPlantar(j.op.slice(8)):j.op.startsWith('colher:')?opColher(j.op.slice(7)):OPS[j.op];

/* alugar ou usar a própria */
function custo(l,op,proprio){const M=op.maq&&MAQ[op.maq];let c=(op.ins||0)*l.ha;
 if(M)c+=proprio?M.L*l.ha*6.3:M.alug*l.ha; return Math.round(c)}
function maqPropria(op,t){if(!op.maq)return false;const ids=op.colher?CULT[op.colher].col:[op.maq];
 if(op.colher&&PLAT_DE[op.colher]&&!S.plat[PLAT_DE[op.colher]])return false;
 for(const id of ids){const M=MAQ[id];if(S.frota[id]!==undefined&&S.frota[id]>5&&(!M.trator||(t?S.trat[t]!==undefined&&+t>=M.trator:Object.keys(S.trat).some(x=>x>=M.trator))))return id}return false}
const capacidade=()=>1+S.func;

/* ---------- garagem: escolher o trator, engatar o implemento e ir trabalhar ---------- */
let tratorSel='1';
if(S.trat[tratorSel]===undefined)tratorSel=Object.keys(S.trat).sort().pop()||'1';
const CARGAS={rolo:['rolar'],tritur:['triturar'],capin:['capinar'],arado:['arar'],grade:['grade'],sub:['sub'],calc:['calc','gesso','organ'],adub:['adubar'],pulv:['herb','inset','fung','bio'],irrig:['irrig'],enfard:['enfardar'],pedra:['pedra'],roca:['roca']};
const MOTIVO={rolo:'só logo depois de plantar',tritur:'só na palhada, depois da colheita',capin:'só com mato pequeno ou médio; mato grande pede herbicida ou capina manual',pedra:'não há pedras, ou o lote está plantado',adub:'já recebeu as 2 adubações desta safra',roca:'sem mato alto, ou o lote está plantado',sub:'só em terra compactada, sem pedras e sem plantio',arar:'só em lote sem plantio, sem pedras e ainda não arado',grade:'só em lote sem plantio, sem pedras e ainda não gradeado',calc:'o pH já está alto',pulv:'não há mato nem cultura para pulverizar',irrig:'este lote depende só da chuva',enfard:'só na palhada, depois da colheita'};
const custoDe=k=>{const l=lote(atualL),op=getOp({op:k}),own=maqPropria(op,tratorSel);return`${R(custo(l,{...op,maq:own||op.maq},!!own))} · ${own?'sua (só diesel)':'aluguel'}`};
function garagem(){const l=lote(atualL),s=S.lotes[l.id];if(!s)return;
 const cartao=(img,nome,sub,acao,motivo)=>`<button ${motivo?'disabled':acao} class="fimp"><img src="faz/m${img}.webp" alt=""><b>${nome}</b><small>${motivo||sub}</small></button>`;
 const tratores=Object.entries(TRATORES).map(([k,t])=>`<button data-a="tsel:${k}" class="fimp ${k===tratorSel?'on':''}"><img src="faz/m${t.m}.webp" alt=""><b>${t.n}</b><small>${S.trat[k]!==undefined?'✔ seu':'alugado'} · classe ${k}</small></button>`).join('');
 const imps=Object.entries(CARGAS).filter(([m])=>m!=='pulv').map(([m,ops])=>{const M=MAQ[m],pode=ops.filter(k=>OPS[k].pode(s,l));
  if(M.trator>+tratorSel)return cartao(M.m,M.n,'',"",'precisa de trator classe '+M.trator+' ou maior');
  return cartao(M.m,M.n,ops.length>1?'escolher a carga':custoDe(ops[0]),ops.length>1?`data-a="carga:${m}"`:`data-op="${ops[0]}"`,pode.length?'':MOTIVO[m])});
 const podePlantar=!s.cult&&!s.toras&&!s.pedra&&(s.solo==='gradeado'||s.solo==='arado'||s.solo==='palhada');
 imps.splice(2,0,cartao(MAQ.plant.m,'Plantadeira','escolher a semente','data-a="plantar"',podePlantar?'':s.toras?'leve as toras antes de plantar':'are ou gradeie antes (ou plante direto na palhada)'));
 let sozinhas='';
 if(s.cult){const k='colher:'+s.cult,M=MAQ[CULT[s.cult].col[0]];sozinhas+=cartao(M.m,M.n,custoDe(k),`data-op="${k}"`,s.prog<1?`${CULT[s.cult].n} ainda está em ${Math.round(s.prog*100)}%`:'')}
 else if(!s.toras)sozinhas+=cartao(MAQ.colG.m,'Colheitadeira','',"",'não há lavoura para colher');
 if(s.toras)sozinhas+=cartao(MAQ.toreiro.m,MAQ.toreiro.n,custoDe('toras'),'data-op="toras"');
 sozinhas+=cartao(MAQ.pulv.m,MAQ.pulv.n,'encher o tanque','data-a="carga:pulv"',CARGAS.pulv.some(k=>OPS[k].pode(s,l))?'':MOTIVO.pulv);
 abrirMod(`<h3>Garagem · ${l.n}</h3><h4>1. Escolha o trator</h4><div class="fgar">${tratores}</div><h4>2. Engate o implemento e vá para o talhão</h4><div class="fgar">${imps.join('')}</div><h4>Máquinas que andam sozinhas</h4><div class="fgar">${sozinhas}</div>`+
  (OPS.capina.pode(s,l)?`<p><button data-op="capina">Capina manual, sem máquina · ${custoDe('capina')}</button></p>`:''))}
function carga(m){const l=lote(atualL),s=S.lotes[l.id];abrirMod(`<h3>${MAQ[m].n}</h3><small>Escolha o que colocar na máquina.</small><div>`+CARGAS[m].map(k=>{const ok=OPS[k].pode(s,l);return lin(null,OPS[k].n,ok?custoDe(k):'não serve para este lote agora',ok?`<button data-op="${k}">Usar</button>`:'')}).join('')+'</div><p><button data-a="garagem">Voltar à garagem</button></p>')}
function iniciar(lid,opk){const l=lote(lid),s=S.lotes[lid],op=getOp({op:opk});
 if(S.jobs.some(j=>j.l===lid))return toast('Este lote já tem um serviço em andamento.');
 if(S.jobs.length>=capacidade())return toast('Sem operador livre. Contrate funcionários em Máquinas e equipe.');
 if(S.chove&&(op.colher||/^(herb|inset|fung)$/.test(opk)))return toast('Está chovendo: espere o tempo abrir para '+(op.colher?'colher.':'pulverizar.'));
 if(op.colher&&s.carencia>0)return toast(`Carência do defensivo: espere ${Math.ceil(s.carencia)} dia(s) para colher.`);
 const own=maqPropria(op,tratorSel),id=own||op.maq,c=custo(l,{...op,maq:id},!!own);
 if(S.din<c)return Som.toca('erro'),toast('Dinheiro insuficiente. Veja o empréstimo no Banco.');
 S.din-=c;s.custo+=c;
 let vel=id?MAQ[id].vel:(op.vel||4);if(own&&S.frota[own]<30)vel*=.6;if(own&&(tratorSel?tratorSel==='3':Object.keys(S.trat).includes('3')))vel*=1.3;
 S.jobs.push({trator:tratorSel,l:lid,op:opk,maq:id,own:!!own,dur:Math.max(id?4:1,l.ha/vel),t:0});
 if(own){S.frota[own]=Math.max(0,S.frota[own]-Math.min(12,1+l.ha/15)*(s.miudas?2:1))}
 if((opk==='herb'||opk==='inset'||opk==='fung')&&!S.epi){const m=1500;S.din-=m;s.custo+=m;aviso('Aplicação sem EPI: multa de '+R(m)+'. Compre o kit em Máquinas e equipe.')}
 salvar();ver(lid)}
function concluir(j){const l=lote(j.l),s=S.lotes[j.l],op=getOp(j);if(!s)return;
 if(op.colher){if(j.own&&(j.maq==='colM'||j.maq==='colG')&&!S.esteira[j.maq]&&s.um>60){s.compact=true;aviso(`${l.n}: pneu em solo molhado compactou a terra.`)}return colher(l,s,op.colher)}
 if(op.car!==undefined)s.carencia=Math.max(s.carencia,op.car);
 if(op.tipo){if(s.praga&&CULT[s.cult]?.praga[1]===op.tipo){s.praga=null;s.protegido=120;aviso(`${l.n}: praga controlada. Lavoura protegida por 120 dias.`)}else aviso(`${l.n}: produto errado ou sem praga. Só gasto e carência.`)}
 else op.fim(s,l);
 if(!op.cult)aviso(`${l.n}: ${op.n} concluído.`);else aviso(`${l.n}: ${CULT[op.cult].n} plantado.`)}
function fatores(s,c){const media=s.dias?s.soma/s.dias:1;return{
 'Acidez do solo':lim(1-Math.abs(c.ph-s.ph)*.22,.45,1),'Nutrientes (NPK)':lim(.45+(Math.min(s.N,70)+Math.min(s.P,60)+Math.min(s.K,60))/350,0,1),
 'Água':media,'Mato':[1,.95,.88,.78][faseMato(s.mato)],'Calagem em dia':(s.semCalc||0)>=3?.88:1,'Época de plantio':s.foraEpoca?.8:1,'Saúde da planta':s.saude/100,
 'Aração periódica':s.semArar?.85:1,'Palha triturada':s.coberto?1.025:1,'Rotação de culturas':s.ant?(s.ant===s.cult?.9:1.03):1,
 'Preparo do solo':(s.compact?.88:1)*(s.rolado?1.03:1)*(s.gesso?1.04:1)*(1+(s.mo-2)*.03)}}
function colher(l,s,k){const c=CULT[k],f=fatores(s,c);let q=c.t*l.ha;for(const v of Object.values(f))q*=v;
 if(s.maduro>25)q*=Math.max(.4,1-(s.maduro-25)/90);q=+q.toFixed(1);
 let receita=0,txt;
 if(c.toras){s.toras=(s.toras||0)+q;txt='toras no lote: leve com o caminhão toreiro'}
 else if(c.silo){const livre=S.capSilo-Object.values(S.silo).reduce((a,b)=>a+b,0),g=Math.max(0,Math.min(q,livre));S.silo[k]=(S.silo[k]||0)+g;
  if(q>g){receita=(q-g)*S.precos[k]*.85;S.din+=receita}txt=`${g.toFixed(1)} t no silo`+(q>g?` e excedente vendido por ${R(receita)}`:'')}
 else if(Sitio.guarda(k,q)){txt=Sitio.guarda(k,0)}
 else{const frete=S.frota.caminhao!==undefined?1:.9;receita=q*S.precos[k]*frete;S.din+=receita;txt=`vendido por ${R(receita)}`}
 const sem=Object.values(f).reduce((a,b)=>a*b,1);
 if(S.seguro&&sem<.6){const v=Math.round((.7-sem)*c.t*l.ha*S.precos[k]);S.din+=v;aviso(`Seguro da safra pagou ${R(v)} por perda em ${l.n}.`)}
 s.ant=k;s.semCalc=(s.semCalc||0)+1;s.foraEpoca=false;if(s.semCalc===3)aviso(`${l.n}: já são 3 colheitas sem calagem. Aplique calcário para não perder safra.`);s.rolado=false;s.triturado=false;s.coberto=false;s.adubos=0;s.semArar=false;
 S.hist.unshift({lote:l.n,c:c.n,q,custo:Math.round(s.custo),venda:Math.round(receita),f,quando:`${MESES[data().m]}/${data().a}`});S.hist.length=Math.min(S.hist.length,20);
 aviso(`${l.n}: colheita de ${q} t de ${c.n}, ${txt}.`);
 s.N=lim(s.N-28);s.P=lim(s.P-20);s.K=lim(s.K-24);s.ph=+Math.max(4.3,s.ph-.15).toFixed(1);s.gesso=false;s.custo=0;s.soma=0;s.dias=0;s.maduro=0;s.praga=null;
 if(c.perene){s.prog=Math.max(0,1-360/c.dias)}else if(c.soca&&(s.cortes=(s.cortes||0)+1)<4){s.prog=0}else{s.cult=null;s.cortes=0;s.solo='palhada';s.mato=20;if(['milho','mandioca','cana'].includes(k)){s.precisaArar=true;aviso(`${l.n}: depois de ${c.n}, o lote precisa ser arado (ou subsolado) antes do próximo plantio.`)}}
 relatorio(S.hist[0])}

/* ---------- contratos com os vizinhos ---------- */
const VIZ=['Seu Raimundo','Dona Francisca','Seu Zé Airton','Dona Socorro','Seu Chagas','Dona Neide','Seu Valdemar','Dona Lúcia'];
const TIPOS=[['arar','arado','milho',520,190],['plantar','plant','milho',430,120],['plantar','plant','feijao',430,120],['colher','colG','milho',900,330],['colher','colM','feijao',850,300],['colher','colA','arroz',950,340],['rocar','roca','milho',260,80],['enfardar','enfard','milho',300,90],['grade','grade','milho',330,80],['calc','calc','milho',210,40],['pulv','pulv','milho',170,25],['colher','colC','cana',1900,700],['colher','colMd','mandioca',1300,450],['rolar','rolo','milho',150,30],['triturar','tritur','milho',260,75],['capinar','capin','milho',240,60],['colher','colF','eucalipto',3200,1100]];
/* todo mês há um vizinho pedindo cada tipo de serviço */
function ofertas(){const mes=Math.floor(S.dia/30);if(S.contr?.mes===mes&&S.contr.v===2)return S.contr.lista;
 const lista=TIPOS.map(([op,maq,cultura,paga,gasto],i)=>{const ha=Math.round(rnd(3,40));
  return{id:mes+'-'+i,quem:VIZ[Math.floor(Math.random()*VIZ.length)],local:D[Math.floor(Math.random()*D.length)].nome,op,maq,cultura,ha,paga:Math.round(ha*paga*rnd(.9,1.15)/10)*10,gasto:ha*gasto}});
 S.contr={mes,lista,v:2};return lista}
/* com máquina sua (e trator à altura) o pagamento é cheio; sem ela, o aluguel sai do pagamento */
function servico(c){const o=c.op==='colher'?opColher(c.cultura):c.op==='plantar'?opPlantar(c.cultura):{maq:c.maq},minha=maqPropria(o),
 aluguel=Math.round(Math.min(MAQ[c.maq].alug*c.ha,c.paga*.4)/10)*10;return{minha,aluguel,recebe:minha?c.paga:c.paga-aluguel}}
const nomeServico=c=>c.serv||(c.op==='grade'?'Gradear':c.op==='calc'?'Espalhar calcário':c.op==='pulv'?'Pulverizar':c.op==='rolar'?'Passar o rolo':c.op==='triturar'?'Triturar a palha':c.op==='capinar'?'Capinar':c.op==='arar'?'Arar':c.op==='rocar'?'Roçar o mato':c.op==='enfardar'?'Recolher a palha':c.op==='plantar'?'Plantar '+CULT[c.cultura].n:'Colher '+CULT[c.cultura].n);
function pagarContrato(h){S.din+=h.paga;aviso(`Contrato entregue a ${h.quem}: recebeu ${R(h.paga)}.`);salvar();demo=null;cena='aerea';zoom=1;pan2={x:0,y:0};painel();hud();sujo=true;feito('Serviço entregue',`${h.quem} pagou ${R(h.paga)}.`,'<button data-a="contratos">Ver outros serviços</button>')}

/* ---------- um dia ---------- */
function passarDia(){S.dia++;const{m,d}=data();
 prever();const tempo=S.prev.shift();S.chove=tempo;const choveu=tempo>0,forte=tempo===2;prever();
 for(const j of [...S.jobs]){if(aberto&&cena==='lote'&&j.l===atualL&&(Campo3D.manual()||Campo3D.chegando()))continue;j.t+=1;if(j.t>=j.dur){S.jobs.splice(S.jobs.indexOf(j),1);concluir(j)}}
 for(const[id,s]of Object.entries(S.lotes)){const l=lote(id),seca=SOLOS[l.solo].seca;
  s.um=lim(s.um+(choveu?(forte?45:18):0)-3.2*seca*(s.mo>3?.8:1));
  s.mato=lim(s.mato+(s.um>30?.55:.12)*(s.direto?.6:1));s.carencia=Math.max(0,s.carencia-1);
  if(!s.cult)continue;const c=CULT[s.cult],ag=lim(1-Math.max(0,c.agua-s.um)/90-Math.max(0,s.um-c.agua-35)/150,c.perene?.7:.3,1);
  if(s.prog<1){s.prog=Math.min(1,s.prog+(.55+.45*ag)/c.dias);s.soma+=ag;s.dias++;if(s.prog>=1)aviso(`${l.n}: ${c.n} pronto para colher!`)}else s.maduro++;
  s.protegido=Math.max(0,(s.protegido||0)-1);if(!s.praga)s.saude=Math.min(100,s.saude+.25);
  if(!s.praga&&!s.protegido&&Math.random()<.008){s.praga=c.praga[0];aviso(`${l.n}: apareceu ${c.praga[0]}!`)}
  if(s.praga)s.saude=lim(s.saude-.9,30,100);
  if(s.mato>45)s.saude=lim(s.saude-.15,30,100);
  if(forte&&Math.random()<.05)s.saude=lim(s.saude-8,30,100)}
 if(forte)aviso('Chuva forte em Beberibe.');
 Sitio.dia();
 if(d===1){const sal=S.func*2100,juros=S.divida*.012;S.din-=sal+juros;if(sal+juros>0)aviso(`Mês novo: salários ${R(sal)}, juros ${R(juros)}.`);
  for(const k in CULT){S.precos[k]=Math.round(CULT[k].preco*rnd(.82,1.22));S.hprec[k]=[...(S.hprec[k]||[]),S.precos[k]].slice(-6)}
  if(S.seguro){const ha=Object.entries(S.lotes).reduce((t,[id,x])=>t+(x.cult?lote(id).ha:0),0),v=ha*40;S.din-=v;if(v)aviso(`Seguro da safra: ${R(v)} (${ha} ha plantados).`)}}
 salvar()}

/* ---------- imagens ---------- */
const IMG={};const carrega=n=>{if(!IMG[n]){const i=new Image();i.src=`faz/${n}.${/^(s-|aer-)/.test(n)?'jpg':'webp'}`;i.onload=()=>sujo=true;IMG[n]=i}return IMG[n]};
const pronta=n=>{const i=carrega(n);return i.complete&&i.naturalWidth?i:null};

/* ---------- vista aérea ---------- */
const AEREA={"sede":[[120,170,258,170,250,246,92,246],[276,170,416,170,422,246,268,246],[434,170,574,170,602,246,446,246],[86,252,242,252,228,362,36,362],[262,252,430,252,444,362,250,362],[454,252,608,252,670,362,470,362]],"sucatinga":[[156,146,264,146,252,224,117,224],[284,146,400,146,404,224,275,224],[428,146,535,146,572,224,446,224],[110,231,250,231,230,370,38,370],[272,231,416,231,428,370,253,370],[456,231,584,231,668,370,484,370]],"parajuru":[[158,166,272,166,262,241,120,241],[285,166,406,166,413,241,277,241],[418,166,530,166,570,241,440,241],[115,245,250,245,232,367,48,367],[274,245,420,245,437,367,258,367],[440,245,576,245,642,367,470,367]],"paripueira":[[136,168,268,168,262,244,106,244],[282,168,410,168,422,244,274,244],[424,168,544,168,580,244,434,244],[94,256,254,256,242,362,48,362],[268,256,432,256,444,362,262,362],[444,256,588,256,642,362,458,362]],"itapeim":[[124,157,258,157,250,239,93,239],[273,157,408,157,418,239,267,239],[423,157,554,157,586,239,430,239],[86,252,238,252,232,372,25,372],[262,252,426,252,436,372,250,372],[443,252,600,252,655,372,463,372]],"serra":[[157,133,272,133,262,209,117,209],[285,133,398,133,416,209,278,209],[416,133,535,133,572,209,430,209],[103,223,245,223,228,353,30,353],[272,223,425,223,444,353,256,353],[446,223,590,223,668,353,474,353]],"forquilha":[[148,138,282,138,276,216,120,216],[284,138,410,138,416,216,278,216],[428,138,550,138,586,216,440,216],[108,232,266,232,256,344,62,344],[272,232,420,232,436,344,260,344],[446,232,598,232,646,344,460,344]]};
let toqueA=[];
/* ponto (u,v) de dentro do talhão, de 0 a 1 */
const dentro=(q,u,v)=>{const ax=q[0]+(q[2]-q[0])*u,bx=q[6]+(q[4]-q[6])*u;return[ax+(bx-ax)*v,q[1]+(q[7]-q[1])*v]};
function aerea(W,H){const k=devicePixelRatio,cel=cv.clientWidth<=700,bar=el.querySelector('.fbar').offsetHeight,gu=el.querySelector('.fguia'),
 /* no celular o guia fica logo abaixo da barra: a foto começa depois dele */
 topo=(cel&&gu?.offsetHeight?Math.max(bar,gu.offsetTop+gu.offsetHeight):bar)*k,
 lw=cel?W:W-pan.offsetWidth*k,lh=(cel?H-pan.offsetHeight*k:H)-topo;
 g.fillStyle='#2b3a22';g.fillRect(0,0,W,H);const img=pronta('aer-'+dist);toqueA=[];if(!img)return;
 const e=Math.min(lw/688,lh/384)*Math.max(1,zoom)*(cel?1.12:1),sx=Math.abs(688*e-lw)/2,sy=Math.abs(384*e-lh)/2;
 pan2.x=lim(pan2.x,-sx,sx);pan2.y=lim(pan2.y,-sy,sy);
 const ox=(lw-688*e)/2+pan2.x,oy=topo+(lh-384*e)/2+pan2.y,P=([x,y])=>[ox+x*e,oy+y*e];
 /* a própria foto, ampliada e escurecida, preenche as sobras */
 const c=Math.max(W/688,H/384);g.drawImage(img,(W-688*c)/2,(H-384*c)/2,688*c,384*c);g.fillStyle='rgba(8,14,30,.82)';g.fillRect(0,0,W,H);
 g.drawImage(img,ox,oy,688*e,384*e);
 g.save();g.beginPath();g.rect(ox,oy,688*e,384*e);g.clip();acessos(AEREA[dist],P,e);g.restore();
 LOTES.filter(l=>l.d===dist).forEach((l,i)=>{const q=AEREA[dist][i],s=S.lotes[l.id],j=S.jobs.find(j=>j.l===l.id),pts=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>P(dentro(q,u,v)));
  const caminho=()=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
  if(s){caminho();g.fillStyle=s.cult?CORES[s.cult]+'55':s.solo==='bruto'?'rgba(70,110,30,.35)':'rgba(0,0,0,0)';g.fill()}
  if(s?.cult){const C=CULT[s.cult],nome=s.prog<.18&&!C.perene?'p-broto':C.img[s.prog<.7?0:1],im=pronta(nome);
   if(im)for(let b=0;b<4;b++)for(let a=0;a<7;a++){const[x,y]=P(dentro(q,(a+.5)/7,(b+.85)/4)),w=(q[4]-q[6])/7*e*(.6+.55*s.prog),h=w*im.naturalHeight/im.naturalWidth;g.drawImage(im,x-w/2,y-h*.85,w,h)}}
  caminho();g.lineWidth=(s?3:1.5)*k;g.strokeStyle=s?'#ffd54a':'rgba(255,255,255,.55)';g.stroke();
  if(j?.maq){const im=pronta('m'+MAQ[j.maq].m);if(im){const[x,y]=P(dentro(q,.5,.25+.7*Math.min(1,(j.t+acum)/j.dur))),w=(q[4]-q[6])*.6*e,h=w*im.naturalHeight/im.naturalWidth;g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(im,-w/2,-h*.82,w,h);g.restore()}}
  const[cx0,cy0]=P(dentro(q,.5,.5)),f=Math.max(11*k,9.5*e),t1=`${l.ha} ha`,t2=!s?R(l.preco):j?'🚜 em serviço':!s.cult?'sua · livre':s.prog>=1?'✅ colher':CULT[s.cult].n.split(' ')[0];
  g.font=`600 ${f}px system-ui,sans-serif`;g.textAlign='center';const larg=Math.max(g.measureText(t1).width,g.measureText(t2).width)+f;
  g.fillStyle=s?'rgba(122,84,10,.9)':'rgba(13,22,48,.78)';g.beginPath();g.roundRect(cx0-larg/2,cy0-f*1.2,larg,f*2.4,f*.4);g.fill();
  g.fillStyle='#fff';g.fillText(t1,cx0,cy0-f*.15);g.font=`${f*.82}px system-ui,sans-serif`;g.fillText(t2,cx0,cy0+f*.85);g.textAlign='start';
  toqueA.push([l.id,pts])})}
/* asfalto de mão dupla entre os talhões, com um acesso em cada um e a entrada da fazenda */
function acessos(Q,P,e){const im=pronta2('faz/asfalto.jpg');if(!im)return;const lg=9*e;
 const trecho=(a,b)=>{const[x1,y1]=P(a),[x2,y2]=P(b),comp=Math.hypot(x2-x1,y2-y1);g.save();g.translate(x1,y1);g.rotate(Math.atan2(y2-y1,x2-x1)-Math.PI/2);g.beginPath();g.rect(-lg/2,0,lg,comp);g.clip();for(let y=0;y<comp;y+=lg)g.drawImage(im,-lg/2,y,lg,lg+1);g.restore()};
 /* meio do corredor entre a fileira de cima e a de baixo */
 const meio=i=>[(Q[i][6]+Q[i][4]+Q[i+3][0]+Q[i+3][2])/4,(Q[i][5]+Q[i][7]+Q[i+3][1]+Q[i+3][3])/4],m=[0,1,2].map(meio);
 const esq=[(Q[0][6]+Q[3][0])/2-45,m[0][1]],dir=[(Q[2][4]+Q[5][2])/2+45,m[2][1]],pts=[[-1400,m[0][1]],esq,...m,dir,[2100,m[2][1]]];
 for(let i=1;i<pts.length;i++)trecho(pts[i-1],pts[i]);
 for(let i=0;i<3;i++){trecho(m[i],[(Q[i][4]+Q[i][6])/2,(Q[i][5]+Q[i][7])/2-3]);trecho(m[i],[(Q[i+3][0]+Q[i+3][2])/2,(Q[i+3][1]+Q[i+3][3])/2+3])}
 const x=(Q[3][2]+Q[4][0])/2;trecho([x,(m[0][1]+m[1][1])/2],[(Q[3][4]+Q[4][6])/2,1200])}
const IMGX={};const pronta2=u=>{let i=IMGX[u];if(!i){i=IMGX[u]=new Image();i.src=u;i.onload=()=>sujo=true}return i.complete&&i.naturalWidth?i:null};
const noPoligono=(x,y,p)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])d=!d;return d};

/* ---------- tela ---------- */
const css=document.createElement('style');css.textContent=`
#faz .fgar{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
#faz .fimp{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;padding:8px}
#faz .fimp img{width:100%;height:72px;object-fit:contain}
#faz .fvol{display:flex;align-items:center;gap:10px;margin:12px 0}#faz .fvol span{min-width:170px}#faz .fvol input{flex:1;min-width:90px}#faz .fvol b{width:44px;text-align:right}
#faz .fimp.on{outline:2px solid #f0a63a}
#faz .fimp:disabled{opacity:.45;cursor:default}
#faz{position:fixed;inset:0;z-index:4;display:none;background:linear-gradient(#8ed0f5,#e9d7a2);color:var(--txt,#eef)}
#faz canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.fbar{position:absolute;left:0;right:0;top:0;display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px;background:#0d1630e6;z-index:2}
.fbar b{margin-right:auto}.fbar button,.fpan button,.fmod button,#bFaz{font:inherit;color:#fff;background:#24345f;border:1px solid #4a5f9a;border-radius:10px;padding:7px 11px;cursor:pointer}
.fbar button.on{background:#c8862a}
.fpan{position:absolute;z-index:2;right:8px;bottom:8px;width:min(340px,calc(100% - 16px));max-height:46%;overflow:auto;background:#0d1630f0;border:1px solid #33436e;border-radius:14px;padding:12px;font-size:14px}
.fpan .ops{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.fpan button.on{background:#c8862a}
.fpan small,.fmod small{color:#a9b6dd;display:block}
.fmed{display:grid;grid-template-columns:80px 1fr 34px;gap:6px;align-items:center;font-size:12px}.fmed i{height:7px;background:#263766;border-radius:4px;overflow:hidden}.fmed u{display:block;height:100%;background:#6fe39a}
.fmod{position:absolute;inset:0;z-index:3;display:none;place-items:center;background:#000a;padding:10px}
.fcx{background:#121d3d;border:1px solid #33436e;border-radius:16px;width:min(760px,100%);max-height:100%;overflow:auto;padding:14px}
.flin{display:grid;grid-template-columns:64px 1fr auto;gap:10px;align-items:center;border-bottom:1px solid #26345c;padding:8px 0}
.flin img{width:64px;height:64px;object-fit:contain}
#ftoast{pointer-events:none;position:absolute;left:8px;top:104px;z-index:2;max-width:min(360px,90%);background:#0d1630f0;border-left:4px solid #ffc857;border-radius:8px;padding:8px 12px;display:none;font-size:14px}
@media(hover:none){#faz [data-a="mouse"],#est [data-e="mouse"]{display:none!important}}
#faz.fdir .fpan,#faz.fsem .fpan,#faz.fsem .fguia{display:none!important}
#bFaz{background:#2f7d3a;border-color:#6fe39a}
.flin.sem{grid-template-columns:1fr auto}
.fabas,.fprev,.fleg{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.fabas button.on,.fgrade button.on{background:#c8862a}
.fdest{display:flex;flex-wrap:wrap;gap:12px;align-items:center;background:linear-gradient(#2a3a68,#18244a);border-radius:12px;padding:10px}
.fdest>img{flex:1 1 280px;min-width:0;max-width:100%;max-height:300px;object-fit:contain}.fdest>div{flex:1 1 220px}.fdest p{display:flex;justify-content:space-between;gap:8px;margin:2px 0;border-bottom:1px solid #33436e;font-size:13px}.fdest p span{color:#a9b6dd}.fdest .ops{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.fgrade{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin-top:10px}.fgrade img{width:100%;height:70px;object-fit:contain}
.fprev span{background:#24345f;border-radius:10px;padding:6px 10px;text-align:center;font-size:12px}.fprev b{display:block;font-size:22px}
.frola{overflow-x:auto}.fcal{border-collapse:collapse;font-size:12px;width:100%}.fcal th{text-align:left;padding:3px 6px;font-weight:500;white-space:nowrap}.fcal td{border:1px solid #2c3b66;text-align:center;padding:3px;min-width:24px}.fcal .pl{background:#2f7d3a}.fcal .co{background:#c8862a}.fcal .hoje{outline:2px solid #fff;outline-offset:-2px}
.fmapa{margin:6px 0}.fmapa>div{display:flex;gap:3px}.fmapa button{padding:10px 2px;min-width:44px;font-size:12px}.fleg span{font-size:12px;display:flex;gap:4px;align-items:center}.fleg i{width:12px;height:12px;border-radius:3px}
@media(max-width:700px){.fbar{gap:4px;padding:6px}.fbar button{padding:6px 8px}.fbar button span{display:none}.fbar b{width:100%;order:-3;margin:0;font-size:14px}.fbar #fdin,.fbar #fdata{order:-2;margin-right:8px;font-size:13px}.fpan{max-height:40%;font-size:13px}#ftoast{top:auto;bottom:calc(40% + 14px)}}`;
document.head.append(css);
const el=document.createElement('section');el.id='faz';
el.innerHTML=`<canvas></canvas><div class="fbar"><button data-a="sair">← Planeta</button><b>🚜 Safra Beberibe</b><span id="fdin"></span><span id="fdata"></span>
<button data-a="vel0">⏸</button><button data-a="vel1" class="on">▶</button><button data-a="vel4">⏩</button><button data-a="esconder" title="Esconder ou mostrar as informações da tela">👁<span> Esconder</span></button><button data-a="mouse" title="Câmera no mouse (tecla M)">🖱️<span> Mouse</span></button><button data-a="som">🔊</button><button data-a="cam" class="on" title="Câmera acompanha a máquina">🎥</button>
<button data-a="concessionaria" title="Loja de máquinas e caminhonetes">🏬<span> Concessionária</span></button>
<button data-a="estrada" title="Dirigir pela estrada">🛣️<span> Estrada</span></button><button data-a="aerea" title="Vista aérea">🛩️<span> Aérea</span></button><button data-a="sitio" title="Sítio">🏡<span> Sítio</span></button><button data-a="animais" title="Construir criadouros e comprar animais">🐄<span> Animais</span></button><button data-a="estoque" title="Estoque e feira">🧺<span> Estoque</span></button><button data-a="contratos" title="Prestar serviços aos vizinhos">🤝<span> Serviços</span></button><button data-a="missoes" title="Missões">🏅<span> Missões</span></button><button data-a="mapa" title="Mapa das terras">📍<span> Mapa</span></button><button data-a="calendario" title="Calendário e previsão">📅<span> Calendário</span></button><button data-a="terras" title="Terras">🗺️<span> Terras</span></button><button data-a="frota" title="Máquinas e equipe">🚜<span> Máquinas e equipe</span></button><button data-a="silo" title="Silo e mercado">🌽<span> Silo e mercado</span></button><button data-a="banco" title="Banco">🏦<span> Banco</span></button><button data-a="hist" title="Relatórios">📋<span> Relatórios</span></button><button data-a="ajuda">❓</button></div>
<div id="ftoast"></div><div class="fpan"></div><div class="fmod"><div class="fcx"></div></div>`;
document.body.append(el);
/* os atalhos saem da barra do topo para um menu embaixo, com ícone e nome */
{const menu=document.createElement('nav');menu.id='fmenu';
 for(const b of [...el.querySelectorAll('.fbar button[data-a]')]){
  if(/^(sair|vel\d|esconder|mouse|som|cam)$/.test(b.dataset.a))continue;
  const icone=b.firstChild.textContent.trim(),nome=b.dataset.a==='frota'?'Máquinas':b.querySelector('span')?.textContent.trim()||'Ajuda';
  b.innerHTML=`<i>${icone}</i>${nome}`;menu.append(b)}
 {const b=document.createElement('button');b.type='button';b.innerHTML='<i>🤖</i>Dúvidas';b.onclick=e=>{e.stopPropagation();window.Duvidas?.abrir()};menu.prepend(b)}
 el.append(menu)}
const cv=el.querySelector('canvas'),g=cv.getContext('2d'),pan=el.querySelector('.fpan'),mod=el.querySelector('.fmod'),cx=el.querySelector('.fcx');
let camera=true,foco=null,cena='lote',atualL=null,dist='sede',vel=1,acum=0,antes=0,aberto=false,sujo=true,zoom=1,pan2={x:0,y:0};
let tt;function toast(t){if(Pasto.ativa())Pasto.avisar(t);const e=el.querySelector('#ftoast');e.textContent=t;e.style.display='block';clearTimeout(tt);tt=setTimeout(()=>e.style.display='none',4200)}
/* duas músicas: a do campo toca nas terras e ao volante; a de passeio, na loja, no sítio e fora da Safra */
const MUS={campo:new Audio('audio/campo.mp3'),passeio:new Audio('audio/passeio.mp3')};for(const k in MUS)MUS[k].loop=true;
let musica=MUS.campo,querSom=true;
const VOL={musica:.4,motor:.7,efeitos:.8};try{Object.assign(VOL,JSON.parse(localStorage.getItem('safra-volumes')||'{}'))}catch(e){}
for(const k in MUS)MUS[k].volume=VOL.musica;
const naEstrada=()=>typeof Estrada!=='undefined'&&Estrada.ativa();
function faixa(){const m=(typeof Loja!=='undefined'&&Loja.ativa())||(!naEstrada()&&cena==='sitio')?MUS.passeio:MUS.campo;
 if(m!==musica){musica.pause();m.volume=musica.volume;musica=m}
 if(querSom&&aberto){if(musica.paused)musica.play().catch(()=>{})}else musica.pause()
 if(naEstrada())musica.volume=VOL.musica*.45}
setInterval(()=>{if(!aberto)return;faixa();if(cena==='lote'&&mod.style.display!=='grid'&&S.jobs.some(j=>j.l===atualL))painel()},400);
function tocarSom(){Som.mudo=!querSom;musica.volume=VOL.musica;faixa()}
function painelSom(){const linha=(k,n)=>`<label class="fvol"><span>${n}</span><input type="range" min="0" max="100" value="${Math.round(VOL[k]*100)}" data-vol="${k}"><b>${Math.round(VOL[k]*100)}%</b></label>`;
 abrirMod(`<h3>Som</h3>${linha('musica','🎵 Música de fundo')}${linha('motor','🚜 Motores')}${linha('efeitos','🔔 Cliques e efeitos')}<p><button data-a="mudo">${querSom?'🔇 Desligar todo o som':'🔊 Ligar o som'}</button></p>`)}
const nTiles=l=>l.ha<=6?8:l.ha<=30?11:14;

/* campo 3D: arar, plantar e colher no lote aberto, ou a demonstração */
let demo=null;
/* serviços cuja máquina aparece com a própria imagem do jogo: [largura no campo, faixas, chão depois, tira a lavoura] */
const IMG3={grade:[10,11,'s-gradeado',1],sub:[9.5,11,'s-arado',1],calc:[10,10,'s-calcario'],adub:[8.5,8],pulv:[14,6],irrig:[7.5,7],pedra:[10,11],colC:[10,14,'s-palhada',1],colMd:[11,11,'s-palhada',1],plantMd:[10,12,'s-plantado'],rolo:[10,11],tritur:[9,11],capin:[10,11],colF:[10,11,'s-palhada',1],toreiro:[10,4,null,1]};
function imagem3(j,h){const[larg,faixas,para,corta]=IMG3[j.maq],v=vista(),s=S.lotes[j.l],
 colhe=j.op.startsWith('colher:'),mato=j.op==='herb'&&!s.cult;
 h.solo=v.solo;h.lavoura=v.lavoura;h.titulo=getOp(j).n;
 h.img={arq:'m'+MAQ[j.maq].m,larg,faixas,para:j.op==='organ'||(j.maq==='calc'&&s.cult)?null:para,corta:!!(corta||mato),broto:j.maq==='plantMd',pedra:j.maq==='pedra'};
 return h}
/* treino e contrato: o talhão de cada serviço antes de começar */
const ANTES={grade:['s-arado'],sub:['s-bruto'],calc:['s-gradeado'],adub:['s-plantado','milho'],pulv:['s-plantado','milho'],irrig:['s-plantado','feijao'],pedra:['s-bruto'],colC:['s-plantado','cana'],colMd:['s-plantado','mandioca'],plantMd:['s-gradeado'],rolo:['s-plantado','milho'],tritur:['s-palhada'],capin:['s-plantado','milho'],colF:['s-plantado','eucalipto'],toreiro:['s-palhada','toras']};
function cenaImg(h,maq,titulo){const[larg,faixas,para,corta]=IMG3[maq],[solo,c]=ANTES[maq],P=c&&PLANTA[c],u=P&&P[P.length-1];
 h.op='img';h.titulo=titulo;h.solo=solo;h.lavoura=c?{img:'p-'+c+(P.length>1?2:''),h:u[0],a:u[1],d:u[2]}:null;
 h.img={arq:'m'+MAQ[maq].m,larg,faixas,para,corta:!!corta,broto:maq==='plantMd',pedra:maq==='pedra'};return h}
const T3={img:170,carregar:170,arar:170,plantar:170,colher:140,rocar:180,enfardar:170},NOME3={carregar:'Colhendo',arar:'Arando',plantar:'Plantando',colher:'Colhendo',rocar:'Roçando',enfardar:'Recolhendo a palha'};
const tipo3=j=>IMG3[j.maq]?'img':j.op==='arar'?'arar':j.op==='roca'?'rocar':j.op==='enfardar'?'enfardar':/^plantar:(milho|feijao|arroz|melancia|cana|caju|coco)$/.test(j.op)?'plantar':/^colher:(milho|feijao|arroz)$/.test(j.op)&&/^col[GMA]$/.test(j.maq)?'colher':/^colher:(mandioca|melancia|caju|coco)$/.test(j.op)?'carregar':null;
const tamanho=ha=>ha<=6?1.35:ha<=30?1.7:2.1;
/* lote sem serviço em 3D: mostra o talhão como está, com a câmera */
const PLANTA={milho:[[1.1,420/383,1.1],[2.5,257/420,.72]],feijao:[[.6,282/420,.7],[1.15,317/420,.62]],arroz:[[.6,401/420,.6],[1.2,412/420,.6]],mandioca:[[.9,1,1],[1.6,370/361,1]],melancia:[[.55,420/351,1.3],[.6,420/272,1.3]],cana:[[1.4,420/392,.9],[3,403/420,.9]],caju:[[4,420/323,7]],eucalipto:[[2.2,260/639,2.6],[9,324/816,3.6]],toras:[[2.8,420/324,9]],coco:[[8,321/420,8]]};
function vista(){const l=lote(atualL),s=S.lotes[l.id]||criar(l);let lavoura=null;
 if(s.cult&&PLANTA[s.cult]){const P=PLANTA[s.cult],unico=P.length===1,i=unico?0:s.prog<.55?0:1,broto=!unico&&s.prog<.12&&s.cult!=='eucalipto';
  lavoura=broto?{img:'p-broto',h:.42,a:1,d:1}:{img:'p-'+s.cult+(unico?'':i+1),h:P[i][0]*(unico?.5+s.prog*.5:1),a:P[i][1],d:P[i][2]}}
 else if(s.toras)lavoura={img:'p-toras',h:2.8,a:420/324,d:9};
 else if(!s.cult&&s.mato>30&&s.solo!=='palhada')lavoura={img:'p-mato',h:1,a:420/281,d:2.6};
 const solo='s-'+(s.cult?'plantado':({arado:'arado',gradeado:'gradeado',palhada:'palhada'})[s.solo]||(s.mato>30?'grama':'bruto'));
 const mato=s.cult?faseMato(s.mato):0;
 return{vista:true,op:'ver',mato,chave:['ver',l.id,solo,lavoura?.img,Math.round(s.prog*4),mato].join(),tam:tamanho(l.ha),solo,lavoura,maq:'colG',cultura:'milho',nome:`${l.n} · ${l.ha} ha${S.lotes[l.id]?'':' · à venda'}`}}
const colh3d=()=>{if(Campo3D.falhou())return null;
 if(cena==='demo')return demo;
 if(cena!=='lote'||!atualL)return null;const j=S.jobs.find(j=>j.l===atualL&&tipo3(j));if(!j)return vista();
 const op=tipo3(j);j.id??=Math.random().toString(36).slice(2);const h={chave:j.id,tam:tamanho(lote(j.l).ha),op,maq:j.maq,cultura:/^(plantar|colher):/.test(j.op)?j.op.split(':')[1]:'milho',dirigir:j.dirigir,classe:j.trator,job:j};return op==='img'?imagem3(j,h):h};
function ver3d(dt){const h=colh3d();el.classList.toggle('f3d',!!h&&!h.vista);if(!h){Campo3D.mostrar(false);el.classList.remove('fdir');return false}
 const man=Campo3D.manual();el.classList.toggle('fdir',man);
 const cel=cv.clientWidth<=700,topo=el.querySelector('.fbar').offsetHeight,W=cv.clientWidth,H=cv.clientHeight,
 area=man||el.classList.contains('fsem')?{x:0,y:topo,w:W,h:H-topo}:{x:0,y:topo,w:cel?W:W-pan.offsetWidth-8,h:(cel?H-pan.offsetHeight-8:H)-topo},parado=!vel||mod.style.display==='grid';
 if(h===demo&&!man&&!parado&&Campo3D.pronto()&&!Campo3D.chegando()){const p=demo.prog+dt*vel/(T3[h.op]*demo.tam*1.3);
  if(demo.contrato&&p>=1){pagarContrato(demo);return false}demo.prog=p%1}
 if(h.job&&Campo3D.pronto())delete h.job.dirigir;
 return Campo3D.quadro(cv,{chave:h.chave,classe:h.classe||tratorSel,dirigir:h.dirigir,solo:h.solo,lavoura:h.lavoura,mato:h.mato,img:h.img,op:h.op,cultura:h.cultura,maq:h.maq,prog:h.job?Math.min(.999,(h.job.t+acum)/h.job.dur):h.prog,parado,camera,tam:h.tam,pan:[pan2.x/devicePixelRatio,pan2.y/devicePixelRatio],zoom,area,W,H,dt:parado?0:dt,aoAbastecer:l=>{if(h.job||h.contrato){const v=Math.round(l*6.3);S.din-=v;aviso(`Reabastecimento: ${R(v)}`);salvar();hud()}},
  titulo:h.titulo?h.titulo:h.vista?h.nome:(h.contrato?'Contrato · ':h===demo?'Demonstração · ':'')+NOME3[h.op]+(h.op==='arar'?' a terra':h.op==='rocar'?' o mato':h.op==='enfardar'?'':': '+CULT[h.cultura].n),aoAndar:p=>andou(h,p)})}
/* progresso de quem está dirigindo */
function andou(h,p){
 if(h.job){const j=h.job;if(!S.jobs.includes(j))return;j.t=p*j.dur;acum=0;
  if(p>=1){S.jobs.splice(S.jobs.indexOf(j),1);concluir(j);salvar();painel();hud()}}
 else if(h.contrato){if(h!==demo)return;h.prog=Math.min(p,.999);if(p>=1)pagarContrato(h)}
 else{h.prog=Math.min(p,.999);if(p>=1){toast('Muito bem! Serviço completo.');novaDemo(h.tipo)}}}
function desenhar(){const W=cv.width=cv.clientWidth*devicePixelRatio,H=cv.height=cv.clientHeight*devicePixelRatio;g.clearRect(0,0,W,H);
 if(Pasto.ativa())return;
 if(cena==='aerea')return aerea(W,H);
 if(colh3d())return;
 if(cena==='sitio'){const k=devicePixelRatio,cel=cv.clientWidth<=700,topo=el.querySelector('.fbar').offsetHeight*k;
  return Sitio.desenhar(g,W,H,performance.now(),{topo,w:cel?W:W-pan.offsetWidth*k,h:(cel?H-pan.offsetHeight*k:H)-topo,zoom,px:pan2.x,py:pan2.y})}
 const l=atualL&&lote(atualL);if(!l)return;const s=S.lotes[l.id];const n=nTiles(l);
 const k=devicePixelRatio,cel=cv.clientWidth<=700,topo=el.querySelector('.fbar').offsetHeight*k,
 livreW=cel?W:W-pan.offsetWidth*k,livreH=(cel?H-pan.offsetHeight*k-8*k:H)-topo;
 const jc=S.jobs.find(j=>j.l===l.id&&j.maq),segue=camera&&!!jc,mx=n/2,my=(jc?Math.min(.999,(jc.t+acum)/jc.dur)*n:0)+.8;
 const tw=Math.min(livreW/(n+1),livreH/(n*.5+2.8))*zoom*(segue?lim(n/6,1.3,1.8):1),th=tw/2;
 let ox=livreW/2+pan2.x,oy=topo+livreH/2-n*th/2+th*1.2+pan2.y;
 if(segue){const ax=livreW/2-(mx-my)*tw/2+pan2.x,ay=topo+livreH*.6-(mx+my)*th/2+pan2.y;
  if(!foco||foco.l!==l.id||foco.w!==W)foco={l:l.id,w:W,x:ax,y:ay};const s2=Math.hypot(ax-foco.x,ay-foco.y)>tw*2?1:.3;foco.x+=(ax-foco.x)*s2;foco.y+=(ay-foco.y)*s2;ox=foco.x;oy=foco.y}else foco=null;
 const P=(x,y)=>[ox+(x-y)*tw/2,oy+(x+y)*th/2];
 const grama=pronta('s-grama');if(grama){const p=g.createPattern(grama,'repeat');g.save();g.translate(ox,oy);g.scale(tw/256,th/256);g.fillStyle=p;g.fillRect(-ox*256/tw,-oy*256/th,W*256/tw,H*256/th);g.restore()}
 const spr=(nome,x,y,larg,esp)=>{const i=pronta(nome);if(!i)return;const[px,py]=P(x,y),w=tw*larg,h=w*i.naturalHeight/i.naturalWidth;
  g.save();g.translate(px,py);if(esp)g.scale(-1,1);g.drawImage(i,-w/2,-h*.82,w,h);g.restore()};
 spr('silos',-1.2,n*.35,3);spr('galpao',n*.35,-1.4,3.6);
 const job=S.jobs.find(j=>j.l===l.id),frac=job?Math.min(.999,(job.t+acum)/job.dur):0,linha=frac*n;
 let soloN=s?'s-'+s.solo:'s-bruto';
 const novoSolo=job&&({arar:'s-arado',grade:'s-gradeado',calc:'s-calcario',gesso:'s-calcario',roca:'s-palhada',organ:'s-arado'}[job.op]||(job.op.startsWith('plantar')?'s-plantado':job.op.startsWith('colher')&&!CULT[s.cult]?.perene?'s-palhada':null));
 const feito=(x,y)=>job&&y+.5<linha;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const nome=feito(x,y)&&novoSolo?novoSolo:soloN,i=pronta(nome),[px,py]=P(x,y);
  g.save();g.beginPath();g.moveTo(px,py);g.lineTo(px+tw/2,py+th/2);g.lineTo(px,py+th);g.lineTo(px-tw/2,py+th/2);g.closePath();
  if(i){g.clip();g.transform(tw/2,th/2,-tw/2,th/2,px,py);const p=i.naturalWidth/4;g.drawImage(i,(x%4)*p,(y%4)*p,p,p,0,0,1.02,1.02)}else{g.fillStyle='#8a5a34';g.fill()}
  g.restore();
  if(s&&s.um>70){g.fillStyle='rgba(30,50,90,.18)';g.beginPath();g.moveTo(px,py);g.lineTo(px+tw/2,py+th/2);g.lineTo(px,py+th);g.lineTo(px-tw/2,py+th/2);g.fill()}}
 const mq=job&&job.maq&&MAQ[job.maq];
 for(let k=0;k<2*n-1;k++)for(let x=Math.max(0,k-n+1);x<=Math.min(k,n-1);x++){const y=k-x,h=Math.floor(Math.abs(Math.sin(x*127.1+y*311.7)*43758.5)%1*10);
  if(s){const colhido=feito(x,y)&&job.op.startsWith('colher'),plantado=feito(x,y)&&job.op.startsWith('plantar');
   if(plantado)spr('p-broto',x+.5,y+.6,.45);
   if(s.cult&&(!colhido||CULT[s.cult].perene)){const c=CULT[s.cult],arv=c.perene;
    if(!arv||(x%3===1&&y%3===1)){const nome=s.prog<.18&&!arv?'p-broto':c.img[s.prog<.7?0:1];
     spr(nome,x+.5,y+.65,arv?.8+2*s.prog:(s.prog<.18?.5:s.prog<.7?.75:1.05))}}
   if(s.mato>20&&h<s.mato/12&&!(feito(x,y)&&/roca|herb|capina|arar/.test(job.op)))spr('p-mato',x+.3,y+.75,.5)}
  else if(h<5)spr('p-mato',x+.2+h*.14,y+.5+(x*3+y)%4*.12,.45+h*.07)}
 if(mq){spr('m'+mq.m,n/2,linha+.8+(vel?Math.sin(performance.now()/45)*.012:0),l.ha<=6?3:3.8,true)}
 else if(job){g.font=`${tw*.6}px sans-serif`;const[px,py]=P(n/2,linha+.5);g.fillText('🧑‍🌾',px,py)}
 else{const own=Object.keys(S.trat).sort().pop();if(own)spr('m'+own,n+.6,n*.5,2.2)}}

const med=(n,v,max=100,txt)=>`<div class="fmed"><span>${n}</span><i><u style="width:${lim(v/max*100)}%"></u></i><span>${txt??Math.round(v)}</span></div>`;
function proximo(l,s){if(!s.analise)return'Faça a análise de solo.';if(s.cult){if(s.praga)return`Combata: ${s.praga}.`;if(s.prog>=1)return'Colha agora.';if(s.mato>40)return'Controle o mato.';if(s.um>CULT[s.cult].agua+35)return'Solo encharcado: não irrigue agora.';if(s.um<CULT[s.cult].agua-20)return l.agua==='só chuva'?'Falta água; aguarde chuva.':'Irrigue.';if(s.N<35)return'Faça adubação de cobertura.';return'Acompanhe o crescimento.'}
 if(s.pedra)return'Cate as pedras.';if(s.precisaArar)return'Are (ou subsole) antes de plantar de novo.';if(s.ph<5.5)return'Corrija a acidez com calagem.';if((s.semCalc||0)>=3)return'Hora da calagem: 3 colheitas sem calcário.';if(s.cult&&faseMato(s.mato)>1)return`Tem ${MATOS[faseMato(s.mato)]}: ${faseMato(s.mato)<3?'passe a capinadeira ou o herbicida':'aplique herbicida ou capine à mão'}.`;if(s.compact)return'Subsole para descompactar.';if(s.solo==='bruto')return s.mato>30?'Roce ou are o terreno.':'Are ou gradeie.';if(s.solo==='arado')return'Passe a grade.';return'Escolha a cultura e plante.'}
let tocando=false;pan.addEventListener('pointerdown',()=>tocando=true);addEventListener('pointerup',()=>setTimeout(()=>tocando=false,50));
function painelAereo(){const d=D.find(d=>d.id===dist),meus=LOTES.filter(l=>l.d===dist&&S.lotes[l.id]).length;
 return`<b>Fazenda de ${d.nome}</b><small>Vista aérea · ${meus} lote(s) seu(s). Toque em um talhão para entrar.</small><div class="ops">${D.map(x=>`<button data-a="aerea:${x.id}" class="${x.id===dist?'on':''}">${x.nome}</button>`).join('')}</div><div class="ops"><button data-a="sitio">🐄 Criação de animais</button><button data-a="demo:arar">🎬 Campo 3D: treinar na máquina</button></div>`}
const DEMOS={
 grade:{op:'img',maq:'grade',n:'⚙️ Gradear'},calc:{op:'img',maq:'calc',n:'⚪ Calcário'},adub:{op:'img',maq:'adub',n:'🟤 Adubar'},pulv:{op:'img',maq:'pulv',n:'💦 Pulverizar'},
 colC:{op:'img',maq:'colC',cultura:'cana',n:'🎋 Colher cana'},colMd:{op:'img',maq:'colMd',cultura:'mandioca',n:'🍠 Colher mandioca'},
 irrig:{op:'img',maq:'irrig',n:'💧 Irrigar'},rolo:{op:'img',maq:'rolo',n:'🛞 Rolo'},tritur:{op:'img',maq:'tritur',n:'🌾 Triturar palha'},capin:{op:'img',maq:'capin',n:'🪓 Capinar'},
 colF:{op:'img',maq:'colF',cultura:'eucalipto',n:'🌳 Cortar eucalipto'},toreiro:{op:'img',maq:'toreiro',n:'🪵 Levar toras'},arar:{op:'arar',maq:'arado',cultura:'milho',n:'🟫 Arar'},plantar:{op:'plantar',maq:'plant',cultura:'milho',n:'🌱 Plantar'},
 colG:{op:'colher',maq:'colG',cultura:'milho',n:'🟩 Colher milho'},colM:{op:'colher',maq:'colM',cultura:'feijao',n:'🟥 Colher feijão'},colA:{op:'colher',maq:'colA',cultura:'arroz',n:'🟧 Colher arroz'},
 rocar:{op:'rocar',maq:'roca',cultura:'milho',n:'🌿 Roçar'},enfardar:{op:'enfardar',maq:'enfard',cultura:'milho',n:'🟨 Palha'}};
let nDemo=0;const novaDemo=k=>{demo={...DEMOS[k],tam:1.7,tipo:k,chave:'demo'+(++nDemo),prog:.02};if(IMG3[demo.maq])cenaImg(demo,demo.maq,'Demonstração · '+demo.n.replace(/^\S+ /,''));return demo}
/* compara com o último HTML escrito: o guia põe classe nos botões e não pode forçar redesenho */
const por=h=>{if(pan._h!==h||!pan.firstChild){pan._h=h;pan.innerHTML=h}};
function painel(){if(cena==='demo'&&demo.contrato){const h=`<b>Contrato de ${demo.quem}</b><small>${nomeServico(demo)} · ${demo.ha} ha em ${demo.local} · paga ${R(demo.paga)}</small><div class="ops"><button data-a="aerea">Desistir (perde o diesel)</button></div>`;por(h);return}
 if(cena==='demo'){const h=`<b>Campo em 3D</b><small>Treino: não gasta dinheiro nem tempo de jogo. Toque em <b>🕹️ Eu dirijo</b> para assumir a máquina. No computador: setas ou WASD, espaço abaixa o implemento, C muda a câmera.</small><div class="ops">${Object.entries(DEMOS).map(([k,d])=>`<button data-a="demo:${k}" class="${demo.tipo===k?'on':''}">${d.n}</button>`).join('')}<button data-a="aerea">🛩️ Voltar</button></div>`;por(h);return}
 if(cena==='aerea'){const h=painelAereo();por(h);return}if(cena==='sitio'){const y=pan.scrollTop;por(Sitio.painel());pan.scrollTop=y;return}const l=atualL&&lote(atualL);if(!l){por('Abra 🗺️ Terras para escolher um lote.');return}
 const s=S.lotes[l.id],dn=D.find(d=>d.id===l.d).nome;
 if(!s){por(`<b>${l.n}</b><small>${dn} · ${l.ha} ha · solo ${SOLOS[l.solo].n} · água: ${l.agua}</small><div class="ops"><button data-a="comprar">Comprar por ${R(l.preco)}</button><button data-a="terras">Ver outros lotes</button></div>`);return}
 const job=S.jobs.find(j=>j.l===l.id);
 let h=`<div class="ops"><button data-a="aerea:${l.d}">🛩️ Vista aérea</button></div><b>${l.n}</b><small>${dn} · ${l.ha} ha · ${SOLOS[l.solo].n} · ${l.agua}</small>`;
 h+=s.cult?`<small>🌱 ${CULT[s.cult].n}${s.praga?' · ⚠️ '+s.praga:''}${s.carencia>0?` · carência ${Math.ceil(s.carencia)} d`:''}${s.protegido>0?` · 🛡️ protegida ${s.protegido} d`:''}</small>${med('Crescimento',s.prog*100,100,Math.round(s.prog*100)+'%')}${med('Saúde',s.saude)}`:`<small>Solo: ${s.solo}${s.pedra?' · com pedras':''}${s.compact?' · compactado':''}</small>`;
 h+=med('Umidade',s.um)+med('Mato',s.mato);
 h+=s.analise?med('pH',s.ph,7,s.ph)+med('Nitrogênio',s.N)+med('Fósforo',s.P)+med('Potássio',s.K)+med('Mat. orgânica',s.mo,5,s.mo.toFixed(1)):'';
 h+=`<p>👉 ${proximo(l,s)}</p>`;
 if(job){const op=getOp(job);h+=`<p>⏳ ${op.n}: ${Math.round(job.t/job.dur*100)}% ${job.maq?`(${MAQ[job.maq].n}, ${job.own?'própria':'alugada'})`:''}</p>`}
 else{h+='<div class="ops">';if(!s.analise)h+=`<button data-a="analise">Análise de solo<small>${R(180)}</small></button>`;
  h+=`<button data-a="garagem">🚜 Ir à garagem<small>escolher trator e implemento</small></button><button data-a="vterra">Vender terra<small>${R(l.preco*.8)}</small></button></div>`}
 por(h)}
function abrirMod(h){delete cx.dataset.tela;const t=h.match(/^<h3>(.*?)<\/h3>/);
 cx.innerHTML='<div class="ftopo"><button data-a="fechar">← Voltar para a fazenda</button><h3>'+(t?t[1]:'Safra Beberibe')+'</h3><span>'+R(S.din)+'</span></div><div class="fcorpo">'+(t?h.slice(t[0].length):h)+'</div>';
 if(mod.style.display!=='grid')cx.scrollTop=0;mod.style.display='grid'}
/* confirmação depois de compra, venda ou entrega */
function feito(titulo,texto,extra=''){mod.style.display='none';abrirMod(`<h3>${titulo}</h3><div class="ffeito"><i>✅</i><p>${texto}</p>${extra}<button class="principal" data-a="fechar">← Voltar para a fazenda</button></div>`)}
/* sítio e animais: cartões em página própria, sem zoom */
function telaLocais(tipo){const animais=tipo==='animais',ids=animais?Sitio.CRIACAO:Object.keys(Sitio.INST),y=cx.scrollTop,aberta=mod.style.display==='grid';
 abrirMod(`<h3>${animais?'🐄 Animais e criadouros':'🏡 Sítio'}</h3><small>${animais?'Construa o local e depois compre os animais.':'Criação, estufa, beneficiamento e feira.'}</small><div class="fabas">`+D.map(x=>`<button data-s="faz:${x.id}" class="${x.id===dist?'on':''}">${x.nome}</button>`).join('')+
 `<button data-s="pasto">🚶 Andar entre os locais de criação</button></div><div class="fanimais">`+ids.map(k=>`<div><img src="faz/${Sitio.INST[k].img||'i-'+k}.webp" alt="">${Sitio.cartao(k)}</div>`).join('')+'</div>');
 cx.dataset.tela=tipo;cx.scrollTop=aberta?y:0}
const lin=(img,t,sub,btns)=>`<div class="flin${img?'':' sem'}">${img?`<img src="faz/${img}.webp" alt="">`:''}<div>${t}<small>${sub}</small></div><div>${btns}</div></div>`;
const telas={
 terras(){abrirMod(`<h3>Terras à venda</h3><div>${D.map(d=>`<button data-a="dist:${d.id}">${d.id===dist?'● ':''}${d.nome}</button>`).join(' ')}</div>`+LOTES.filter(l=>l.d===dist).map(l=>lin(null,`<b>${l.n}</b> (${l.ha<=6?'pequena':l.ha<=30?'média':'grande'}, ${l.ha} ha)`,`Solo ${SOLOS[l.solo].n} · água: ${l.agua}${l.pedra?' · com pedras':''} · ${S.lotes[l.id]?'é sua':R(l.preco)}`,`<button data-a="ver:${l.id}">Ver</button>`)).join(''))},
 frota(){loja()},
 calendario(){const{m}=data();prever();
  const dias=[0,1,2,3,4].map(i=>{const t=S.prev[i];return`<span>+${i+1} dia<b>${['☀️','🌧️','⛈️'][t]}</b></span>`}).join('');
  const linhas=Object.values(CULT).map(c=>{const dur=Math.round(c.dias/30),col=new Set([0,1,2,3,4].map(p=>(p+dur)%12));
   return`<tr><th>${c.n}</th>`+MESES.map((_,i)=>{const pl=i<5,co=col.has(i);return`<td class="${pl?'pl':''} ${co?'co':''} ${i===m?'hoje':''}">${pl&&co?'P C':pl?'P':co?'C':''}</td>`}).join('')+`<td>${c.dias} d</td></tr>`}).join('');
  abrirMod(`<h3>Calendário agrícola e previsão</h3><div class="fprev">${dias}</div><div class="frola"><table class="fcal"><tr><th></th>${MESES.map((x,i)=>`<td class="${i===m?'hoje':''}">${x}</td>`).join('')}<td>ciclo</td></tr>${linhas}</table></div><small><b>P</b> plantio na quadra chuvosa (com água no lote, pode em qualquer mês) · <b>C</b> colheita de quem planta de jan a abr.</small>`)},
 mapa(){const cor=l=>{const s=S.lotes[l.id];return!s?['#39435f','à venda']:!s.cult?['#8a5a34','sua, sem plantio']:[CORES[s.cult],CULT[s.cult].n]};
  abrirMod('<h3>Mapa das terras</h3>'+D.map(d=>`<div class="fmapa"><b>${d.nome}</b><div>`+LOTES.filter(l=>l.d===d.id).map(l=>{const s=S.lotes[l.id],j=S.jobs.some(j=>j.l===l.id);
   return`<button data-a="ver:${l.id}" style="background:${cor(l)[0]};flex:${Math.sqrt(l.ha)}" title="${l.n} · ${cor(l)[1]}">${l.ha} ha${j?' 🚜':''}${s?.cult&&s.prog>=1?' ✅':''}</button>`}).join('')+'</div></div>').join('')+
   '<div class="fleg">'+[['#39435f','à venda'],['#8a5a34','sua, livre'],...Object.entries(CULT).map(([k,c])=>[CORES[k],c.n])].map(([c,n])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')+'</div><small>🚜 serviço em andamento · ✅ pronto para colher</small>')},
 silo(){const serr=S.sitio?.inst.serraria,pt=S.patio||0,frete=S.frota.toreiro!==undefined?1:.9;
  abrirMod(`<h3>Silo e mercado</h3><small>Capacidade: ${Object.values(S.silo).reduce((a,b)=>a+b,0).toFixed(0)} de ${S.capSilo} t. Os preços mudam todo mês. Para receber o preço cheio, leve a carga: 🛣️ Estrada → 📍 Destinos → Vender a safra.</small><p><button data-a="silomais">Ampliar 300 t por R$ 60.000</button></p>`+
  lin('p-toras','Madeira no pátio',`${pt.toFixed(0)} t de toras · ${R(S.precos.eucalipto*frete)}/t na indústria`+(serr?' · na serraria cada tonelada rende 0,5 m³ de tábua':' · construa a serraria no Sítio para serrar'),pt>=.5?`<button data-a="toras">Vender toras</button>${serr?' <button data-a="serrar">Serrar</button>':''}`:'')+
  Object.entries(CULT).filter(([,c])=>!c.toras).map(([k,c])=>lin(c.img[1],c.n,`${R(S.precos[k])}/t (média ${R(c.preco)}) · no silo: ${(S.silo[k]||0).toFixed(1)} t${S.hprec[k]?.length>1?' · últimos meses: '+S.hprec[k].map(R).join(' → '):''}`,S.silo[k]?`<button data-a="venderg:${k}">Transportadora (−10%)</button>`:'')).join(''))},
 banco(){abrirMod(`<h3>Banco</h3><p>Seguro da safra: <b>${S.seguro?'contratado':'sem seguro'}</b> · R$ 40 por hectare plantado ao mês; paga parte da perda quando a safra sai abaixo de 60%.</p><p><button data-a="seguro">${S.seguro?'Cancelar seguro':'Contratar seguro'}</button></p><p>Dívida: <b>${R(S.divida)}</b> · juros de 1,2% ao mês.</p><button data-a="emp:100000">Pegar ${R(100000)}</button> <button data-a="pagar">Pagar até ${R(100000)}</button><p><button data-a="zerar">Recomeçar o jogo</button></p>`)},
 contratos(){const l=ofertas().map(c=>({c,s:servico(c)})).sort((a,b)=>!!b.s.minha-!!a.s.minha||b.s.recebe-a.s.recebe);
  abrirMod('<h3>Prestar serviços aos vizinhos</h3><small>Arar, plantar, colher e outros serviços, por empreitada. Com a sua máquina você recebe o valor cheio; sem ela, o aluguel sai do pagamento. O diesel sai na hora de aceitar. Pedidos novos todo mês.</small>'+(l.length?l.map(({c,s})=>lin('m'+MAQ[c.maq].m,`<b>${nomeServico(c)}</b> · ${c.ha} ha`,`${c.quem}, ${c.local}<br>${s.minha?'✅ com a sua máquina':`alugada (−${R(s.aluguel)})`} · você recebe <b>${R(s.recebe)}</b> · diesel ${R(c.gasto)}`,`<button data-a="aceitar:${c.id}">${s.minha?'Usar a minha':'Alugar e fazer'}</button>`)).join(''):'<p>Todos os pedidos deste mês foram feitos. Volte no mês que vem.</p>'))},
 hist(){abrirMod('<h3>Relatórios de safra</h3>'+(S.hist.length?S.hist.map(htmlRel).join(''):'<p>Nenhuma colheita ainda.</p>')+'<h3>Diário</h3>'+S.msg.map(m=>`<small>${m}</small>`).join(''))},
 copia(){salvar();abrirMod(`<h3>Guardar ou levar o jogo</h3><small>O jogo fica salvo só neste navegador. Copie o texto abaixo e guarde; para continuar em outro aparelho, cole aqui e toque em Carregar.</small><textarea rows="7" style="width:100%;box-sizing:border-box;margin:8px 0">${JSON.stringify(S).replace(/&/g,'&amp;').replace(/</g,'')}</textarea><button data-a="copiar">Copiar</button> <button data-a="restaurar">Carregar o texto</button>`)},
 ajuda(){abrirMod(`<h3>Como jogar</h3><p><button data-a="copia">💾 Guardar ou levar o jogo</button></p><ol><li>Em <b>Terras</b>, escolha o distrito e compre um lote (comece por um pequeno).</li><li>Faça a <b>análise de solo</b>. Na <b>Garagem</b>, escolha o trator, engate o implemento e trabalhe no talhão dirigindo ou chame o ajudante: cate pedras, faça calagem, subsole, are e gradeie.</li><li>Plante de preferência de <b>janeiro a abril</b> (quadra chuvosa). No seco, use lote com água.</li><li>Cuide: adubo, irrigação, mato e pragas. Respeite a carência e use EPI. Com chuva não se colhe nem se pulveriza.</li><li>Colha, guarde no silo e venda quando o preço subir.</li><li><b>Eucalipto</b>: plante as mudas, corte com a colhedora florestal, leve as toras com o caminhão toreiro e venda ou serre na serraria do Sítio.</li><li>Depois da colheita há palhada: dá para fazer <b>plantio direto</b>.</li></ol><small>Lotes, preços, prazos e produtividades são simplificados e fictícios. Para uso no campo, consulte um engenheiro agrônomo.</small>`)}};
const CORES={milho:'#c9a016',feijao:'#4d8b31',arroz:'#3f9d8f',mandioca:'#8a7a3a',melancia:'#2f6f4f',cana:'#6aa84f',caju:'#c0562f',coco:'#3b7a57',eucalipto:'#5b8c7e'};
const CATS={trat:['Tratores',[]],colh:['Colheitadeiras',['colG','colM','colA','colC','colMd','colF']],solo:['Preparo do solo',['arado','grade','calc','sub','pedra','roca','rolo','tritur']],plant:['Plantio e tratos',['plant','plantMd','adub','pulv','capin','irrig']],trans:['Transporte e palha',['carreta','caminhao','toreiro','enfard']],equipe:['Equipe e EPI',[]]};
let lojaCat='colh',lojaSel=null;
/* quais compras saem rodando do pátio da concessionária */
const tipoRua=k=>/^col[GMA]$/.test(k)?'colheitadeira':k==='roca'?'rocadeira':k==='caminhao'?'caminhao':'';
function retirar(tipo,nome){abrirMod(`<h3>Compra feita: ${nome}</h3><p>O veículo está no pátio da concessionária. Quer retirar agora e dirigir até a sua terra?</p><p><button data-a="patio:${tipo}">🅿️ Ir ao pátio retirar</button> <button data-a="cat:${lojaCat}">Deixar para depois</button></p>`)}
function loja(){const abas='<div class="fabas">'+Object.entries(CATS).map(([k,c])=>`<button data-a="cat:${k}" class="${k===lojaCat?'on':''}">${c[0]}</button>`).join('')+'</div>';
 let h=`<h3>Loja de máquinas</h3><small>Saldo: ${R(S.din)}. Sem máquina própria o serviço é alugado; com a própria você paga só o diesel.</small>${abas}`;
 if(lojaCat==='equipe')return abrirMod(h+lin(null,'Funcionários',`${S.func} contratado(s) · R$ 2.100 por mês cada · ${capacidade()} serviço(s) ao mesmo tempo`,`<button data-a="func:1">Contratar</button> <button data-a="func:-1">Dispensar</button>`)+lin(null,'Kit EPI completo','Obrigatório para aplicar defensivos · R$ 900',S.epi?'✔ comprado':'<button data-a="epi">Comprar</button>'));
 const trat=lojaCat==='trat',ids=trat?Object.keys(TRATORES):CATS[lojaCat][1];
 if(!ids.includes(lojaSel))lojaSel=ids[0];
 const k=lojaSel,m=trat?TRATORES[k]:MAQ[k],meu=trat?S.trat[k]!==undefined:S.frota[k]!==undefined;
 const fichas=trat?[['Classe',k],['Preço',R(m.preco)]]:[['Preço',R(m.preco)],['Aluguel',m.alug?R(m.alug)+'/ha':'—'],['Trabalho',m.vel?m.vel+' ha/dia':'leva a safra'],['Diesel',m.L+' L/ha'],['Trator',m.trator?'classe '+m.trator+' ou maior':'não precisa']];
 if(meu&&!trat)fichas.push(['Conservação',Math.round(S.frota[k])+'%']);
 h+=`<div class="fdest"><img src="faz/m${m.m}.webp" alt=""><div><b>${m.n}</b>${fichas.map(([a,b])=>`<p><span>${a}</span>${b}</p>`).join('')}<div class="ops">`+
  (trat||tipoRua(k)?'<button data-a="concessionaria">🏬 Ver na concessionária (3D)</button>':'')+(meu&&(trat||tipoRua(k))?`<button data-a="patio:${trat?'trator'+k:tipoRua(k)}">🅿️ Retirar no pátio e dirigir</button>`:'')+(trat?(meu?`✔ seu <button data-a="vtrat:${k}">Vender ${R(m.preco*.6)}</button>`:`<button data-a="trat:${k}">Comprar</button>`):(meu?`<button data-a="consertar:${k}">Revisar ${R(m.preco*(100-S.frota[k])/100*.12)}</button><button data-a="vender:${k}">Vender</button>`:`<button data-a="maq:${k}">Comprar</button>`))+'</div></div></div>';
 if(k==='colG'||k==='colM'){h+='<h4>Configurar: rodado</h4>'+lin(null,S.esteira[k]?'Esteiras':'Pneus',S.esteira[k]?'Não compactam solo molhado.':'Em solo molhado, compactam a terra na colheita.',
   S.esteira[k]?'✔ esteiras':meu?`<button data-a="esteira:${k}">Trocar por esteiras ${R(ESTEIRA)}</button>`:'compre a máquina primeiro')}
 if(k==='colG'||k==='colM'||k==='colA'){h+='<h4>Plataformas de corte (compradas à parte)</h4>'+Object.entries(PLAT).filter(([p])=>(k==='colA')===(p==='arroz')).map(([p,x])=>lin(null,x.n,R(x.preco),S.plat[p]?'✔ sua':`<button data-a="plat:${p}">Comprar</button>`)).join('')}
 h+='<div class="fgrade">'+ids.map(i=>{const x=trat?TRATORES[i]:MAQ[i];return`<button data-a="sel:${i}" class="${i===k?'on':''}"><img src="faz/m${x.m}.webp" alt=""><small>${x.n}</small></button>`}).join('')+'</div>';
 abrirMod(h)}
const htmlRel=r=>`<div class="flin sem"><div><b>${r.c}</b> em ${r.lote} (${r.quando}): ${r.q} t<small>${r.venda?`Vendido por ${R(r.venda)} · `:''}Custo ${R(r.custo)}${r.venda?` · ${r.venda>=r.custo?'lucro':'prejuízo'} de ${R(Math.abs(r.venda-r.custo))}`:''} · ${Object.entries(r.f).map(([k,v])=>`${k} ${Math.round(v*100)}%`).join(' · ')}</small></div><span></span></div>`;
function relatorio(r){abrirMod('<h3>Colheita concluída</h3>'+htmlRel(r)+'<small>Cada porcentagem abaixo de 100% mostra o que tirou produção.</small>')}
function hud(){const{m,d,a}=data();el.querySelector('#fdin').textContent=R(S.din);el.querySelector('#fdata').textContent=`${d}/${MESES[m]}/${a} ${['☀️','🌧️','⛈️'][S.chove||0]}`}
/* loja da concessionária: o que se compra aqui sai rodando do pátio */
const CARROS={picape_t:{n:'Caminhonete Sertão 4x2',p:95000,f:[['Uso','Lida diária'],['Velocidade','boa'],['Na terra','regular']]},
 picape_4:{n:'Caminhonete Jangada 4x4',p:145000,f:[['Uso','Estrada de terra e roça'],['Velocidade','boa'],['Na terra','a melhor']]},
 picape_l:{n:'Caminhonete Falésia Top',p:210000,f:[['Uso','Passeio e trabalho'],['Velocidade','a maior'],['Na terra','boa']]},
 kombi:{n:'Kombi',p:45000,f:[['Na fazenda','só para dirigir']]},buggy:{n:'Buggy',p:38000,f:[['Na fazenda','só para dirigir']]},
 van:{n:'Van',p:120000,f:[['Na fazenda','só para dirigir']]}};
const COLH=['colG','colM','colA'];
function itensLoja(){const l=Object.entries(CARROS).map(([k,c])=>({id:'c:'+k,aba:'carros',tipo:k,nome:c.n,preco:c.p,ficha:c.f,meu:!!(S.carros||{})[k]}));
 for(const[p,t]of Object.entries(TRATORES))l.push({id:'t:'+p,aba:'tratores',tipo:'trator'+p,nome:t.n,preco:t.preco,ficha:[['Classe',p],['Puxa implementos','até classe '+p]],meu:S.trat[p]!==undefined});
 for(const k of[...COLH,'roca']){const m=MAQ[k];if(m)l.push({id:'m:'+k,aba:'colheita',tipo:tipoRua(k),nome:m.n,preco:m.preco,ficha:[['Trabalho',m.vel?m.vel+' ha/dia':'leva a safra'],['Diesel',m.L+' L/ha']],meu:S.frota[k]!==undefined})}
 const c=MAQ.caminhao;l.push({id:'m:caminhao',aba:'carros',tipo:'caminhao',nome:c.n,preco:c.preco,ficha:[['Carga por viagem','40 t até o ponto de venda']],meu:S.frota.caminhao!==undefined});
 for(const i of l){const[t,k]=i.id.split(':');if(COLH.includes(k)){const p=k==='colA'?['arroz']:['graos','milho'];i.ficha.push(['Plataforma de corte',p.some(x=>S.plat[x])?'✔ tem':'comprar à parte, senão aluga'])}
  if(!i.meu)continue;
  if(t==='t')i.venda=TRATORES[k].preco*.6;
  if(t==='m'){i.venda=MAQ[k].preco*.6*S.frota[k]/100;i.revisao=MAQ[k].preco*(100-S.frota[k])/100*.12;i.ficha.push(['Conservação',Math.round(S.frota[k])+'%'])}
  if(t==='c')i.venda=CARROS[k].p*.6}
 return l}
/* o trator escolhido tem que ser um que você ainda tem */
function ajustaTrator(){if(S.trat[tratorSel]===undefined){const o=Object.keys(S.trat).sort().pop();if(o)tratorSel=o}}
function concessionaria(daEstrada){const veio=()=>daEstrada&&Estrada.ativa();
 const ok=typeof Loja!=='undefined'&&Loja.abrir({itens:itensLoja,saldo:()=>S.din,
  comprar:id=>{const it=itensLoja().find(i=>i.id===id);if(!it||it.meu)return false;if(S.din<it.preco){Som.toca('erro');toast('Dinheiro insuficiente.');return false}S.din-=it.preco;const[c,k]=id.split(':');
   if(c==='c')(S.carros??={})[k]=100;else if(c==='t')S.trat[k]=100;else S.frota[k]=100;ajustaTrator();Som.toca('comprar');salvar();hud();toast(`Compra feita: ${it.nome}. Está no pátio.`);return true},
  retirar:id=>{const it=itensLoja().find(i=>i.id===id);if(!it)return;if(it.tipo.startsWith('trator'))tratorSel=it.tipo.slice(6);if(veio())Estrada.retirar(it.tipo);else estrada(it.tipo)},
  vender:id=>{const it=itensLoja().find(i=>i.id===id);if(!it||!it.meu)return false;const[c,k]=id.split(':');
   S.din+=it.venda;if(c==='c')delete S.carros[k];else if(c==='t')delete S.trat[k];else{delete S.frota[k];delete S.esteira[k]}
   ajustaTrator();salvar();hud();toast(`Vendido: ${it.nome} por ${R(it.venda)}.`);return true},
  revisar:id=>{const it=itensLoja().find(i=>i.id===id),k=id.split(':')[1];if(!it||!it.revisao)return false;if(S.din<it.revisao){Som.toca('erro');toast('Dinheiro insuficiente.');return false}S.din-=it.revisao;S.frota[k]=100;salvar();hud();return true},
  implementos:aba=>{if(veio())Estrada.sair();lojaCat=aba==='colheita'?'colh':'solo';lojaSel=null;loja()},
  sair:()=>{hud();sujo=true;
   /* se vendeu o veículo que estava dirigindo, volta para a picape da fazenda */
   if(veio()){const t=Estrada.estado().eu.tipo;if(t!=='picape'&&!meusVeiculos().includes(t))Estrada.retirar('picape')}}});
 if(!ok)toast('Este aparelho não conseguiu abrir a loja em 3D.')}
/* entrega da safra nos pontos de venda: a carga depende do veículo que chegou */
const PONTOS={sede:['Mercado de Beberibe',1],parajuru:['Porto de Parajuru',1.08],itapeim:['Cooperativa do Itapeim',1.04]};
const cargaDe=t=>t==='caminhao'?40:/^trator/.test(t)?(S.frota.carreta!==undefined?20:0):/^picape/.test(t)?3:0;
const precoNo=(p,k)=>Math.round(S.precos[k]*PONTOS[p][1]*(1+.05*Math.sin(data().m*1.7+Object.keys(PONTOS).indexOf(p)*2)));
function venda(p,tipo){const cap=cargaDe(tipo);return{nome:PONTOS[p][0],cap,
 motivo:cap?'':/^trator/.test(tipo)?'O trator precisa de carreta para levar carga (compre em Implementos).':'Este veículo não leva carga. Venha de picape, trator com carreta ou caminhão.',
 itens:Object.entries(S.silo).filter(([k,t])=>t>=.05).map(([k,t])=>({k,n:CULT[k].n,tem:+t.toFixed(1),leva:+Math.min(t,cap).toFixed(1),preco:precoNo(p,k)}))}}
function entregar(p,tipo,k){const t=Math.min(S.silo[k]||0,cargaDe(tipo));if(t<=0)return false;const v=t*precoNo(p,k);S.din+=v;S.silo[k]-=t;if(S.silo[k]<.05)delete S.silo[k];Som.toca('moedas');aviso(`${PONTOS[p][0]}: ${t.toFixed(1)} t de ${CULT[k].n} por ${R(v)}.`);salvar();hud();return true}
const meusVeiculos=()=>[...Object.keys(S.trat).map(k=>'trator'+k),...(['colG','colM','colA'].some(k=>S.frota[k]!==undefined)?['colheitadeira']:[]),...(S.frota.roca!==undefined?['rocadeira']:[]),...(S.frota.caminhao!==undefined?['caminhao']:[]),...Object.keys(S.carros||{})];
/* dirigir entre os distritos com o que foi comprado */
function estrada(patio){mod.style.display='none';Campo3D.mostrar(false);el.classList.remove('fdir');Som.parar_tudo();
 const ok=typeof Estrada!=="undefined"&&Estrada.abrir({distrito:dist,patio,
  lotes:()=>LOTES.filter(l=>S.lotes[l.id]).map(l=>({id:l.id,n:l.n,ha:l.ha,d:l.d})),
  veiculos:meusVeiculos,
  chove:()=>S.chove||0,loja:()=>concessionaria(true),venda,entregar,
  aoSair:(id,tipo)=>{antes=performance.now();if(/^trator\d/.test(tipo||''))tratorSel=tipo.slice(6);if(id&&S.lotes[id])ver(id);else{painel();hud();sujo=true}}});
 if(!ok)toast('Este aparelho não conseguiu abrir o modo estrada em 3D.')}
function ver(id){cena='lote';atualL=id;dist=lote(id).d;mod.style.display='none';painel();hud();sujo=true}

function esconder(sim){el.classList.toggle('fsem',sim);const b=el.querySelector('[data-a="esconder"]');b.classList.toggle('on',sim);b.querySelector('span').textContent=sim?' Mostrar':' Esconder';
 try{localStorage.setItem('safra-esconder',sim?'1':'')}catch(e){}sujo=true}
try{if(localStorage.getItem('safra-esconder'))esconder(true)}catch(e){}
addEventListener('mousecam',e=>el.querySelector('[data-a="mouse"]').classList.toggle('on',e.detail));
el.addEventListener('input',e=>{const k=e.target.dataset.vol;if(!k)return;VOL[k]=e.target.value/100;e.target.nextElementSibling.textContent=e.target.value+'%';
 try{localStorage.setItem('safra-volumes',JSON.stringify(VOL))}catch(x){}somMotor();tocarSom()});
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.s){const r=Sitio.acao(b.dataset.s);salvar();painel();if(mod.style.display==='grid'&&cx.dataset.tela)telaLocais(cx.dataset.tela);hud();sujo=true;return r}
 if(b.dataset.op){iniciar(atualL,b.dataset.op);const j=S.jobs.find(j=>j.l===atualL&&j.op===b.dataset.op);
  if(j){if(tipo3(j))j.dirigir=true;else toast(j.maq?'Essa máquina ainda não tem modelo 3D: o ajudante está fazendo o serviço.':'Serviço manual: a equipe está trabalhando no lote.')}return painel(),hud()}
 const[a,p]=(b.dataset.a||'').split(':'),l=atualL&&lote(atualL);if(b.closest('.fbar,#fmenu'))mod.style.display='none';
 const gasta=v=>{if(S.din<v){Som.toca('erro');toast('Dinheiro insuficiente.');return false}S.din-=v;return true};
 if(a==='sair'){fechar();return}
 if(a==='fechar')mod.style.display='none';
 else if(a.startsWith('vel')){vel=+a[3];el.querySelectorAll('[data-a^=vel]').forEach(x=>x.classList.toggle('on',x===b))}
 else if(a==='cam'){camera=!camera;b.classList.toggle('on',camera)}
 else if(a==='som'){painelSom();tocarSom()}
 else if(a==='mouse'){MouseCam.alternar();b.blur();if(MouseCam.ligado)toast('Mexa o mouse para olhar em volta. Roda aproxima; Esc ou M solta.');return}
 else if(a==='esconder')esconder(!el.classList.contains('fsem'))
 else if(a==='mudo'){querSom=!querSom;el.querySelector('[data-a="som"]').textContent=querSom?'🔊':'🔇';tocarSom();painelSom()}
 else if(a==='demo'){cena='demo';novaDemo(p);pan2={x:0,y:0};zoom=1;mod.style.display='none'}
 else if(a==='estrada')estrada();else if(a==='concessionaria'){mod.style.display='none';concessionaria()}
 else if(a==='aerea'){cena='aerea';dist=p||dist;pan2={x:0,y:0};zoom=1;mod.style.display='none'}
 else if(a==='sitio'){mod.style.display='none';telaLocais('sitio')}
 else if(a==='seguro'){S.seguro=!S.seguro;telas.banco()}
 else if(a==='aceitar'){const c=ofertas().find(x=>x.id===p);if(c&&gasta(c.gasto)){S.contr.lista=S.contr.lista.filter(x=>x!==c);const sv=servico(c);if(sv.minha)S.frota[sv.minha]=Math.max(6,S.frota[sv.minha]-Math.min(8,c.ha*.2));demo={...c,paga:sv.recebe,contrato:true,tam:tamanho(c.ha),chave:'c'+c.id,prog:.02};if(IMG3[c.maq]){demo.serv=nomeServico(c);cenaImg(demo,c.maq,'Contrato · '+demo.serv)}cena='demo';pan2={x:0,y:0};zoom=1;mod.style.display='none'}}
 else if(a==='animais'){mod.style.display='none';telaLocais('animais')}else if(a==='estoque')Sitio.estoque();else if(a==='missoes')Sitio.missoes();
 else if(telas[a])telas[a]();
 else if(a==='dist'){dist=p;telas.terras()}
 else if(a==='cat'){lojaCat=p;lojaSel=null;loja()}
 else if(a==='sel'){lojaSel=p;loja();cx.scrollTop=0}
 else if(a==='plat'){if(gasta(PLAT[p].preco)){S.plat[p]=true;loja()}}
 else if(a==='esteira'){if(gasta(ESTEIRA)){S.esteira[p]=true;loja()}}
 else if(a==='ver')ver(p);
 else if(a==='comprar'){if(gasta(l.preco)){S.lotes[l.id]={id:l.id,...criar(l)};aviso(`Você comprou ${l.n}.`);feito('Terra comprada',`${l.n} agora é sua. Faça a análise de solo para começar.`)}}
 else if(a==='analise'){if(gasta(180)){S.lotes[l.id].analise=true;S.lotes[l.id].custo+=180}}
 else if(a==='garagem')garagem();
 else if(a==='tsel'){tratorSel=p;garagem()}
 else if(a==='carga')carga(p);
 else if(a==='plantar')abrirMod(`<h3>O que plantar em ${l.n}?</h3>`+(l.agua==='só chuva'&&!naEpoca(data().m)?'<p>⚠️ Fora de época: em terra de sequeiro, plante de janeiro a maio.</p>':'')+Object.entries(CULT).map(([k,c])=>{const op=opPlantar(k),own=maqPropria(op,tratorSel);return lin(c.img[1],c.n,`${c.dias} dias · até ${c.t} t/ha · pH ${c.ph} · ${c.agua>55?'muita água':c.agua<40?'resiste à seca':'água média'}`,`<button data-op="plantar:${k}">${R(custo(l,{...op,maq:own||op.maq},!!own))}</button>`)}).join(''));
 else if(a==='vterra'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toque de novo para vender';return}if(S.jobs.some(j=>j.l===l.id))return toast('Termine o serviço antes de vender.');S.din+=l.preco*.8;delete S.lotes[l.id];aviso(`Você vendeu ${l.n} por ${R(l.preco*.8)}.`)}
 else if(a==='vtrat'){if(S.trat[p]!==undefined){S.din+=TRATORES[p].preco*.6;delete S.trat[p];ajustaTrator();loja()}}
 else if(a==='copia')telas.copia();
 else if(a==='copiar'){const t=cx.querySelector('textarea');t.select();navigator.clipboard?.writeText(t.value).then(()=>toast('Cópia feita. Cole em um bloco de notas.'),()=>toast('Selecione o texto e copie.'));return}
 else if(a==='restaurar'){let n;const t=cx.querySelector('textarea').value.trim();try{n=!t.includes('<')&&JSON.parse(t)}catch(x){}
  if(!n||n.v!==1||!n.lotes||!Number.isFinite(n.din))return toast('Esse texto não é uma cópia do jogo.');
  if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toque de novo para carregar';return}
  S=n;completar();migrar();setTimeout(ajustaTrator);prever();for(const k in CULT)S.precos[k]??=CULT[k].preco;atualL=null;cena='aerea';mod.style.display='none';toast('Jogo carregado.')}
 else if(a==='trat'){if(gasta(TRATORES[p].preco)){S.trat[p]=100;ajustaTrator();Som.toca('comprar');retirar('trator'+p,TRATORES[p].n)}}
 else if(a==='maq'){if(gasta(MAQ[p].preco)){S.frota[p]=100;Som.toca('comprar');const t=tipoRua(p);if(t)retirar(t,MAQ[p].n);else feito('Compra feita',`${MAQ[p].n} já está na sua garagem.`)}}
 else if(a==='patio'){if(/^trator/.test(p))tratorSel=p.slice(6);estrada(p)}
 else if(a==='consertar'){if(gasta(MAQ[p].preco*(100-S.frota[p])/100*.12)){S.frota[p]=100;telas.frota()}}
 else if(a==='vender'){S.din+=MAQ[p].preco*.6*S.frota[p]/100;delete S.frota[p];delete S.esteira[p];telas.frota()}
 else if(a==='func'){S.func=Math.max(0,Math.min(8,S.func+ +p));telas.frota()}
 else if(a==='epi'){if(gasta(900)){S.epi=true;telas.frota()}}
 else if(a==='silomais'){if(gasta(60000)){S.capSilo+=300;telas.silo()}}
 else if(a==='venderg'){const v=S.silo[p]*S.precos[p]*.9;S.din+=v;Som.toca('moedas');aviso(`Venda de ${CULT[p].n}: ${R(v)}`);delete S.silo[p];feito('Entrega feita',`Safra vendida e entregue por ${R(v)}.`)}
 else if(a==='toras'){const v=(S.patio||0)*S.precos.eucalipto*(S.frota.toreiro!==undefined?1:.9);S.din+=v;S.patio=0;aviso(`Venda de toras: ${R(v)}`);feito('Entrega feita',`Toras vendidas e entregues por ${R(v)}.`)}
 else if(a==='serrar'){Sitio.serrar(S.patio||0);aviso(`${(S.patio||0).toFixed(0)} t de toras foram para a serraria.`);S.patio=0;telas.silo()}
 else if(a==='emp'){if(S.divida<500000){S.din+=+p;S.divida+=+p}else toast('Limite de crédito atingido.');telas.banco()}
 else if(a==='pagar'){const v=Math.min(100000,S.divida,Math.max(0,S.din));S.din-=v;S.divida-=v;telas.banco()}
 else if(a==='zerar'){if(b.dataset.ok){S=novo();completar();setTimeout(ajustaTrator);prever();for(const k in CULT)S.precos[k]=CULT[k].preco;atualL=null;mod.style.display='none'}else{b.dataset.ok=1;b.textContent='Toque de novo para apagar tudo';return}}
 salvar();painel();hud();sujo=true});
let dedos=new Map(),pinca=0;
let ini=null;cv.onpointerdown=e=>{ini=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);pinca=0};
cv.onpointermove=e=>{const a=dedos.get(e.pointerId);if(!a)return;dedos.set(e.pointerId,[e.clientX,e.clientY]);
 if(dedos.size===2){const[p,q]=[...dedos.values()],h=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pinca)zoom=lim(zoom*h/pinca,cena==='aerea'?1:.4,4);pinca=h}else{pan2.x+=(e.clientX-a[0])*devicePixelRatio;pan2.y+=(e.clientY-a[1])*devicePixelRatio}sujo=true};
cv.onpointerup=cv.onpointercancel=e=>{if((cena==='aerea'||cena==='sitio')&&e.type==='pointerup'&&ini&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<8){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*devicePixelRatio,y=(e.clientY-r.top)*devicePixelRatio;if(cena==='sitio')Sitio.toque(x,y);else{const t=toqueA.find(([,p])=>noPoligono(x,y,p));if(t)ver(t[0])}}dedos.delete(e.pointerId);pinca=0};
cv.onwheel=e=>{e.preventDefault();zoom=lim(zoom*Math.exp(-e.deltaY*.0012),cena==='aerea'?1:.4,4);sujo=true};
let ultP=0;
/* o que se ouve na fazenda: o campo 3D manda; sem ele, o serviço que está rodando */
let trovaoEm=0,galoEm=0;
function somMotor(){let tipo=null,forca=.5,re=false,impl=false,outro=null;
 if(aberto&&querSom&&mod.style.display!=='grid'){const c=Campo3D.ouvir&&Campo3D.ouvir();
  if(c&&(c.manual||vel)){({tipo,forca,re,impl}=c)}
  else if(!c&&vel){const j=cena==='demo'?{maq:demo.maq}:cena==='lote'&&S.jobs.find(j=>j.l===atualL&&j.maq);
   if(j){if(/^col[GMACF]$/.test(j.maq))tipo='colheitadeira';else if(j.maq==='pulv')outro='motor-pulverizador';else if(j.maq==='irrig')outro='motor-irrigacao';else tipo='trator2'}}}
 if(outro)Som.laco('motor',outro,.8);else Som.motor(tipo,forca);
 /* tempo e campo: chuva, trovão e o galo */
 const fora=aberto&&querSom,chove=fora?S.chove||0:0,agora=performance.now();
 Som.laco('chuva','chuva',chove?(chove>1?.9:.55):0,1,'efeitos');
 if(chove>1&&agora>trovaoEm){trovaoEm=agora+12000+Math.random()*12000;Som.toca('trovao',.7)}
 if(fora&&!chove&&agora>galoEm){if(galoEm)Som.toca('galo',.4);galoEm=agora+40000+Math.random()*40000}
 Som.laco('re','re',re?.8:0,1,'efeitos');Som.laco('impl','implemento',impl?.8:0,1,'efeitos');
 Som.vol.motor=VOL.motor;Som.vol.efeitos=VOL.efeitos;
 musica.volume=tipo||outro?VOL.musica*.45:VOL.musica}
function quadro(t){if(!aberto)return;requestAnimationFrame(quadro);const dt=Math.min(.2,(t-antes)/1000||0);antes=t;el.classList.toggle('faer',cena==='aerea');
 if(typeof Estrada!=="undefined"&&Estrada.ativa())return; /* na estrada o tempo da fazenda fica parado */

 /* calendário: 1 dia a cada 10 s (com serviço no lote, no ritmo dele); o ⏩ corre 8 vezes; o treino não gasta tempo */
 if(mod.style.display!=='grid'&&vel&&!(cena==='demo'&&!demo?.contrato)){const h=colh3d(),servico=!!h?.job||S.jobs.some(j=>j.l===atualL);acum+=dt*(vel===4&&!servico?8:vel)/(h?.job?Math.max(3,T3[h.op]*h.tam*1.3/h.job.dur):servico?3:10);if(acum>=1){acum-=1;passarDia();if(!tocando)painel();hud()}
  if(S.jobs.length)sujo=true}
 if(cena==='sitio')sujo=true;
 somMotor();
 if(sujo||t-ultP>500){ultP=t;sujo=false;desenhar()}
 ver3d(dt)}
function abrir(id){dist=id||dist;aberto=true;el.style.display='block';window.pausarPlaneta?.();tocarSom();
 const meu=Object.keys(S.lotes).find(k=>lote(k).d===dist);atualL=meu||LOTES.find(l=>l.d===dist).id;pan2={x:0,y:0};zoom=1;cena='aerea';mod.style.display='none';painel();hud();antes=performance.now();requestAnimationFrame(quadro);}
function fechar(){aberto=false;MouseCam.ligar(false);Campo3D.mostrar(false);el.classList.remove('fdir');Som.parar_tudo();el.style.display='none';musica.pause();salvar();window.voltarPlaneta?.(querSom)}
Sitio.ligar({S:()=>S,data,aviso,toast,R,lim,med,lin,pronta,abrirMod,painel,dist:()=>dist,fazendas:()=>D,nomeFaz:id=>D.find(d=>d.id===id).nome,irFaz:id=>{dist=id},pasto:abrirPasto});
function abrirPasto(){mod.style.display='none';Pasto.abrir({dist:()=>dist,data:()=>el.querySelector('#fdata').textContent,milho:()=>S.silo.milho||0,R,aviso,din:()=>S.din,acao:a=>{Sitio.acao(a);salvar();painel();hud();sujo=true},voltar:()=>{painel();hud();sujo=true}})}
window.Fazenda={abrir,estado:()=>S,naTela:()=>cena==='lote'?atualL:null,nome:id=>lote(id).n,dia:passarDia,ver,iniciar,jobs:()=>S.jobs};
})();
