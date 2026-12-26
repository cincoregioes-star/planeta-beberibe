// Conteúdo do Planeta Beberibe. Edite textos, locais e pinos aqui.
// lugar: [id, nome, x%, y%, texto, cena para o Flow, confirmar?]
const DISTRITOS = [
{ id:'sede', nome:'Beberibe (Sede)', cor:'#e8873a', mapa:[365,185],
  resumo:'Sede do município, a cerca de 80 km de Fortaleza. Guarda o centro histórico e o litoral das falésias coloridas.',
  dados:['Distrito criado em 1883; município instalado em 1892','Antigos nomes: Uruanda e Sítio Lucas','Padroeiros: Jesus, Maria e José (festa em dezembro)','Rio Choró na divisa com Cascavel'],
  aerea:'o centro de uma pequena cidade cearense com praça e igreja no meio da imagem; à direita e no alto o oceano Atlântico verde-azulado com falésias de areia colorida (vermelho, ocre, branco) e dunas claras; no canto superior esquerdo a foz de um rio; coqueiros, casas de telhado cerâmico e estradas',
  lugares:[
   ['matriz','Igreja Matriz de Jesus, Maria e José',52,47,'Nasceu de uma capela. A tradição conta que foi erguida em cumprimento de uma promessa feita após um naufrágio. A igreja inaugurada em 1875 ajudou o povoado a crescer.','Igreja matriz católica de cidade do interior do Ceará, fachada clara, torre, praça arborizada à frente, famílias caminhando no fim da tarde'],
   ['memorial','Memorial de Beberibe',37,45,'Espaço que guarda a memória da cidade. Junto com a Matriz, faz parte do roteiro do centro histórico usado em aulas de educação patrimonial.','Museu memorial em um casarão histórico nordestino, portas altas de madeira, estudantes visitando com a professora',true],
   ['morro-branco','Praia de Morro Branco',76,38,'O cartão-postal de Beberibe: falésias de areias coloridas, dunas e jangadas. Já foi cenário de novelas e minisséries.','Praia tropical com falésias altas de areia colorida, mar verde, jangadas com velas na areia, coqueiros e mirante no alto'],
   ['labirinto','Labirinto das Falésias',81,57,'Passagens estreitas entre paredões coloridos, dentro do Monumento Natural das Falésias, criado em 2004 para protegê-las. A visita é feita com guia.','Caminho estreito entre paredões de areia em tons de vermelho, amarelo, rosa e branco, um guia local conduzindo visitantes'],
   ['artesanato','Artesanato de areia colorida',62,62,'No Centro de Artesanato Professor José Edir Ribeiro, artesãos montam paisagens dentro de garrafinhas com areia colorida (silicografia).','Close das mãos de um artesão cearense montando uma paisagem com areia colorida dentro de uma garrafa de vidro, prateleiras cheias de garrafinhas ao fundo'],
   ['fontes','Praia das Fontes',90,74,'Recebe esse nome pelas nascentes de água doce que brotam das falésias à beira-mar.','Praia com falésias avermelhadas de onde jorram bicas de água doce sobre a areia, crianças se refrescando, mar calmo'],
   ['gruta','Gruta da Mãe d’Água',81,27,'Perto da Praia das Fontes, reúne formações de falésia e fontes de água doce.','Gruta esculpida em falésia costeira com água doce escorrendo, luz do sol entrando, ondas do mar na entrada'],
   ['diogo','Praia do Diogo',94,56,'Continuação da Praia das Fontes, mais estreita por causa das falésias, com várias bicas d’água e um povoado de pescadores.','Faixa estreita de praia entre falésias e mar, bicas de água, casas simples de pescadores e redes estendidas'],
   ['choro','Foz do Rio Choró',14,17,'Onde o Rio Choró encontra o mar. É uma das paradas dos passeios de buggy.','Encontro de um rio com o oceano visto de cima, bancos de areia, mangue, um buggy colorido nas dunas']
  ]},
{ id:'sucatinga', nome:'Sucatinga', cor:'#3fae6a', mapa:[462,284],
  resumo:'Um dos distritos mais antigos, com praia de jangadeiros e lagoas.',
  dados:['Criado pela Câmara de Cascavel em 1833; primeira povoação chamada Mamoeiro','Integra Beberibe desde 1951','Nome de origem indígena ligado à caça','Festa de Nossa Senhora da Penha'],
  aerea:'litoral cearense com oceano no alto à direita, uma vila de pescadores na praia com jangadas, ao centro uma vila com igrejinha, à esquerda uma grande lagoa de água clara cercada de dunas e coqueiros, estradas de areia',
  lugares:[
   ['barra','Barra da Sucatinga',84,52,'Vila de pescadores com forte atividade de jangadas. Foi cenário da novela Tropicaliente (1994) e do programa No Limite (2000).','Vila de pescadores à beira-mar com várias jangadas de vela branca, pescadores adultos puxando rede na areia'],
   ['uruau','Lagoa do Uruaú',18,32,'Grande lagoa de águas calmas e rasas, boa para banho e esportes com vento, parada dos passeios de buggy.','Grande lagoa de água doce cristalina cercada por dunas brancas, velas de kitesurfe, barracas de palha e buggy na margem'],
   ['penha','Igreja de Nossa Senhora da Penha',50,49,'A festa da padroeira é uma das principais celebrações do distrito.','Igrejinha nordestina enfeitada com bandeirinhas, procissão de moradores ao entardecer',true],
   ['vila','Vila de Sucatinga',44,72,'Centro do distrito, ponto de encontro das comunidades vizinhas.','Rua principal de uma vila do litoral cearense, casas coloridas, pequeno comércio, crianças indo para a escola',true]
  ]},
{ id:'parajuru', nome:'Parajuru', cor:'#2f9fd6', mapa:[700,437],
  resumo:'No extremo leste, onde o Rio Pirangi chega ao mar. Ventos fortes fazem dele um ponto de kitesurfe.',
  dados:['Já se chamou Barrinha; recebeu o nome Parajuru em 1943','Foi município entre 1963 e 1965','Padroeiro: Bom Jesus dos Navegantes','Parque eólico Praias de Parajuru'],
  aerea:'uma vila litorânea ao centro, o oceano no alto e à direita, a foz de um rio largo com bancos de areia e manguezal à direita, lagoas, coqueirais e aerogeradores brancos à esquerda',
  lugares:[
   ['praia','Praia de Parajuru',66,23,'Praia tranquila, de pescadores, com coqueiros e jangadas.','Praia larga e tranquila com coqueiral, jangadas coloridas e pescadores adultos consertando redes'],
   ['pirangi','Foz do Rio Pirangi e kitesurfe',61,47,'O encontro do rio com o mar forma uma lagoa de água lisa e banco de areia, muito procurada para kitesurfe, sobretudo de agosto a fevereiro.','Foz de rio formando lagoa rasa e lisa, várias pipas de kitesurfe coloridas, banco de areia e mar ao fundo'],
   ['mangue','Manguezal do Pirangi',68,85,'O mangue é berçário de peixes e caranguejos e protege as margens do rio.','Manguezal com raízes aéreas na maré baixa, caranguejos, garças e uma canoa de madeira'],
   ['navegantes','Igreja Bom Jesus dos Navegantes',37,41,'Construída com a ajuda da comunidade, em especial dos pescadores. A festa do padroeiro marca o distrito.','Igreja de vila de pescadores, fachada clara, pequenas embarcações enfeitadas em procissão'],
   ['eolico','Parque eólico',9,34,'Os ventos constantes do litoral movem aerogeradores que produzem energia limpa.','Fileira de grandes aerogeradores brancos sobre dunas e vegetação costeira, céu azul']
  ]},
{ id:'paripueira', nome:'Paripueira', cor:'#b65fc4', mapa:[620,422],
  resumo:'Distrito das lagoas e das comunidades pesqueiras, onde fica a Prainha do Canto Verde.',
  dados:['Distrito recriado em 1938, com terras de Sucatinga e Itapeim','Cerca de 39 km da sede','Nome tupi, lido como “antigo pesqueiro”','Festas de São Francisco e Nossa Senhora da Penha'],
  aerea:'litoral com oceano no alto à direita e uma comunidade de pescadores na praia, dunas móveis claras, várias lagoas azuis e uma vila com igreja ao centro, carnaúbas e roçados',
  lugares:[
   ['canto-verde','Prainha do Canto Verde',78,30,'Comunidade de pesca artesanal reconhecida por sua organização. A Reserva Extrativista marinha foi criada em 2009 para proteger seu modo de vida.','Comunidade tradicional de pescadores, jangadas de vela na praia, peixes frescos sendo divididos, escola simples ao fundo'],
   ['lagoas','Lagoa de Paripueira',26,31,'As lagoas abastecem as comunidades e enfeitam a paisagem entre as dunas.','Lagoa azul entre dunas e carnaúbas, aves e uma pequena canoa'],
   ['vila','Vila de Paripueira',49,48,'Sede do distrito, com sua igreja e as festas religiosas.','Praça de vila cearense com igreja, bandeirinhas de festa e barracas de comidas típicas'],
   ['dunas','Dunas móveis',38,15,'Areias levadas pelo vento, que mudam de lugar ao longo do ano.','Grandes dunas móveis brancas com marcas do vento, o mar ao longe']
  ]},
{ id:'itapeim', nome:'Itapeim', cor:'#d9b23a', mapa:[381,403],
  resumo:'Distrito do interior, ao sul da sede, no vale do Rio Pirangi.',
  dados:['Antigo nome: Cruzeiro','Integra Beberibe desde 1951; foi município entre 1963 e 1965','Padroeiro: São Sebastião'],
  aerea:'interior do Ceará com uma vila com praça e igreja ao centro, um rio com margens verdes cruzando a parte de baixo, carnaubais, roçados, casas de sítio e estradas de terra',
  lugares:[
   ['vila','Vila de Itapeim',46,35,'Sede do distrito, que tem cartório de registro civil próprio.','Vila do interior do Ceará com praça, comércio pequeno, bicicletas e moradores conversando nas calçadas'],
   ['sebastiao','Festa de São Sebastião',58,23,'A festa do padroeiro reúne as comunidades do distrito.','Festa de padroeiro à noite em vila nordestina, igreja iluminada, bandeirinhas, forró na praça',true],
   ['rio','Várzea do Rio Pirangi',38,85,'O Pirangi atravessa o município e segue até o mar em Parajuru. Suas várzeas sustentam plantios e criação.','Rio com várzea verde, carnaubeiras, agricultor adulto irrigando plantação, gado ao longe']
  ]},
{ id:'serra', nome:'Serra do Félix', cor:'#9c6b43', mapa:[312,595],
  resumo:'No sertão, a sudoeste. É onde fica a principal elevação de Beberibe.',
  dados:['Distrito criado em 1987 (Lei nº 11.384)','A serra é o ponto de relevo mais destacado do município','Vila com cerca de 1,1 mil moradores (Censo 2022)'],
  aerea:'sertão cearense com uma serra alongada em diagonal, coberta de caatinga, uma vila ao pé da serra no centro, açudes pequenos, roçados e estradas de terra',
  lugares:[
   ['serra','Serra do Félix',50,27,'A serra que dá nome ao distrito se destaca na paisagem quase toda plana do município.','Serra alongada coberta de caatinga verde depois da chuva, pedras, vista do alto para a planície'],
   ['vila','Vila de Serra do Félix',60,68,'Centro do distrito, com escola municipal e comércio local.','Vila sertaneja ao pé de uma serra, escola municipal, casas simples coloridas'],
   ['caatinga','Caatinga e roçados',19,47,'No sertão, a vida acompanha as chuvas: plantio de milho e feijão e criação de animais.','Roçado de milho e feijão na caatinga, mandacarus, cabras e um casal de agricultores']
  ]},
{ id:'forquilha', nome:'Forquilha', cor:'#d9534f', mapa:[495,688],
  resumo:'Distrito rural no extremo sul do município.',
  dados:['Aparece como distrito a partir de 1988','Comunidades como Encruzilhada têm escola municipal','Vila com cerca de 740 moradores (Censo 2022)'],
  aerea:'interior rural do Ceará com uma pequena vila ao centro, uma estrada reta cortando a parte de baixo, cajueiros, canaviais, roçados e pequenos açudes',
  lugares:[
   ['vila','Vila de Forquilha',37,70,'Pequena sede rural do distrito.','Pequena vila rural com capela, casas com alpendre, cajueiros'],
   ['agua','Água tratada na comunidade',79,44,'Em 2024, a estação de tratamento de água da comunidade foi reformada em parceria do projeto Águas da Diageo com o Sisar.','Pequena estação de tratamento de água em comunidade rural, moradora adulta enchendo um copo, caixa d’água elevada'],
   ['escolas','Escolas do campo',57,81,'Escolas municipais atendem as comunidades do distrito, como São Bernardo e Encruzilhada.','Escola municipal rural com pátio, professora adulta e crianças lendo à sombra de um cajueiro']
  ]}
];

const ESTILO = 'Render 3D cinematográfico realista, sol quente do Ceará, cores vivas. Sem texto, logotipo ou marca d’água. Pessoas com corpo e rosto humanos realistas, sem cara de boneco.';

const BASE = [
 ['espaco','Fundo do espaço','Céu do espaço profundo com estrelas pequenas e uma nebulosa suave em azul e roxo, centro escuro e calmo. Proporção 16:9. Sem planetas. Renderização 3D, sem textos e sem marca d’água.'],
 ['oceano','Textura do oceano','Textura quadrada 1:1 contínua (seamless) de oceano tropical visto exatamente de cima, água azul-esverdeada com pequenas ondas e reflexos, iluminação uniforme. Sem terra, sem barcos, sem horizonte. Renderização 3D, sem textos e sem marca d’água.'],
 ['rio','Textura dos rios','Textura quadrada 1:1 contínua (seamless) de água de rio vista exatamente de cima, azul-clara com ondulações suaves, iluminação uniforme. Sem margens, sem objetos. Renderização 3D, sem textos e sem marca d’água.'],
 ['nuvens','Nuvens','Textura 2:1 contínua (seamless) de nuvens brancas esparsas e finas sobre fundo totalmente preto, vistas do espaço. Renderização 3D, sem textos e sem marca d’água.']
];

function listaPrompts(){
  const out = BASE.map(b=>({slot:b[0], titulo:b[1], prompt:b[2]}));
  const onde=d=>d.id==='sede'?'Beberibe, Ceará':`distrito de ${d.nome}, Beberibe, Ceará`;
  DISTRITOS.forEach(d=>out.push({slot:'mapa-'+d.id, titulo:'Vista aérea: '+d.nome,
    prompt:`Vista aérea quase de cima, 16:9. Local: ${onde(d)}. Mostrar: ${d.aerea}. O terreno preenche a imagem até as bordas, sem céu. ${ESTILO}`}));
  DISTRITOS.forEach(d=>d.lugares.forEach(l=>out.push({slot:d.id+'-'+l[0], titulo:d.nome+': '+l[1],
    prompt:`${l[5]}. Inspirado em ${l[1]}, ${onde(d)}. 16:9, câmera levemente elevada. ${ESTILO}`})));
  return out;
}
if (typeof module!=='undefined') module.exports={DISTRITOS,listaPrompts};
