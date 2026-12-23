# Situação das especificações

| Recurso solicitado | Situação | Escopo desta versão |
|---|---|---|
| São Paulo e mundo aberto | Parcial | [Distrito da Paulista](sao-paulo.md) com 46 vias e áreas, incluindo [Vila Aurora](sao-paulo.md#vila-aurora), minimapa, semáforos, [Nove de Julho](sao-paulo.md#avenida-nove-de-julho), [23 de Maio e Ibirapuera](sao-paulo.md#23-de-maio-e-ibirapuera), [Pinheiros](sao-paulo.md#pinheiros) e [Tietê](sao-paulo.md#tietê) no navegador. |
| [Atualização 23](atualizacao23.md) | Testes automatizados no Chrome | Volta de Pinheiros, seis ciclos independentes, trânsito da Brasil, avisos do mapa, toque após remapeamento e custo dos reflexos. Testes físicos de controle e tela tátil pendentes. |
| [Revisão gráfica 22](graficos22.md) | Parcial, Chrome | Cinco motos, Brisa, frota, fachadas, chuva e guias. Cidade Jardim antes da JK, ponte e GPS atualizados. Mapa compacto. |
| [Atualização 22](atualizacao22.md) | Chrome e teste físico do jogador | Volta dos Jardins com GPS, tráfego nos dois sentidos e quatro cruzamentos coordenados na JK e Cidade Jardim. Jogador confirmou centralização e direção suave do DualSense. |
| [Atualização 21](atualizacao21.md) | Chrome, testes automatizados | Semáforos na JK com Faria Lima e Santo Amaro, quatro pedestres nas faixas, oito bloqueios testados, 12 conversões, nova suspensão e calibração. DualSense físico pendente nesta versão. |
| [Atualização 20](atualizacao20.md) | Testada no Chrome | Calçadas com pedestres nos Jardins, estúdio 360°, pinturas Polar e Fogo, Elva local e Brisa GT no ZIP. |
| [Atualização 19](atualizacao19.md) | Chrome, testes automatizados | Faria Lima como início padrão, cinco avenidas, conversões progressivas, desvio pela JK, quatro níveis gráficos e entregas contínuas. Validação física do analógico pendente nesta versão. |
| [Atualização 18](atualizacao18.md) | Testada no Chrome | Jardim do Oeste, dois circuitos entre bairros, entregas, colisores urbanos, asfalto com rugosidade, normal e cor em duas escalas, áudio sintetizado. |
| [Atualização 17](atualizacao17.md) | Testada no Chrome | Alameda Central, concessionária 3D, direção, retomada, travessia com preferência e contatos orientados nas quedas. |
| [Atualização 16](atualizacao16.md) | Testada no Chrome | Aceleração progressiva, Pátio Aurora com abastecimento e revisão, Viela do Sol e circuito do Centro. |
| Mapa e rotas | Testado no Chrome | 27 destinos, ponto na rua, recálculo e minimapa. |
| Explorar a pé | Parcial | Piloto articulado, corrida e volta à moto nas vias e na praça. Até 48 pedestres nos trechos da Faria Lima, dez figurantes nas demais calçadas e dois na faixa com prioridade da Alameda Central, além de oito nas faixas da JK e de Cidade Jardim. Sem interiores. |
| Gráficos próximos ao RIDE 6 | Parcial | Raio 600 original detalhada, câmera mais próxima e céu fotográfico em Sol alto. Estilo ainda geométrico, sem equivalência fotorrealista. |
| Retrovisores e painel | Implementado | Duas vistas traseiras independentes nas câmeras de capacete e cockpit. Painel digital no cockpit. |
| Carros | Parcial | Cabines, bancos, volante, vidros translúcidos, colunas e rodas com raios animados de perto. Esportivos preservam a carroceria à distância. Sete carrocerias com larguras por modelo, ônibus de 11 m e caminhão com travas. Sem passageiros. |
| Raio 600 e piloto | Implementado | Carenagem, discos perfurados, pneu com sulcos modelados, corrente, suspensão visual, capacete com viseira reflexiva e piloto articulado. [Nova carenagem, macacão e lanterna de freio](raio-600.md#iteração-11). |
| Grau e RL | Implementado no jogo | Analógico esquerdo com ângulo assistido nos três níveis e vista frontal central automática na câmera externa ou opção Seguir a pista. RL progressivo pelo L2 e pouso assistido. [Treino e ensaios](#pilotagem-e-treino). Comandos por botões preservados. |
| Física de simulador | Parcial | Rotação e escorregamento por roda, freio motor, transferência de carga com amortecimento, inclinação progressiva e rampas. Compressão e retorno separados por eixo, com excitação por perfil sintético do piso. Declive calculado entre as rodas. Sem contato independente de cada pneu com irregularidades nem modelo Pacejka. |
| Trânsito inteligente | Parcial | Densidade ajustável de 0% a 100%. Distância calculada com velocidade relativa e pista molhada. Avaliação do corredor durante a seta e retorno gradual até metade da troca de faixa. [Ensaios](#frota-e-corredor). A Costa Sul continua linear. São Paulo tem até 77 veículos, incluindo 20 nos Jardins, 12 em Pinheiros e 10 no Tietê. Até 11 alternam entre a 23 de Maio e a Vila Aurora conforme a posição do jogador. |
| Câmbio manual e automático | Implementado | Seis marchas e corte temporário durante a troca. |
| ABS e controle de tração | Parcial | Limitação de força pela carga estimada e pela aderência. Calcula a velocidade periférica por roda e limita a força. Sem modulação hidráulica real. |
| Garagem e melhorias | Implementado | Cinco configurações, pintura, aerofólio e quatro melhorias. |
| Chuva e ciclo dia/noite | Parcial | Noite com chuva selecionável, reflexo planar no asfalto, aderência variável, luzes urbanas e farol. [Ciclo solar, luzes dos postes e projeção da lanterna](iluminacao.md). Sem acúmulo de água. |
| Controle PS4 e PS5 | Parcial | Gamepad API, ajustes e remapeamento. Comandos por Bluetooth confirmados fisicamente no Chrome via WebHID direto. Retorno do sinal sem nova seleção confirmado pelo jogador após religar o controle. DualShock 4 e USB ainda sem teste físico nesta etapa. |
| Gatilhos adaptativos DualSense | Experimental | Saída USB e Bluetooth via WebHID para o modelo 054C:0CE6. O jogador confirmou pulsos no R2 ao acelerar na nova versão via Bluetooth. R2 mais suave e resistência de L2 confirmados por Bluetooth. USB sem validação física. |
| Quedas com ragdoll | Parcial | Piloto articulado por restrições de distância, gravidade e contato com o chão. Moto com rotação e trajetória independentes do piloto. Contatos aproximados com veículos, piso e barreiras. |
| Cidade, túneis e serras | Parcial | Um percurso repetido de 1,6 km com orla, avenida com vitrines e fachadas em 3D, túnel e serra com árvores 3D, relevo e assistência nas curvas. Sem cidade explorável. |
| Android nativo | Pendente | Somente controles de toque no navegador. Não foi gerado APK. |
| Unreal Engine 5 | Em desenvolvimento | Projeto C++ em Unreal/ com núcleo testado em MSVC. Editor e módulo Unreal ainda sem validação. |

## Como experimentar

Escolha Passeio livre e selecione o setor inicial. Os outros desafios começam na orla. O hodômetro conta apenas a distância percorrida.

Em Pilotagem e controles, use Conectar DualSense • Bluetooth / USB se o navegador disponibilizar WebHID e autorize somente o controle desejado. O R2 pulsa conforme o giro. O L2 aplica resistência conforme a frenagem. A barra de luz indica giro alto ou atuação do ABS. Desative pelo mesmo botão. A integração é opcional. Referência do formato dos relatórios USB em [SDL](https://github.com/libsdl-org/SDL/blob/main/src/joystick/hidapi/SDL_hidapi_ps5.c).

## Validação

Chrome para Windows com renderização por software. Testados os quatro pontos de partida, a transição de colisão para queda e retorno ao menu e a geração dos dados de saída de 47 bytes em USB e 77 bytes em Bluetooth, excluindo o ID do relatório WebHID. O teste de aceleração e frenagem usou a esportiva original em piso seco e passo de 1/120 s. Resultado de 0 a 100 km/h em 3,54 s e frenagem dianteira em aproximadamente 41,1 m. A medição anterior na RTX 4060 está no [relatório da Raio 600](raio-600.md). Android não validado.

[Centro e queda](queda.png) · [Túnel](tunel.png) · [Serra](serra.png)


## Teste físico do DualSense Bluetooth no Windows

Leitura direta por HID do modelo 054C:0CE6. Na última janela de 30 segundos foram recebidos 17.717 pacotes com ID 0x31. O eixo horizontal esquerdo percorreu 0 a 255, e L2 e R2 atingiram 255. Ambos estavam em zero na primeira medição. O jogador confirmou a vibração. Foram enviados comandos de resistência e de desligamento. Não houve confirmação da resistência. A ferramenta de diagnóstico está em TesteDualSense.ps1.

O teste direto é separado da Gamepad API e do WebHID. No Chrome, pressione um botão, abra Pilotagem e controles, confira os indicadores, escolha Conectar DualSense • Bluetooth / USB, selecione o controle e use Testar R2 por 4 s. Se o navegador não expuser a interface de saída, a leitura dos botões ainda pode funcionar.

## Materiais do kit

Os mapas Albedo, Normal e Roughness de 1024 px foram incorporados em pista.js com os parâmetros de pintura e asfalto do JSON fornecido. O relevo e os reflexos usam esses mapas. A textura anterior de asfalto acrescenta detalhes. Mantivemos o percurso procedural WebGL. O gerador Blender não foi executado. [Captura na chuva](chuva.png).



## Atualização de pilotagem e cenário

O jogo agora decodifica os relatórios WebHID do controle autorizado e prioriza essa entrada enquanto há pacotes recentes. A Gamepad API continua como alternativa. Uma falha de saída dos efeitos não deve interromper a pilotagem. No Chrome, os picos de direção e dos dois gatilhos chegaram a 100%. O jogador confirmou aceleração, direção e frenagem por Bluetooth. O teste de entrada não valida resistência ou vibração. USB e relatórios compactos foram verificados com dados simulados.

Em ensaio isolado da física da Raio 600 com ABS e controle de tração, sem melhorias, no plano e com passo de 1/120 s, o acelerador foi mantido até cruzar 100 km/h e imediatamente substituído por freio dianteiro total. No seco, a aceleração levou 3,54 s e a parada exigiu 41,1 m. Com chuva plena, os resultados foram 6,31 s e 60,7 m. Esses valores são da simulação. O modelo não foi calibrado contra medições de uma motocicleta real.

Os reflexos usam câmera auxiliar com resolução reduzida e aproximação da pista por um plano. Em rampas, podem apresentar desalinhamento. A cena urbana recebeu fachadas e mobiliário, o túnel ganhou estruturas e a serra recebeu novas árvores e rochas. O custo de renderização na chuva é maior. As imagens são capturas de teste com posicionamento controlado de veículos.

[Centro na chuva](chuva.png) · [Túnel](tunel.png) · [Serra](serra.png) · [Queda](queda.png)


## Manobras, acabamento e R2

O controle de peso reduz a carga em um dos eixos. Quando o torque vence o momento de retorno estimado, a moto gira sobre a roda que permanece no chão. A roda elevada fica sem força de contato. Ao retornar, o impacto afeta a suspensão e a câmera. Há estabilização nos modos Arcade e Simulação leve. Trata-se de um modelo reduzido com parâmetros estimados, sem calibração experimental. O deslocamento do corpo é animado na Raio 600.

Em teste controlado no Chrome na Raio 600 em Simulação leve, o grau chegou a 43° e o RL a 32° nos quadros capturados. Os ensaios de soltar os comandos voltaram ao ângulo zero. [Grau](grau.png) · [RL](rl.png) · [Tráfego na chuva](trafego.png)

Carros com vidros reflexivos, rodas com raios, arcos de para-lama, luzes em camadas, placas fictícias e detalhes de acabamento. A Raio 600 ganhou parafusos, aletas, ponteiras, lanternas e detalhes no capacete. As sombras de contato próximas são aproximadas. A cena continua procedural.

Antes, o R2 usava somente resistência. Agora o WebHID envia vibração de gatilho com intensidade proporcional ao acelerador e frequência ligada à rotação. O jogador sentiu pulsos na corrida, mas não no primeiro teste do menu. A prévia passou a variar a frequência durante quatro segundos. A confirmação física dessa segunda prévia ainda falta. Referência técnica do formato de vibração [esp-ps5](https://github.com/HamzaYslmn/esp-ps5/blob/main/src/ps5Controller.cpp).


## Teste de pilotagem, imagem e controle

- O L2 usa resistência graduada e recebe pulsos quando o ABS atua. O jogador confirmou a resistência do L2 e o conforto do R2 por Bluetooth. A vibração máxima padrão de R2 foi reduzida de 7 para 2 em 8 níveis. Cada gatilho pode ser desligado individualmente.
- O jogador confirmou o retorno dos comandos sem clicar em Conectar. O diagnóstico registrou um retorno de sinal e zero reaberturas da interface. Este resultado valida a retomada na sessão aberta. Uma nova sessão do navegador pode exigir seleção do controle.
- A zona morta padrão de 10% neutralizou desvios de 5% e 10% no ensaio. Com metade do curso e sensibilidade 100, a entrada processada foi 34,2% a 36 km/h e 24,1% a 216 km/h. O curso total manteve 100% em ambas. Para reduzir o deslocamento residual, a moto recebe mais amortecimento lateral ao centralizar o analógico.
- O garfo e o amortecedor traseiro agora têm deslocamentos e taxas de retorno próprios. O pouso aplica o impacto no eixo que retorna ao solo. O grau assistido reduz o excesso de rotação próximo ao ângulo de equilíbrio. Os testes de grau e RL em Simulação leve voltaram a zero após soltar os comandos.
- Na Raio 600, a posição dos cotovelos e joelhos usa cinemática inversa de dois segmentos, com referência nos punhos e nas pedaleiras. O piloto compensa a inclinação longitudinal da moto. Os segmentos podem se ajustar de comprimento em poses extremas. As outras motos mantêm pilotos mais simples.
- O cockpit usa dois alvos de renderização de 384 × 168. A captura mostra um carro de cada lado, posicionado para verificar a orientação. Os retrovisores funcionam em primeira pessoa. As peças no modelo externo continuam decorativas. A cabine dos veículos é procedural e simplificada. As capturas de inspeção usam veículos posicionados para destacar os detalhes.
- Chrome headless, ANGLE Direct3D 11, RTX 4060, 1184 × 665, câmera de cockpit no centro, deslocamento controlado de 10 m/s. Após 2 s de aquecimento, o teste contou 500 intervalos em 5,0003 s no seco (100,0 FPS) e 499 em 5,0001 s na chuva (99,8 FPS). Amostra curta, sem estimativa de mínimos ou garantia em outras resoluções.

[Retrovisores](espelhos.png) · [Cabine](interior.png) · [Chuva](carros.png) · [Piloto](garagem.png)

## Atualização da serra

Paredões com relevo irregular, textura de rocha, coníferas, barreiras de concreto e sombras. O vídeo da PlayStation foi usado apenas como referência visual por meio da miniatura da corrida. Nenhum modelo ou quadro do vídeo foi incorporado. O Chrome abriu o atalho no setor de 1200 m e renderizou a cena sem falhas de compilação de shaders. As medições de FPS anteriores são da cidade. [Captura da serra](passagem.png).

## Via expressa do Centro

Abra [o Centro](../index.html#centro) e pressione Pilotar. O atalho seleciona Passeio livre, Centro e fim de tarde. Escolha Noite ou Chuva no menu para comparar a iluminação. As placas são cenográficas e o percurso continua linear. As torres, viadutos, árvores, placas e materiais de fachada foram gerados localmente em cidade.js. Não foram incorporados arquivos do vídeo. Testes no Chrome confirmaram a entrada pelo km 0,4 e a renderização nas três condições. As capturas usam tráfego posicionado para inspeção. As medições anteriores de FPS são da versão antiga do Centro.

## Sol alto e colisões

[Serra de dia](sol.png) · [Batida na traseira](impacto.png) · [Contato lateral](lateral.png)

Testes controlados no Chrome headless, com veículos posicionados por código e física a 120 Hz. A moto a 46 m/s atingiu a traseira de um carro a 16 m/s. Em outra passagem, a moto a 25 m/s e o carro a 24 m/s tiveram contato lateral a 1,16 m entre centros na horizontal. Com 1,86 m a partida continuou. As duas quedas e uma derrapagem induzida na chuva terminaram no menu e permitiram reiniciar. A câmera acompanhou a queda sem aumentar a distância pontuada. Chuva e noite também foram renderizadas. Os FPS das versões anteriores não foram medidos novamente.

O contato inicial considera a inclinação da moto e a orientação do carro. Após o choque, a moto usa nove pontos de contato e aproxima os carros por caixas alinhadas à pista. Ainda pode haver sobreposição visual e até um toque leve pode causar queda. Não há deformação de carroceria nem limites anatômicos completos.

## Iteração 1 • Controle e câmera

Em testes com relatórios simulados de Bluetooth no Chrome, a Raio 600 em movimento atingiu 50° de grau sem R2 e 37° de RL com 70% de L2. Apenas frear ou apenas empurrar para cima manteve as duas rodas no chão. A moto pousou ao centralizar o analógico e ao parar no RL nos três níveis. Em Simulação leve, o teste de direção por 0,5 s a 25%, 50% e 100% de curso produziu 6°, 17° e 47° a 43 km/h, 5°, 16° e 47° a 108 km/h e 5°, 14° e 47° a 198 km/h. Em todos os casos a inclinação arredondada voltou a zero 0,5 s após soltar. A curva anterior foi substituída. Ainda falta avaliar a sensação no controle físico.

[Grau frontal](grau-frontal.png) · [RL frontal](rl-frontal.png) · [Projeto C++](../Unreal/README.md)

## Iteração 2 • Serra de outono e trânsito

Na versão offline, serra.js gera árvores com planos cruzados, textura de folhas recortada, sombras e defensas. [Pista livre](outono.png) e [trânsito intenso](intenso.png) são capturas do Chrome com câmera e velocidade controladas. As formas continuam simplificadas.

Em testes de densidade no Chrome, 0%, 1%, 60% e 100% ativaram 0, 1, 21 e 35 veículos comuns. O líder é adicional. Em 0%, o teste renderizou o cockpit e conferiu a remoção da sombra de contato. No ensaio final com 100%, a moto permaneceu parada 60 s sem batida ou ultrapassagem indevida. Depois de reiniciar, o teste percorreu o corredor a 42 m/s durante 10 s e registrou 19 ultrapassagens, sem colisão. Resultado de um cenário com aleatoriedade controlada. A velocidade do HUD na captura foi ajustada após o ensaio. Não houve medição nova de FPS.

Em C++, o teste independente do MSVC verificou os 101 ajustes, frenagem, cancelamento de mudança de faixa, contato, 60 s parado e 5,28 km de corredor a 44 m/s com 221 reposicionamentos. A colisão nativa usa volumes aproximados e reinício. A versão web possui queda articulada. As versões mantêm simulações distintas. A [árvore original](arvore.png) foi visualizada isoladamente com Three.js. A importação e a renderização no motor Unreal seguem pendentes.

## Iteração 3 • Serra 3D

[Antes](serra-antes.png) · [Depois](serra-depois.png) · [Chuva](serra-molhada.png) · [Curva com assistência](serra-estabilidade.png)

O modelo próprio gerado por Unreal/Tools/Autumn.cpp também produz outono.js. O navegador usa duas versões com quantidades diferentes de folhas e mantém planos recortados no fundo. A luz de sol alto incide de lado. A pista recebe marcas de rodagem, variação de cor nos acostamentos, gramíneas e folhas. A posição da câmera antecipa as curvas e o campo de visão aumenta com a velocidade. A versão offline usa Three.js.

### Medição reproduzível

Unreal/Tests/SerraWeb.ps1 usa Chrome headless e ANGLE D3D11 em 1184 × 665. No computador de teste, a GPU foi uma NVIDIA GeForce RTX 4060. Cada execução aquece por 12 quadros e mede 72, avançando a posição do observador em 60 cm por quadro. Sol alto, câmera traseira, 60% de trânsito, posições iniciais fixadas por semente. A leitura de um pixel sincroniza a GPU. São quadros renderizados por segundo, sem limite da tela, sem entrada em tempo real e sem o custo de avançar a física e a IA. Não representam FPS sustentado de uma partida.

| Versão | Execução 1 | Execução 2 | Execução 3 | Mediana | Triângulos no último quadro |
|---|---:|---:|---:|---:|---:|
| Iteração 2 | 183,4 | 318,7 | 319,6 | 318,7 | 577.488 |
| Iteração 3 | 249,9 | 222,4 | 225,1 | 225,1 | 1.573.904 |

A mediana caiu 29,4%. Houve variação importante entre as amostras. O comparativo inclui todas as mudanças de cena. Ainda falta medir em resoluções maiores, hardware integrado e no editor.

### Pilotagem e regressões

O Chrome detectou um periférico PD HM Gen2 sem mapeamento, com eixo horizontal em -1 e sem botões pressionados. Antes da mudança, o jogo o escolhia em repouso. Agora fica neutro. Após 5 s de reta, o comando processado foi zero, com deslocamento inferior a 0,01 mm. A prioridade do DualSense, retenção de um controle não padrão após um botão com analógico centralizado e retirada desse controle foram testadas com objetos simulados.

Em 420 m, com velocidade imposta de 54, 97, 130, 162 e 216 km/h e sem comandos laterais, o maior desvio medido foi 6 cm no Arcade e 7 cm na Simulação leve. Ensaios sintéticos de Bluetooth produziram grau de 50°, RL de 37° e pouso a 0° nos três modos. O teste renderizou oito posições com os cinco ambientes e sem erro de compilação de shader. O DualSense físico não foi retestado nesta etapa.

### Versão nativa

O teste MSVC percorreu a volta de 3,2 km e verificou declive, inclinação transversal, continuidade e espaçamento das duas bordas. A 54, 97 e 130 km/h fixos, os maiores desvios assistidos foram 0,008, 0,037 e 0,080 m. A versão nativa ainda não teve compilação ou renderização no editor. [Configuração e limites](../Unreal/README.md).

## Iteração 4 • Raio 600

[Antes](raio-antes.png) · [Depois](raio-depois.png) · [Curva](raio-curva.png) · [Grau](raio-grau.png) · [RL](raio-rl.png)

O enquadramento de inspeção é idêntico nas duas primeiras imagens. A carenagem recebeu entradas de ar, detalhes do farol e aletas. O disco de freio tem vazados geométricos, o pneu tem faixas escuras em relevo que simulam sulcos e o capacete tem viseira curva com reflexo do ambiente. A corrente se move no navegador. A mola adicional é visual. Os outros quatro modelos permanecem simplificados.

### Acelerador

Histórico anterior à atualização 16. R2 simulado por relatório Bluetooth. A Raio 600 saiu do repouso em pista seca durante cinco segundos. O teste web usa a Orla. O teste C++ começa em subida no circuito nativo e usa outra física longitudinal. Os valores não são medições de uma moto real.

| R2 | Demanda no navegador | km/h no navegador | km/h no C++ |
|---|---:|---:|---:|
| 0% | 0% | 0 | 0 |
| 25% | 18,1% | 18,8 | 8,57 |
| 50% | 41,4% | 51,8 | 42,47 |
| 75% | 68,4% | 93,9 | 91,83 |
| 100% | 100% | 135,2 | 138,72 |

O teste no navegador atingiu 100 km/h em 3,63 s. A progressão do gatilho foi verificada com dados simulados. Ainda falta validar sensação e ergonomia com o controle físico. A intensidade de vibração salva não foi alterada.

### Verificações

- Unreal/Tests/BikeWeb.ps1 verificou 99 poses. Nenhuma apresentou variação de comprimento dos braços e pernas superior a 1 mm. Ainda pode haver interseção visual com tanque e carenagem. Nos três níveis, grau a 50° e RL a 37° voltaram a 0° depois de soltar o comando.
- Unreal/Tests/test.cmd validou 15 partes articuladas, 114 seções, 87.934 triângulos, raio externo de 33,51 cm, índices, normais e rejeição de arquivo truncado. Testou a resposta do R2, marchas, frenagem e regressões do circuito e trânsito.
- [Reconstrução do binário no Chrome](raio-malha.png) com materiais simples. O editor da Unreal não foi localizado. O módulo e o material nativo ainda não foram compilados ou avaliados no motor.
- Chrome headless em RTX 4060 com ANGLE D3D11, 1184 × 665, mesmo ensaio de renderização da iteração 3. Três execuções de 186,7, 216,5 e 226,9 FPS, com mediana de 216,5 FPS. A medição anterior foi de 225,1 FPS. Não representa uma corrida completa.

## Iteração 5 • Centro iluminado

| Condição | Antes | Depois |
|---|---|---|
| Sol alto | [Anterior](urbano-dia-antes.png) | [Atual](urbano-dia.png) |
| Noite | [Anterior](urbano-noite-antes.png) | [Atual](urbano-noite.png) |
| Chuva | [Anterior](urbano-chuva-antes.png) | [Atual](urbano-chuva.png) |
| Noite com chuva | Opção nova | [Atual](urbano-garoa.png) |

Capturas do navegador a 64 m do início do Centro, com câmera traseira e três veículos posicionados para repetir a cena. A via usa prédios, marquises, colunas e painéis de janela gerados em C++ e exportados para quadras.js. O navegador acrescenta vitrines, letreiros e iluminação local em até quatro pontos. O asfalto combina reflexão planar com variação de rugosidade e luz de lanternas. O reflexo de janelas na pintura, na viseira e nos vidros é uma aproximação por cálculo de fachada. Não corresponde a um rastreamento exato dos prédios. A iluminação sob os viadutos e os reflexos em desníveis continuam aproximados.

Unreal/Tests/CityWeb.ps1 inicia uma cópia temporária no Chrome, alterna entre seis ambientes, nove posições e três câmeras em rotação. Os 54 quadros foram renderizados sem falhas de compilação dos shaders. O teste também verificou as luzes na entrada e saída do Centro e a remoção do brilho dos carros ao zerar a densidade. A verificação geométrica das peças instanciadas até 4,7 m de altura encontrou 7,32 m livres a partir do centro da via. Exclui folhagem, halos e placas. Não é um teste de colisão física com os prédios.

### Desempenho do Centro

Chrome headless, NVIDIA RTX 4060, ANGLE Direct3D 11, 1184 × 665. Cada execução renderizou 12 quadros de aquecimento e mediu 72 com leitura de pixel, variando a distância da câmera e mantendo a IA e a física congeladas. O trânsito foi definido em 60%. Estes números medem o custo de renderização e não equivalem a uma partida completa.

| Ambiente | Três execuções em FPS | Mediana |
|---|---|---:|
| Sol alto | 320,6 / 351,6 / 350,9 | 350,9 |
| Noite com chuva | 213,8 / 231,3 / 226,1 | 226,1 |

### Unreal

O teste MSVC independente verificou a distribuição do distrito de 768 m com 44 prédios, 2.456 grupos de painéis luminosos, 96 luminárias e dois viadutos. A menor distância lateral estimada até as peças baixas foi de 6,37 m. O módulo inclui iluminação noturna, farol, lanterna e configuração de nuvens. O motor Unreal não foi executado. Não há captura da cena nativa. [Detalhes técnicos](../Unreal/README.md).


## Frota e corredor

Iteração 6. [Antes](frota-antes.png) · [Depois](frota-depois.png). Capturas do Chrome com câmera fixa e os centros dos três veículos posicionados a 11 m. O ônibus mais comprido ocupa mais espaço na imagem. Letreiro, grade, ventilação, faixas, travas e painéis são geometria original criada em world.js, sem novos recursos de terceiros.

No navegador, a largura nominal da carroceria varia de 1,78 a 2,36 m. Os retrovisores não entram nessa medida. A moto em movimento testa pontos contra a caixa orientada do veículo. Depois da queda as caixas são alinhadas à estrada. A transferência longitudinal de velocidade usa massas estimadas e simplifica o conjunto moto e piloto em 265 kg. Ainda faltam deformação, reação lateral completa e medições físicas.

O motorista compara a folga nas duas faixas vizinhas, sinaliza e reavalia a aproximação da moto. A ocupação das duas faixas fica reservada até concluir ou cancelar a manobra. Após a metade, o motorista se compromete com a faixa de destino. Não há garantia de evitar uma colisão tardia. Caminhões e ônibus têm aceleração menor, intervalo de seguimento maior em média e levam 4 s para mudar de faixa.

- Unreal/Tests/TrafficWeb.ps1 em Chrome isolado verificou 101 posições de densidade, contato lateral em sete modelos, desistência durante a seta e retorno depois de iniciar o deslocamento. Maior passo na volta de 1,22 cm a 120 Hz. Com 35 veículos, a moto parada por 60 s e o percurso de 5.280 m a 44 m/s no corredor por 120 s terminaram sem contato com a moto. Foram 231 ultrapassagens na simulação com semente fixa. O teste movimenta o trânsito com a posição lateral e a velocidade da moto fixas.
- Unreal/Tests/test.cmd verificou o retorno na simulação C++ independente e os mesmos períodos de corredor e espera. O módulo nativo usa três categorias e escolha da primeira faixa segura. A sinalização e os detalhes novos do modelo nativo ainda aguardam compilação e validação visual no Unreal Editor.
- Não houve novo ensaio físico de controle. As confirmações de Bluetooth, L2 e R2 são de versões anteriores.


## Pilotagem e treino

Iteração 7. [Treino livre](../index.html#treino) · [Grau](treino-grau.png) · [RL](treino-rl.png). A entrada vertical inicia a manobra acima de 49% e permite sustentá-la até 32%, respeitando a zona morta configurada. O RL exige 20% de freio na entrada. A pressão filtrada aumenta o ângulo progressivamente até 68%. A assistência de pouso usa interpolação cúbica e admite retomar o grau antes de tocar o solo. O filtro de movimento do corpo da Raio 600 suaviza a transição de inclinação. Os dois amortecedores recebem amostras de um perfil sintético em função da distância de cada roda. Não há leitura da malha de asfalto.

### Resultados comparativos

Unreal/Tests/HandlingWeb.ps1 em Chrome isolado, Raio 600, 86,4 km/h iniciais em terceira, Simulação leve, sem trânsito. Relatórios Bluetooth sintéticos. Ensaio lateral de 0,6 s a 85% para a direita e 30% de R2, seguido por 0,75 s centralizado. Para manobras, eixo vertical completo durante 1 s seguido por 0,6 s centralizado. Valores de versões anteriores acima são históricos.

| Medida | Iteração 6 | Iteração 7 |
|---|---:|---:|
| Deslocamento enquanto direciona | 61,0 cm | 59,1 cm |
| Deslocamento adicional após soltar | 36,0 cm | 21,8 cm |
| Grau sem R2 | 50,4° | 50,4° |
| Maior velocidade angular ao baixar a dianteira | 4,30 rad/s | 2,37 rad/s |
| RL com 25% de L2 | 36,7° | 17,2° |
| RL com 45% de L2 | 36,7° | 26,3° |
| RL com 75% de L2 | 36,7° | 36,7° |

A rotina também testa retomada, inversão da manobra, diagonal, moto parada e ausência de freio nos três níveis, no seco e no molhado. Em uma sequência de 3 s, a integração fixa a 120 Hz reproduziu posição lateral, velocidade, suspensões, inclinação do corpo e ângulo de manobra em 30, 60, 90, 120, 144, 165 e 240 quadros/s simulados. Essa verificação não mede latência do controle ou FPS real. Falta avaliar o tato no DualSense físico.

Unreal/Tests/test.cmd valida o núcleo C++ em MSVC. A integração visual nativa continua sem teste no editor. Os modelos dinâmicos do navegador e do C++ diferem no cálculo de pneu, transmissão e assistência de trajetória.


## Iteração 8 • Materiais e São Paulo

[Serra antes](serra8-antes.png) · [Serra depois](serra8-depois.png) · [Garagem antes](moto8-antes.png) · [Garagem depois](moto8-depois.png) · [Mundo aberto](sao-paulo.md)

A vegetação próxima agora usa folhas com relevo e iluminação aproximada por transmissão. A casca dos troncos ganhou variação procedural. O asfalto usa uma máscara original de 1024 × 4096 gerada por desgaste.js a cada 80 m sobre os mapas PBR do kit. O material do macacão da Raio 600 foi separado da pintura. Um mapa cúbico de 128 pixels por face captura a vizinhança para o verniz e a viseira, com atualização a cada 9 m ou por variações laterais e de iluminação. O efeito pode mudar em etapas. Sombras adicionais acompanham o contato de cada pneu na pilotagem.

O teste da serra registrou 204,7 FPS de renderização em uma execução na RTX 4060, 1184 × 665, ANGLE D3D11. Cinco quadros com atualização de reflexo chegaram a 9,1 ms no pior caso. Com o reflexo reutilizado a média foi de 4,61 ms. O teste da serra mantém a física congelada. O ensaio separado da Paulista inclui a física.

ExportWear.ps1 gerou Desgaste.png e conferiu dimensões e variação dos canais. O importador Unreal e a separação de materiais no módulo nativo ainda aguardam validação no editor. Na iteração 8, São Paulo estava disponível somente na edição offline do navegador. O controle físico não foi retestado nesta etapa.


## Iteração 9 • Nove de Julho

[Mapa e ensaios](sao-paulo.md#avenida-nove-de-julho). A versão offline ganhou pista inferior, rampas, cobertura, farol, separação vertical de colisão, dois sentidos de largada e rotas com conversões à direita. A maior parte do tráfego ainda segue em linha reta. Não houve novo teste físico com o DualSense. O núcleo C++ independente passou pelos testes de geometria e travessia. O modo nativo do distrito é experimental, sem tráfego e sem validação no editor.


## Iteração 10 • Expansão sul

[Percurso, capturas e resultados](sao-paulo.md#23-de-maio-e-ibirapuera). O navegador tem 23 de Maio nos dois sentidos, pista elevada, passagem inferior, entorno do parque e mirante interativo. O núcleo C++ passou nos testes da pista e do tráfego da 23 de Maio. A cena nativa, a integração com o editor e o controle físico ainda precisam de validação.





## Iteração 13 • Pinheiros, esterço e manobras

- [x] [Rebouças, Marginal Pinheiros e três pontes](sao-paulo.md#pinheiros).
- [x] Remover o giro lateral durante grau e RL. O enquadramento externo padrão olha a moto de frente. Em Pilotagem e controles, Seguir a pista preserva a visão da estrada. O capacete e o cockpit continuam disponíveis. A vista frontal oculta a via adiante e pode esconder o capacete atrás da roda em ângulos grandes.
- [x] [Grau frontal](frente13-0.png) e [RL frontal](frente13-1.png). [Grau na visão da estrada](frente13-2.png) e [RL na visão da estrada](frente13-3.png).
- [/] Esterço esportivo inspirado no RIDE. Ajustei a resposta ao analógico por velocidade, o limite geométrico de inclinação em manobras lentas e a margem de aderência nos modos assistidos. O garfo e a roda dianteira da Raio 600 mostram o esterço e o breve movimento contrário durante a entrada da curva. A inclinação ainda comanda a trajetória. O efeito de contraesterço no guidão é cinemático. Faltam validação com controle físico, torque de direção e dinâmica independente dos pneus.
- [x] A Raio 600 ganhou tubos de escape curvos, proteção inferior e aletas de radiador em raio.js. O arquivo Raio600.bin foi regenerado com 138 seções e 111.800 triângulos. Os desenhos são originais.
- [x] HandlingWeb.ps1 verificou a posição e a direção da câmera em três posições laterais para cada manobra nas duas opções, retorno depois do pouso, esterço inicial e estabilizado, limite em baixa velocidade e evolução da partida em sete taxas de quadros. O controle foi simulado.


## Iteração 14 • Direção e Tietê

- [x] [Acesso entre as marginais, três travessias, pontos de partida e minimapa](sao-paulo.md#tietê).
- [x] O impulso lateral de contraesterço afeta a trajetória e a rolagem. A carga dianteira acompanha aceleração, frenagem e posição do piloto. A carga adicional em curva comprime a suspensão.
- [/] O comando continua assistido por um alvo de inclinação. As forças usam aproximações, sem simulação completa do pneu e do torque de guidão. A comparação com uma moto real e o teste físico desta versão do DualSense seguem pendentes.
- [x] HandlingWeb.ps1 exercita os dois sentidos a 27 m/s com 72% do analógico e confirma força inicial para fora, aceleração lateral estabilizada para dentro e retorno à posição vertical. Em testes separados a 25 m/s, a carga na frente atingiu cerca de 81% na frenagem e 24% na aceleração. Com a dianteira suspensa no grau, a força de contraesterço fica zerada. Valores produzidos pelo modelo.
- [ ] Próxima prioridade geral • distribuir trânsito por proximidade com transições fora do campo de visão, manter trajetos e medir estabilidade da imagem.
