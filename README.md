# Planeta Beberibe

Jogo em 3D sobre Beberibe (CE), com o modo de fazenda **Safra Beberibe**: arar, plantar, colher e levar a safra ao silo.

Autor: Prof. Carlos Tavares.

## Como jogar
Sirva a pasta por um servidor web (GitHub Pages ou `python3 -m http.server`) e abra `index.html`.

## Extras
- `floresta.js`: colheita do eucalipto, uma fileira por passada.
- `ajuda.js`: ajudante de dúvidas e botão de instalar o app.

## Créditos
- Modelos 3D de máquinas, veículos, trem e prédios: [grab3d.com](https://grab3d.com), licença CC0.
- Casas, moinho e árvores: KayKit (Kay Lousberg), licença CC0.
- Three.js e GLTFLoader (licença MIT).

Sons de trem, buzinas, chuva, trovão e animais: Mixkit (Mixkit License). Sino: Kenney (CC0).

## Concessionária

Loja de tratores, colheitadeiras e caminhonetes em 3D (botão 🏬 Concessionária). A loja também existe no mapa da sede: dá para ir dirigindo até ela e entrar.

Som de saldo insuficiente: arquivo de efeito baixado pelo autor (error-126627).

## Regras de lavoura (inspiradas em simuladores de fazenda)

- Adubação: no máximo 2 por safra.
- Depois de milho, mandioca ou cana é preciso arar ou subsolar; plantar sem isso rende 15% menos.
- Plantio direto na palhada economiza o preparo, mas nasce mais mato. Triturar a palha rende um pouco mais.
- Arar e gradear podem trazer pedras miúdas (o dobro de desgaste): cate ou passe o rolo.
- Venda: a transportadora cobra 10%. Levando a carga (picape 3 t, trator com carreta 20 t, caminhão 40 t) ao Mercado de Beberibe, Porto de Parajuru ou Cooperativa do Itapeim, você recebe o preço do local.
- Mato em três fases (5%, 12% e 22% de perda); a capinadeira só pega mato pequeno e médio.
- Depois de 3 colheitas sem calcário a safra perde 12%.
- Em terra de sequeiro, plantar fora de janeiro a maio rende 20% menos.

## Passo a passo para iniciantes

`guia.js` acompanha o jogador do primeiro lote até a primeira venda: mostra o passo atual e acende o botão certo. Dá para pular, e a Ajuda (❓) tem o botão para refazer.
