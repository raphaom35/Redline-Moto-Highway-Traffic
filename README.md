# Redline • Costa Sul • versão 23

Extraia o ZIP inteiro e abra index.html no Chrome ou Edge com WebGL habilitado. Mantenha src e vendor junto ao HTML. O jogo roda offline. Clique em Pilotar ou pressione Enter.

## Volta de Pinheiros

[Iniciar a volta](index.html#volta-pinheiros) · [Notas e medições da versão 23](docs/atualizacao23.md) · [Guia de teste](COMO_TESTAR.md)

Escolha **Volta de Pinheiros • 1,4 km**. O GPS orienta seis pontos a partir da Faria Lima, passando pela Cidade Jardim, pela marginal e por duas pontes. Com Tab, veja os pontos numerados e volte com Esc. O trânsito da Brasil e as travessias da Cidade Jardim e da JK usam seis relógios independentes. A volta anterior e o passeio livre continuam disponíveis.

![GPS da Volta de Pinheiros](docs/v23-depois-mapa.png)

[Comparações gráficas da versão 22](docs/graficos22.md) · [Traçado e fontes](docs/sao-paulo.md)

## Volta dos Jardins

[Iniciar a volta](index.html#volta) · [Guia](COMO_TESTAR.md) · [Testes e desempenho](docs/atualizacao22.md) · [Próxima etapa](PROXIMO_PEDIDO.md)

Escolha **Volta dos Jardins • 1,5 km** em Início em São Paulo. Passe de moto pelos quatro pontos do GPS no sentido Faria Lima → JK → Santo Amaro → Brasil → Faria Lima. O passeio livre continua como padrão. Para ver os novos semáforos de Cidade Jardim, pare na primeira transversal da Faria Lima, antes da JK.

![Travessia em Cidade Jardim](docs/v22-pessoas.png)

## Cruzamentos da JK

[Guia de teste](COMO_TESTAR.md) · [Notas e medições em movimento](docs/atualizacao21.md) · [Próxima etapa](PROXIMO_PEDIDO.md)

Em **Pilotagem e controles**, solte o analógico e use **Medir centro**. Na Faria Lima, pare antes da primeira faixa da JK e observe o ciclo completo. A travessia protegida também funciona na Santo Amaro.

![Semáforo na Faria Lima](docs/v21-travessia.png)

## Estúdio 360° e calçadas da Faria Lima

No menu, escolha a Raio 600, selecione Polar ou Fogo e abra **Inspecionar moto e carro**. Gire arrastando, aproxime com a roda do mouse e volte com Esc. O estúdio da instalação local usa a geometria do Elva. A versão para distribuição usa o Brisa GT.

[Notas da versão 20](docs/atualizacao20.md) · [Polar](docs/v20-moto.png) · [Fogo](docs/v20-fogo.png) · [Chuva à noite](docs/v20-noite.png)

**Distribuição** — compartilhe somente o ZIP preparado. A pasta de trabalho contém um GLB privado e sua malha convertida em src/elva-local.js. A versão pública substitui esse arquivo por uma declaração vazia.

## São Paulo • Faria Lima

[Iniciar nos Jardins](index.html#faria) · [Como testar](COMO_TESTAR.md) · [Direção e mapa da versão 19](docs/atualizacao19.md) · [Próxima etapa](PROXIMO_PEDIDO.md)

A abertura padrão leva à Faria Lima. Passe pela Cidade Jardim aos 130 m e vire na JK aos 350 m. O analógico controla o guidão progressivamente nas manobras lentas. Ajuste Gráficos e Trânsito no menu. Uma densidade salva de 0% mantém as pistas vazias.

![Faria Lima de dia](docs/v20-dia.png)

[Entrar no treino sem trânsito](index.html#treino) · [Grau frontal](docs/frente13-0.png) · [RL frontal](docs/frente13-1.png) · [Grau seguindo a pista](docs/frente13-2.png) · [RL seguindo a pista](docs/frente13-3.png)

No treino, pressione X ou Pilotar e acelere acima de 7,2 km/h. Puxe o analógico esquerdo para baixo até passar da metade. Para RL, empurre para cima e module L2 entre 20% e 68%. Centralize para pousar. O painel mostra o curso vertical, a pressão do freio e os melhores ângulos da tentativa. A densidade inicial é zero. Você pode alterá-la no menu.

## Versão 18 • Entregas no Jardim do Oeste

[Começar com a missão ativa](index.html#entregas) · [Como testar](COMO_TESTAR.md) · [Notas da versão](docs/atualizacao18.md) · [Créditos](docs/CREDITOS.md)

No mapa use D ou triângulo para começar ou cancelar. Pare 1,5 s em cada círculo e complete a coleta e três entregas para receber 450 créditos.

O ZIP inclui apenas o jogo offline, o guia e os créditos. A árvore de desenvolvimento mantém o código do navegador em src, dependências em vendor, documentação em docs e protótipo nativo e testes em Unreal. As antigas pastas Unity e do kit, os planos, as especificações iniciais e a versão 17 foram arquivados localmente em D:\Games\Redline-Arquivo-v18. Os mapas PBR originais usados no jogo permanecem incorporados em src/pista.js.

## São Paulo • Mundo aberto

[Começar no Centro](index.html#motors) · [Atualização 17](docs/atualizacao17.md) · [Concessionária](docs/v17-1.png)

Siga 40 m, pare no retângulo laranja e pressione Enter ou X. Escolha a moto com as setas. Confirme com Enter ou X. Esc ou círculo sai sem comprar.

[Atualização 16 e medições](docs/atualizacao16.md) · [Posto](docs/v16-0.png) · [Centro](docs/v16-2.png)

Entre na Vila Aurora e abra o GPS com Tab ou direcional para baixo. Selecione Posto Aurora ou Oficina 16. Pare dentro do quadrado colorido, solte o acelerador e espere dois segundos. O serviço é gratuito. A sessão começa com 65% de combustível e 85% de condição mecânica. Os indicadores reiniciam junto com o passeio.

[Começar na Vila Aurora](index.html#aurora) · [Mapa e GPS](docs/aurora-1.png) · [Explorar a pé](docs/aurora-2.png) · [Percurso](docs/sao-paulo.md#vila-aurora)

Abra o mapa com Tab ou direcional para baixo. Clique numa rua ou use as setas para escolher entre 27 destinos. Confirme com Enter ou X. Delete ou quadrado limpa a rota. Esc ou círculo fecha o mapa. Pare e use B ou L3 para descer. Caminhe com o analógico esquerdo ou W/S e A/D. Segure Shift ou R2 para correr. B ou L3 retorna à moto quando houver espaço. Os atalhos do controle respeitam botões personalizados.

[Acesso ao Cebolão](index.html#cebolao) · [Marginal Tietê](index.html#tiete) · [Ponte dos Remédios](index.html#remedios) · [Mirante do rio](docs/tiete-1.png) · [Percurso e testes](docs/sao-paulo.md#tietê)

[Rebouças](index.html#reboucas) · [Marginal Pinheiros](index.html#pinheiros) · [Ponte Eusébio Matoso](index.html#eusebio) · [Roteiro e testes](docs/sao-paulo.md#pinheiros)

[23 de Maio sentido Ibirapuera](index.html#ibirapuera) · [Sentido Paulista](index.html#23-paulista) · [Vista panorâmica](docs/ibira-panorama.png)

Durante a pilotagem em São Paulo, pressione M ou ↑ no direcional digital para abrir ou fechar o mirante. A simulação fica pausada. Use A/D para girar, W/S para ajustar a altura ou mova o analógico esquerdo. Os atalhos são reservados apenas quando livres nas configurações de controle.

[Nove de Julho sentido Jardins](index.html#nove) · [Sentido Centro](index.html#centro-sp) · [Entrar na Paulista](index.html#sp) · [Ver o mapa, os testes e as próximas vias](docs/sao-paulo.md)

Selecione São Paulo • Mundo aberto no menu Desafio. Em Início em São Paulo, escolha a Paulista, a Nove de Julho, a 23 de Maio, Pinheiros, a região do Tietê, a Vila Aurora, a Alameda Central, o Jardim do Oeste ou a Faria Lima. O mapa tem 46 vias e áreas identificadas em escala reduzida. A linha tracejada do minimapa passa sob a Paulista. Os dois acessos ficam nas extremidades da linha laranja. Aproxime-se da Augusta a cerca de 30 km/h para experimentar a conversão. Use o minimapa para explorar as ruas nos dois sentidos. Mantenha a pasta src completa.

## Tráfego e corredor

[Comparar a frota antes](docs/frota-antes.png) · [Depois](docs/frota-depois.png) · [Resultados dos testes](docs/situacao.md#frota-e-corredor)

Use o controle de densidade no menu. Ônibus e caminhões deixam menos espaço lateral que os compactos. Durante a primeira metade da troca de faixa, o motorista pode retornar ao detectar a aproximação da moto. Após o meio da manobra ele termina a troca.

## Centro iluminado

[Noite com chuva](index.html#garoa) · [Noite seca](index.html#noturno) · [Fim de tarde](index.html#centro)

Os atalhos selecionam Passeio livre e Centro. Pressione Pilotar ou X. No menu Ambiente, Noite com chuva também funciona na Orla, no Túnel e na Serra. Mantenha quadras.js em src. As fachadas são geradas pelo código original do projeto. A via continua fechada ao acesso lateral.

[Comparações do Centro](docs/situacao.md#iteração-5--centro-iluminado) · [Captura noturna com chuva](docs/urbano-garoa.png)

## Raio 600

[Antes](docs/raio-antes.png) · [Depois](docs/raio-depois.png) · [Grau frontal](docs/raio-grau.png) · [RL frontal](docs/raio-rl.png)

O acelerador ganha força progressivamente durante o curso do R2. Os primeiros 1,5% são uma zona de repouso. Na câmera externa, grau e RL usam a frente da moto por padrão. O enquadramento permanece centralizado. Para ver o caminho durante a manobra, em Pilotagem e controles escolha Seguir a pista. R3 ou V força a visão frontal enquanto a manobra estiver ativa. A curva de resposta do motor não muda a força dos efeitos do DualSense.

## Serra 3D

[Comparação da Serra](docs/situacao.md#iteração-3--serra-3d) · [Sol alto](docs/serra-depois.png) · [Chuva](docs/serra-molhada.png)

Mantenha outono.js em src. As árvores compartilham a geometria gerada pelo código C++ da versão nativa. No navegador, Arcade e Simulação leve ajudam a inclinar nas curvas. Simulação mantém o controle manual da trajetória. O movimento da câmera acompanha a estrada e a velocidade.

Se usar um controle sem mapeamento padrão, centralize o analógico e pressione um botão. Isso evita que um periférico com eixos travados em -1 assuma a direção. A conexão direta do DualSense continua prioritária.

## Trânsito e Serra de outono

Em [Passeio livre na Serra](index.html#sol), ajuste Trânsito no menu e pressione Pilotar. Use 0% para treinar manobras sem veículos, 60% para o fluxo padrão de 21 veículos ou 100% para até 35 veículos. A preferência fica salva. Em Caça ao líder, o rival continua presente. Na campanha a 0%, o objetivo passa a ser completar 5 km.

[Serra vazia](docs/outono.png) · [Trânsito intenso](docs/intenso.png) · [Testes e limites](docs/situacao.md)

## DualSense por Bluetooth no Chrome

Com o controle conectado ao Windows, abra **Pilotagem e controles → Conectar DualSense**, escolha o DualSense e confirme no seletor do Chrome. Aperte X para iniciar. R2 acelera, L2 freia, o analógico esquerdo dirige e Options pausa. Se o controle desligar e os indicadores pararem, reconecte no Windows e use o botão do jogo para selecionar o dispositivo novamente. Para diagnóstico, abra [o painel de controle](index.html#controle). O título mostra os picos de direção, L2 e R2 em porcentagem.

## Grau e RL

Com a moto acima de 7,2 km/h, puxe o analógico esquerdo para baixo para dar grau. R2 é opcional. Para RL, empurre para cima e aperte L2 a partir de 20%. Volte ao centro para pousar. Com Seguir a pista, segure R3 ou V durante a manobra para ver a frente da moto. A assistência de ângulo do analógico funciona nos três níveis. Os atalhos antigos L1 + R2 e R1 + L2 continuam com a física de transferência de peso e risco de excesso em Simulação.

## Pilotagem

| Ação | Teclado | Controle padrão do navegador |
|---|---|---|
| Acelerar e frear | W e S ou setas | R2 e L2 |
| Inclinar | A e D ou setas | Analógico esquerdo |
| Freio traseiro | Espaço | Círculo |
| Subir e reduzir no manual | E e Q | X e Quadrado |
| Grau | G + W | ↓ no analógico esquerdo |
| RL | F + S | ↑ no analógico esquerdo + L2 |
| Câmera | C | Touchpad (B17, quando disponível) |
| Olhar atrás | V | R3 |
| Pausar ou continuar | P ou Esc | Options |
| Encerrar ou iniciar outra corrida | R | Triângulo |

Em Pilotagem e controles, clique na tecla ou no botão numerado e pressione o novo comando. Esc cancela. A direção analógica usa o eixo 0. Telas sensíveis ao toque têm botões virtuais para os comandos principais.

Passe a menos de 1,2 m dos veículos acima de 60 km/h. O multiplicador dura quatro segundos. Antecipe as curvas de trajetória soltando a direção antes de chegar à faixa desejada. Na chuva, reduza a inclinação.

O dinheiro é creditado ao encerrar a corrida. Escolha uma moto bloqueada para confirmar a compra. Cada melhoria custa $300 por moto. O progresso fica no armazenamento local do navegador, quando disponível. Mudar de navegador ou mover o arquivo pode separar os dados.

## Escopo desta versão

Protótipo WebGL em JavaScript com Three.js r160 (licença MIT em vendor/LICENSE), modelos geométricos originais e áudio sintetizado. Rodovia de três faixas com orla, centro, túnel e serra. No Passeio livre você pode escolher o setor inicial. Os sete modos compartilham o percurso. O racha é um desafio de tempo e a perseguição usa um veículo dourado. A Raio 600 tem modelo e piloto próprios. As outras quatro motos compartilham o modelo anterior. O modelo calcula separadamente velocidade e deslizamento longitudinal de cada roda. A força lateral usa o equilíbrio da moto como um todo. A suspensão estima a compressão dianteira e traseira sem amostragem do relevo por contato. Não há cidade explorável. Há queda articulada simplificada e suporte experimental a DualSense USB e Bluetooth. Consulte [a tabela de especificações](docs/situacao.md). A vibração depende da Gamepad API.

Teste automatizado no Chrome para Windows com renderização por software – partida e pausa nos sete modos, três câmeras, colisão e reinício. Na Raio 600 original em piso seco, câmbio automático, passo de 1/120 s, aceleração plena de 0 a 100 km/h em 3,54 s e frenagem dianteira de 100 a 0 em 41,1 m. Ainda faltam Android e a conclusão de todas as missões. O diretório UnityProject continua separado.


## Atualização visual

O arquivo textures.js inclui o panorama Kloppenheim 06 (Pure Sky) redimensionado e os mapas de cor, normais e rugosidade de Asphalt 02 da Poly Haven, sob CC0.

- https://polyhaven.com/a/kloppenheim_06_puresky
- https://polyhaven.com/a/asphalt_02

A cena utiliza sombras dinâmicas e reflexos do panorama. Os modelos da moto, piloto e carros são procedurais. A vegetação é simplificada. A atualização da Raio 600 foi testada na NVIDIA RTX 4060. Veja [as capturas e os testes](docs/raio-600.md). A pilotagem por DualSense Bluetooth foi confirmada no Chrome. O jogador confirmou o R2 mais suave, a resistência no L2 e o retorno automático dos comandos Bluetooth na sessão do Chrome. USB não foi testado fisicamente nesta etapa.







## Controles, câmeras e suspensão

Em Pilotagem e controles, ajuste o R2 e o L2 separadamente. O padrão é 2/8 para vibração do acelerador e 3/8 para resistência do freio. Zero desliga só aquele efeito. Os valores são salvos no navegador. O teste do L2 dura quatro segundos. Para sentir a diferença, aperte o freio gradualmente. Se perder o sinal durante uma corrida, aguarde o retorno do controle e use X para continuar.

O analógico tem resposta mais fina perto do centro em alta velocidade. A sensibilidade muda a curva sem reduzir o alcance máximo. Comece em 100 e ajuste a zona morta se houver desvio em repouso. Pressione C duas vezes a partir da câmera traseira para ver o painel. As câmeras de capacete e cockpit mostram o tráfego atrás da moto em tempo real.

[Retrovisores](docs/espelhos.png) · [Garagem](docs/garagem.png) · [Carros](docs/interior.png) · [Grau](docs/grau.png)

## Serra

[Abra a serra em Passeio livre](index.html#serra) e pressione Pilotar. Também é possível escolher Passeio livre e Serra no menu. O atalho seleciona fim de tarde sem sobrescrever o clima salvo. Os paredões foram modelados por código e usam os mapas de cor e normais de [Rock Face 03, Poly Haven](https://polyhaven.com/a/rock_face_03), sob CC0, incorporados em pedra.js. As coníferas usam silhuetas procedurais em planos cruzados. Não é necessária conexão com a internet.

## Via expressa do Centro

Abra [o Centro](index.html#centro) e pressione Pilotar. O atalho seleciona Passeio livre, Centro e fim de tarde. Escolha Noite ou Chuva no menu para comparar a iluminação. As placas são cenográficas e o percurso continua linear. As torres, viadutos, árvores, placas e materiais de fachada foram gerados localmente em cidade.js. Não foram incorporados arquivos do vídeo. Testes no Chrome confirmaram a entrada pelo km 0,4 e a renderização nas três condições. As capturas usam tráfego posicionado para inspeção. As medições anteriores de FPS são da versão antiga do Centro.

## Serra com sol alto e novas quedas

Abra [a Serra com sol alto](index.html#sol) e clique em Pilotar. Também é possível selecionar Sol alto no menu de clima em outros trechos. A câmera traseira ficou mais próxima e a Raio 600 ganhou detalhes claros no macacão. Em impactos fortes, a câmera acompanha em câmera lenta o início da queda. A moto gira e desliza separada do piloto. [Veja os testes e as capturas](docs/situacao.md#sol-alto-e-colisões).

O céu em dia.js usa a versão JPEG de [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), Poly Haven, licença CC0, redimensionada para 4096 × 2048 e incorporada para uso offline. Nenhum arquivo dos vídeos foi usado no jogo.

O [projeto Unreal em C++](Unreal/README.md) é experimental. A versão jogável offline continua em index.html.










[Raio 600 na iteração 11 • capturas, controles e testes](docs/raio-600.md#iteração-11)

[Iteração 12 • iluminação, comparações e desempenho em São Paulo](docs/iluminacao.md)
