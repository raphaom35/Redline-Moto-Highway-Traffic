# São Paulo • Paulista, Ibirapuera e Pinheiros

[Entrar na Paulista](../index.html#sp) · [Paulista durante o dia](paulista.png) · [Conversão para a Augusta à noite](augusta.png)

No menu, selecione **São Paulo • Mundo aberto** e pressione X ou Enter. O início padrão fica na Paulista, a 90 m da Augusta. Também é possível escolher os dois sentidos da Nove de Julho e da 23 de Maio. Para experimentar a primeira curva, reduza para perto de 30 km/h, incline pelo analógico esquerdo ao entrar na faixa de pedestres e centralize quando a moto alinhar com a nova rua. Pelo teclado, use W, S, A e D. Simulação leve e Arcade ajudam no alinhamento. No nível Simulação o piloto controla a saída da curva. O minimapa acompanha a posição da moto e mostra os carros em amarelo. O painel exibe a próxima transversal e a contagem de vias visitadas. Para voltar à Costa Sul, pause, saia da partida e selecione Passeio livre.

## Traçado e origem

Antes da extensão ao Ibirapuera, a malha de paulista.js e nove.js tinha 18 cruzamentos no mesmo nível, duas passagens em desnível, 27 trechos entre cruzamentos e 5,582 km de eixos em planta em escala reduzida. As ruas têm dois sentidos para permitir a exploração. O desenho é fictício, com medidas internas em metros, e não serve para navegação real. A referência para os nomes e relações entre os corredores foi a figura 1 do [Boletim Técnico 48 da CET de São Paulo](https://ssl.cetsp.com.br/media/115063/btcetsp48.pdf#page=12). Não há imagens de satélite, geometrias ou recursos de outros jogos no mapa. A galeria suspensa é estilizada. Edifícios, árvores, placas, semáforos, faixas e abrigos foram gerados localmente.

| Eixos longitudinais | Transversais |
|---|---|
| Rua São Carlos do Pinhal | Rua da Consolação e Avenida Rebouças no mesmo eixo |
| Avenida Paulista | Rua Augusta |
| Alameda Santos | Rua Pamplona |
| Rua Estados Unidos | Avenida Brigadeiro Luís Antônio |
| | Avenida Nove de Julho |

## Etapas do mundo aberto

- [x] Primeiro distrito independente no navegador, com escolha de ruas, retorno no perímetro, minimapa, placas e sinalização.
- [x] Trânsito bidirecional com a densidade escolhida no menu, frenagem e fases de semáforo. Os veículos de passagem seguem em linha reta e reaparecem nos acessos externos. Duas rotas locais adicionais usam conversões à direita quando há veículos suficientes.
- [/] Ampliar o distrito com topografia e quarteirões mais fiéis. A Nove de Julho e a 23 de Maio têm rampas. Os quarteirões ainda são planos. Os cruzamentos têm um ciclo comum, sem pedestres. O retorno nos limites reposiciona a direção da moto automaticamente.
- [/] Adicionar conversões dos motoristas e prioridade nos cruzamentos. Validar filas com a moto atravessando e com chuva.
- [x] Criar um corredor rebaixado na Nove de Julho, sob a Paulista, com acessos pelos bairros e colisão separada por altura.
- [x] Ligar a Paulista e a Brigadeiro à região do Ibirapuera e à 23 de Maio.
- [ ] Estender pela Consolação ao Centro.
- [x] Conectar a Rebouças à região de Pinheiros e à Marginal Pinheiros.
- [x] Conectar as marginais Pinheiros e Tietê.
- [ ] Adicionar Radial Leste e Avenida do Estado em distritos carregados por proximidade.
- [/] Levar o mapa ao projeto nativo com vias em spline e divisão em células. Validar no Unreal Editor.

## Verificação

Unreal/Tests/PaulistaWeb.ps1 cria uma cópia isolada no Chrome. Verifica continuidade dos eixos, bloqueio de quarteirão, conversões à direita e à esquerda com relatórios simulados, retorno no limite, três condições de iluminação, quatro orientações, ida e volta à Costa Sul e integridade do objeto de progresso. Com 35 veículos durante 60 s de tempo simulado e a moto parada, o teste verificou a linha de retenção em cada passo a 120 Hz e as sobreposições a cada 100 ms. A execução de referência terminou sem cruzar a linha no vermelho e sem sobreposições nas amostras. Não cobre todas as interações com a moto em movimento.

O ensaio de desempenho usou Chrome headless, ANGLE D3D11, NVIDIA GeForce RTX 4060 e 1184 × 665. Após 12 quadros de aquecimento, 120 quadros com avanço de 1/60 s por quadro, física, IA, HUD periódico, renderização e leitura de pixel mediram 258 FPS e 4,9 ms no percentil 95. Foram percorridos 29,46 m incluindo o aquecimento. Esse ensaio curto e sem sincronização da tela não garante o desempenho sustentado no jogo.


## Avenida Nove de Julho

[Abrir sentido Jardins](../index.html#nove) · [Abrir sentido Centro](../index.html#centro-sp) · [Acesso lateral](nove-acesso.png) · [Entrada](nove-entrada.png) · [Interior](nove-tunel.png) · [Saída](nove-saida.png)

O [comunicado da Prefeitura de São Paulo](https://prefeitura.sp.gov.br/w/t%C3%BAnel-daher-elias-cutait-antigo-nove-de-julho-ser%C3%A1-interditado-para-limpeza) identifica o Túnel Daher Elias Cutait sob a Paulista. O jogo usa uma interpretação original e reduzida. Os acessos pela São Carlos do Pinhal e pela Estados Unidos, as distâncias, o limite de 7,6 m de rebaixamento e o trecho coberto de 184 m são escolhas de projeto. A via passa sob a Paulista e a Alameda Santos. Para entrar, procure as placas laterais entre a Augusta e a Pamplona. A linha tracejada representa o trecho coberto. Não há conversão direta da Paulista para o túnel.

A geometria do piso acompanha o desnível. A inclinação longitudinal afeta a aceleração e a moto acompanha a rampa. Sob a cobertura, as luminárias, o farol e a aderência mudam gradualmente. O piso seca de forma simplificada. As duas rotas locais percorrem curvas de raio 8 m com seta e redução de velocidade. Com a densidade padrão, um veículo circula por cada rota. Os demais mantêm trajetos retos. A temporização dos sinais é comum ao distrito.

### Ensaios da iteração 9

- Unreal/Tests/NoveWeb.ps1 usa Chrome isolado, três pontos de partida, relatórios simulados e passos de 1/120 s. As travessias cobriram 539 m por sentido até sair do desnível. As duas vias superiores mantiveram a altura zero. O teste confirmou colisão com veículo no mesmo nível e separação no desnível.
- As entradas pela lateral passaram a cerca de 29 km/h iniciais, com curso horizontal completo no seco e aproximadamente 80% no molhado. No ensaio inicial, usar todo o curso no molhado provocou perda de aderência em Simulação leve. Isso é uma observação do jogo.
- Com 35 veículos e a moto parada, cada um dos dois carros locais completou quatro conversões em 180 s simulados. Não foram observadas sobreposições nas amostras de 50 ms das rotas locais. O teste usa caixas aproximadas nas curvas. Não cobre todas as combinações de velocidade e acesso.
- No túnel com 35 veículos, Chrome headless com ANGLE D3D11, RTX 4060 e 1184 × 665, um ensaio curto registrou 213 FPS e 13,1 ms no percentil 95. Foram 12 quadros de aquecimento e 120 medidos, avanço de 1/60 s por quadro, física, tráfego, renderização e sincronização por leitura de pixel. O resultado não representa FPS sustentado.
- O núcleo independente em C++ validou geometria e rotas. A cena nativa ainda não foi compilada no Unreal Editor. Nesta etapa, o tráfego de São Paulo estava disponível somente no navegador.


## 23 de Maio e Ibirapuera

[Abrir sentido Ibirapuera](../index.html#ibirapuera) · [Abrir sentido Paulista](../index.html#23-paulista) · [Mirante](ibira-panorama.png) · [Viaduto](ibira-ponte.png) · [Passagem inferior](ibira-acesso.png) · [Chuva](ibira-noite.png)

O [estudo municipal do complexo Sena Madureira](https://drive.prefeitura.sp.gov.br/cidade/secretarias/upload/meio_ambiente/arquivos/eva/4.01%20Estudo%20de%20Viabilidade%20Ambiental%20Complexo%20Viario%20Sena%20Madureira%20TEXTO%20pg%2001%20a%20319%20SIGNED.pdf#page=149) serviu como referência para os nomes dos eixos da região. A implantação, os acessos, o obelisco, o lago e a vegetação são criações próprias em ibirapuera.js. O traçado é fictício, em escala reduzida. A circulação se limita às ruas. A praça e o lago são cenográficos.

A extensão acrescenta cerca de 3,85 km de eixos à malha anterior de 5,582 km, totalizando aproximadamente 9,43 km em planta. O contador inclui dez vias da primeira versão do distrito e quatro trechos novos, a 23 de Maio, a Avenida Ibirapuera, a Rubem Berta e o contorno do parque. Os últimos trechos usam uma ampliação do minimapa. A passagem inferior não dá acesso direto à pista elevada.

### Como explorar

1. Siga pela Paulista no sentido Paraíso, passe pela Brigadeiro e vire à direita no fim da avenida para acessar a via expressa. A 23 de Maio tem três faixas por sentido. Há aberturas para retorno nas duas extremidades.
2. Para voltar, vire à direita na Rubem Berta e novamente à direita na Brigadeiro. Para passar por baixo do viaduto, entre na Avenida Ibirapuera pelo acesso da Brigadeiro.
3. Pressione M ou para cima no direcional digital para abrir o mirante durante o jogo. Gire com A/D e ajuste a altura com W/S, ou use o analógico esquerdo. Para fechar, use o mesmo atalho ou clique na barra do mirante. A função não substitui teclas ou botões remapeados.

### Verificação da iteração 10

- Unreal/Tests/ParqueWeb.ps1 em Chrome isolado verificou a pista elevada nos dois sentidos a 21 m/s, com assistência de alinhamento. A altura máxima simulada foi de 7,4 m. No ensaio de curvas a 8 m/s, comandos simulados no analógico percorreram cerca de 2,66 km entre a Paulista e o retorno pela Brigadeiro. Os testes fixaram a velocidade e retiraram o tráfego para isolar a direção.
- O teste verificou a separação entre veículos em alturas diferentes, contato no mesmo nível, bloqueio do canteiro central e a passagem inferior. Com densidade máxima há 35 veículos no distrito, dos quais 11 circulam na 23 de Maio em dois percursos com curvas de retorno. Em três minutos de simulação foram registradas 13 passagens pelo início dos percursos, sem sobreposições longitudinais detectadas entre veículos do mesmo percurso nas amostras de 100 ms. A IA da expressa não troca de faixa.
- O ensaio do mirante verificou pausa, rotação, alteração de altura e restauração da posição e velocidade. O DualSense físico não foi retestado.
- Para desempenho, o teste aquece por 12 quadros e mede 120 com avanço de 1/60 s, 35 veículos, física, renderização e leitura de pixel. Uma execução no Chrome headless com RTX 4060, ANGLE Direct3D 11, 1184 × 665 e sol alto registrou 284 FPS e 4,6 ms no percentil 95. Não representa desempenho sustentado.
- A implementação nativa simplificada usa Paulista.h e Express.h. O teste MSVC independente verificou a via elevada nos dois sentidos, 101 ajustes de densidade, viaduto, separação vertical de colisões e tráfego por três minutos. O módulo completo aguarda teste no Unreal Editor.

## Pinheiros

[Rebouças](../index.html#reboucas) · [Marginal Pinheiros](../index.html#pinheiros) · [Ponte Eusébio Matoso](../index.html#eusebio) · [Mirante](pinheiros1.png)

Na Paulista, siga em direção à Consolação, entre na Rebouças e continue além da Rua Estados Unidos. O caminho até o rio passa pela Avenida Eusébio Matoso. Atravesse a ponte central, vire à esquerda ou à direita na outra margem e retorne por uma das pontes laterais. M abre a vista do rio quando a moto estiver no novo distrito. Pressione M novamente para voltar.

A iteração 13 acrescenta aproximadamente 3,68 km de eixos em planta, com 1,08 km de ligação, 2 km de marginais e três travessias de 200 m. A malha total tem cerca de 13,11 km e 19 nomes ou trechos contabilizados. As duas margens são agrupadas no contador. O cenário original é reduzido, com cruzamentos simplificados, vias de mão dupla e pontes estilizadas. As dimensões, os arcos e os sentidos são escolhas do jogo. Consultei o [Dicionário de Ruas de São Paulo](https://dicionarioderuas.prefeitura.sp.gov.br/historia-da-rua/avenida-eusebio-matoso) e a [descrição municipal de limites entre distritos](https://drive.prefeitura.sp.gov.br/cidade/secretarias/upload/infraestrutura/convias/LEI%2011%20220%20de%201992.pdf#page=36) para os nomes e a ligação com o rio. O gerador local pinheiros.js reutiliza os materiais do projeto.

- [Acesso](pinheiros0.png) · [Rebouças](pinheiros2.png) · [Marginal com chuva](pinheiros3.png) · [Ponte central](pinheiros4.png)
- A 100% de densidade há 35 veículos da malha anterior, oito nas duas rotas de contorno do rio e quatro na ligação com a Rebouças. A frota oeste usa percursos predefinidos, desacelera nas curvas e acompanha o veículo à frente. Não há troca livre de faixa nem preferência simulada em todos os cruzamentos. A versão web esconde veículos a mais de 460 m na pilotagem. A geometria continua em memória.
- RiverWeb.ps1 simula duas voltas desde a Rebouças a 8 m/s, com entradas sintéticas e velocidade controlada, sem tráfego. Os percursos mediram 3.580 m e 3.572 m. Em outro teste de 210 segundos, os doze veículos do oeste completaram 19 passagens pelo início dos percursos. O teste confere os limites, o avanço máximo por passo e a distância entre centros a cada 100 ms. Não prova ausência de contato em todas as condições.
- O núcleo C++ tem as três pontes, o traçado e até 23 veículos nas áreas da 23 de Maio e de Pinheiros. A renderização do módulo completo no editor permanece pendente.

## Tietê

[Começar no acesso](../index.html#cebolao) · [Começar na marginal](../index.html#tiete) · [Começar na ponte](../index.html#remedios)

Em Pinheiros, siga pela margem do lado da Rebouças para a Ponte Cidade Universitária e continue reto pelo acesso ao Cebolão. Vire à direita no primeiro cruzamento do Tietê para seguir rumo ao Piqueri. Para cruzar o rio, vire à esquerda na Ponte dos Remédios ou no Piqueri. Na margem oposta, vire à esquerda de novo e siga até o fim. A travessia do Cebolão dá acesso à volta para Pinheiros. O mirante abre com M ou ↑ no direcional digital quando o atalho está livre.

A extensão acrescenta 700 m de ligação, duas vias de 1.200 m e três travessias de 200 m. São cerca de 16,81 km de eixos em planta no conjunto do mapa, com 24 nomes e segmentos contabilizados. A rede em escala reduzida, seus acessos, os sentidos de circulação e a ponte estaiada são originais e fictícios. Para nomes e ligação geral consultei o [anexo municipal sobre o minianel viário](https://legislacao.prefeitura.sp.gov.br/leis/lei-13614-de-02-de-julho-de-2003/anexo/6479fa4714119226dee75259/Anexo%20B%20da%20Lei%2013.614_2003.pdf#page=1) e a [descrição das placas das pontes pela Prefeitura](https://prefeitura.sp.gov.br/comunicacao/w/noticias/129593). Não serve para orientação real.

[Mirante](tiete-1.png) · [Ponte de dia](tiete-0.png) · [À noite e com chuva](tiete-2.png) · [Vegetação antes](tiete-antes.png) · [Vegetação e galpões depois](tiete-3.png)

O arquivo tiete.js gera estruturas, vegetação e material de água localmente. Os galhos usam copas em planos com transparência recortada e texturas locais. A versão offline tem dez veículos adicionais em dois circuitos junto ao Tietê, chegando a 57 em toda a cidade. A porcentagem do menu é aplicada separadamente a três grupos, com arredondamento para cima. Os percursos são fixos e os veículos ainda não distribuem suas viagens conforme a localização do jogador.

RiverWeb.ps1 cobre Pinheiros. TieteWeb.ps1 percorre dois circuitos a 8 m/s com entradas sintéticas, sem trânsito, passando pelas três travessias e voltando a Pinheiros. As distâncias medidas foram 4.307 m e 3.107 m, com elevação máxima de 5,10 m. O ensaio separado de tráfego simula 210 segundos a 120 Hz, com 14 passagens pelo início das rotas, amostrando a distância entre centros a cada 100 ms. O teste inclui as 101 posições do seletor de trânsito, a abertura do mirante, a restauração da partida e uma verificação do objeto de progresso.

## Vila Aurora

A iteração 15 acrescenta quatro vias longitudinais, três transversais e uma praça livre de 290 × 400 m. São mais 6,39 km de eixos, cerca de 23,2 km no total. Ruas, praça, sinalização, piloto a pé e rotas foram criados em código para o Redline. A área é fictícia. A cidade tem limites e os quarteirões fechados não permitem atravessar edifícios.

Entre em [Aurora](../index.html#aurora), abra Tab e escolha a Marginal Tietê. Confira a linha verde e faça um desvio para ver o recálculo. Há saídas pela Rua da Estação e pela Av. Horizonte. Para voltar à Paulista, procure a Av. União. Pare, pressione B e atravesse a praça a pé. B novamente traz o piloto de volta à posição estacionada. A distância caminhada não aumenta a quilometragem da moto.

[Praça](aurora-0.png) · [Rota](aurora-1.png) · [A pé](aurora-2.png) · [Mirante](aurora-3.png)

### Medição da iteração 15

ExploreWeb.ps1 no Chrome headless, WebGL via ANGLE D3D11, GeForce RTX 4060, buffer de 1184 × 665. Amostra de 120 quadros após 12 de aquecimento, leitura de pixel a cada quadro, densidade máxima. O FPS mede a vazão do teste sem sincronização com o monitor. Contagem inicial em raio de 260 m para densidades de 0%, 50% e 100%.

| Partida | Veículos próximos | FPS | Mediana em ms | P95 em ms |
|---|---|---:|---:|---:|
| Paulista | 0 / 8 / 12 | 115,6 | 5,00 | 11,9 |
| Ibirapuera | 0 / 2 / 4 | 243,3 | 4,05 | 5,0 |
| Pinheiros | 0 / 2 / 4 | 226,6 | 4,30 | 5,4 |
| Tietê | 0 / 3 / 4 | 253,4 | 3,90 | 4,4 |
| Vila Aurora | 0 / 5 / 11 | 210,4 | 4,60 | 5,8 |

O teste percorre os acessos em passos de 1/120 s com velocidade controlada, verifica os 13 destinos, o bloqueio de um quarteirão e a volta à moto. As posições iniciais dos carros nos circuitos são ajustadas antes do primeiro quadro. As trocas entre a praça e a via expressa ocorrem a mais de 500 m do jogador. Ainda é necessário avaliar visualmente as transições no mirante, as curvas com controle físico e o trânsito em passeios prolongados.

## Jardins

O início padrão fica na Av. Brigadeiro Faria Lima. No sentido da largada, a primeira conversão é a Av. Presidente Juscelino Kubitschek. A próxima é a Av. Cidade Jardim. As duas ligam os eixos Faria Lima e Santo Amaro a Pinheiros. A Av. Brasil une os dois eixos do lado da Rebouças. O traçado é compacto e fictício. Os nomes servem para orientar a exploração dentro do jogo.

[Ver mapa](v19-2.png) · [Testes da versão 19](atualizacao19.md)
