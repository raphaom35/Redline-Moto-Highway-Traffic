# Costa Sul • protótipo nativo

Redline.uproject aponta para 5.9 conforme o alvo pedido. Sem UnrealEditor.exe localizado nas unidades D, E e Program Files de C. Associação, compilação do módulo, renderização e suporte físico ao controle na Unreal ainda sem validação. O teste independente usa apenas MSVC e a biblioteca padrão do C++.

Com a instalação correspondente, gere os arquivos de projeto para Redline.uproject e compile RedlineEditor em Development Win64. Abra o projeto e use Play no mapa Entry. O GameMode cria a estrada ao iniciar. A cena usa formas básicas do motor como marcadores temporários. Não há assets dos jogos de referência no pacote.

W/S aceleram e freiam, A/D mudam a posição lateral, G levanta a frente e F com S levanta a traseira. V mostra a frente. Com controle mapeado pelo motor, use os gatilhos, o analógico esquerdo e R3. O percurso segue a linha central automaticamente. Esta versão ainda não importa o progresso ou os modelos WebGL.

Execute Tests/test.cmd com Build Tools 2022. O ensaio verifica fechamento, espaçamento, largura, declive e comandos em Serra.h, sem carregar a Unreal.

## Roteiro

- [x] Controle assistido e câmera frontal no navegador
- [x] Curva fechada de 3,2 km e relevo contínuo em C++
- [x] Testes do núcleo em MSVC
- [/] Módulo nativo com estrada, sol, atmosfera, neblina, configuração de Lumen e câmera
- [ ] Compilar e inspecionar no editor, validar exposição, reflexos, nuvens volumétricas e desempenho
- [/] Vegetação de outono, Nanite, asfalto PBR, prédios e mapas com saídas e World Partition
- [/] Tráfego de 0 a 100%, ciclo de veículos, três faixas, carros, ônibus, caminhões, frenagem, desvios e colisões
- [ ] Calibrar torque por marcha e R2, integrar Enhanced Input e validar USB e Bluetooth no motor
- [ ] Contato independente das rodas, suspensão, inclinação, aderência e queda articulada
- [ ] Integrar as cinco motos, materiais e pilotos articulados
- [ ] Comparar capturas e FPS e revisar as sete notas com testes de pilotagem

## Iteração 2

Traffic.h mantém até 35 veículos, com três dimensões de carroceria e três faixas. O teste independente em Tests/test.cmd inclui o tráfego. No módulo do editor, Density ajusta a população em passos de 1%. Durante Play, + e - alteram o fluxo em 5 pontos e recriam os veículos em torno da moto. O HUD exibe o percentual. As carrocerias nativas são formas provisórias. Contatos reiniciam a sessão após 1,4 s.

O modelo original Art/SM_Outono.glb foi gerado por Tools/Autumn.cpp. Para regenerar, execute Tools/BuildTree.cmd. Tests/PreviewTree.ps1 lê o GLB e renderiza seus 68.412 triângulos no Chrome a partir do Three.js distribuído no ZIP. O arquivo usa cores por vértice e material de duas faces.

Com o projeto aberto no editor, execute Tools/ImportTree.py pelo menu de scripts Python. O script importa em /Game/Art/SM_Outono e aplica o material e as opções de Nanite a esse recurso. Ele reutiliza o modelo se o caminho já existir. A cena procura esse recurso no início do Play. Se estiver ausente, mantém copas provisórias. Importador, configuração de Nanite, HUD e cena C++ ainda não foram executados no editor. A prévia externa não comprova o funcionamento dentro da Unreal.
## Iteração 3

A pista nativa usa 32 trechos de malha procedural de 100 m. As bordas a 6,3 m do centro acompanham o relevo e a inclinação transversal de até 6,5%. Serra.h usa a curvatura e a distância entre rodas para calcular inclinação e declive. A câmera acompanha a direção da curva. A assistência usa o centro da estrada como referência, com limite de força lateral. A colisão da malha gerada não substitui a física analítica do piloto.

O script Tools/ImportRoad.py lê os mapas fornecidos em pista.js no diretório pai, extrai os PNG para Saved/RoadMaps e cria /Game/Art/M_Asfalto no editor. Execute pelo console Python da Unreal, com a pasta completa extraída. Reutiliza as texturas de mesmo nome e altera suas configurações de compressão e cor. Se o material já existir, o script para antes de editar. O importador presume normal de espaço tangente OpenGL e inverte o canal verde para a Unreal. Conferir iluminação no editor. Sem o material, a pista usa cor cinza. Os três PNG de 1024 × 1024 foram decodificados fora do editor. O script e o módulo Unreal não foram executados.

Tools/BuildTree.cmd também grava outono.js no diretório pai. A exportação adicional manteve o GLB idêntico byte a byte. Tests/SerraWeb.ps1 cria um perfil temporário do Chrome, testa a renderização offline e grava docs/serra-depois.png. Os resultados estão em [situação](../docs/situacao.md).
## Iteração 4 • Esportiva nativa

O modelo próprio de raio.js foi convertido por Tools/ExportBike.ps1 com Tools/ExportBike.js para Content/Redline/Raio600.bin. O exportador abre uma cópia temporária com perfil limpo do Chrome e substitui apenas a malha gerada. O jogo nativo carrega o binário na inicialização e monta a moto em componentes de malha procedural. O código mantém o modelo básico de reserva se o arquivo não carregar. A corrente nativa acompanha a balança sem avanço individual dos elos. A pintura exportada é laranja.

Tools/BikeMaterial.py cria o material M_Raio quando executado no editor. Ele contém parâmetros de cor, metalicidade e rugosidade usados em tempo de execução. Sem o material, o código usa BasicShapeMaterial. Tests/test.cmd valida a estrutura da malha exportada e o núcleo C++. Tests/BikeWeb.ps1 verifica poses, manobras e acelerador na versão web. O módulo Unreal ainda não foi compilado nem executado no editor.
## Iteração 5 • Centro e luzes

City.h descreve o trecho de 800 m a 1.568 m do circuito nativo. A geração usa uma semente fixa. Tools/BuildCity.cmd recompila Tools/CityExport.cpp e atualiza quadras.js na pasta do jogo offline. O navegador aproveita oito quadras de prédios em dez trechos, reservando dois para viadutos. A posição das quadras nas duas versões é diferente. Não há ruas laterais dirigíveis nesta fase.

O código do GameMode usa N para alternar entre sol e noite. A iluminação acompanha o jogador com um grupo de luzes pontuais reposicionadas nos postes. Tools/CityMaterial.py cria M_Centro no editor para controlar a emissão dos painéis de janela. Sem o material personalizado, o código utiliza variação de cor. O farol e a lanterna acompanham a pose da moto. A configuração de nuvens usa [UVolumetricCloudComponent](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UVolumetricCloudComponent) e referencia o [material padrão do motor](https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-cloud-material-in-unreal-engine). O pacote não contém arquivos de conteúdo da Epic. A compilação com o editor, o material e o resultado de iluminação ainda precisam de validação.

Tests/test.cmd inclui verificações de distribuição e afastamento das peças. Tests/CityWeb.ps1 usa -Weather 4 para sol ou -Weather 5 para noite com chuva e -Runs para o número de execuções. O resultado de desempenho é exclusivo do navegador.

### Desgaste e materiais

Tools/ExportWear.ps1 usa Chrome para gerar Tools/Desgaste.png com o mesmo código de desgaste.js do navegador. O arquivo vem incluído. O script Tools/ImportRoad.py combina os canais de cor e rugosidade da máscara com os mapas do kit ao criar M_Asfalto. A coordenada UV0 da pista original cobre 1,26 repetições nos 12,6 m de largura. O importador centraliza a camada de 16 × 80 m. Materiais M_Asfalto já existentes são preservados e não recebem a camada automaticamente. A separação de materiais da roupa e da carenagem usa M_Raio. As alterações do editor não foram executadas. O primeiro distrito de São Paulo está implementado no navegador.

## São Paulo experimental

Os argumentos de lançamento -Paulista, -Nove e -Ibirapuera selecionam o distrito de São Paulo no código do módulo. O primeiro inicia na Paulista, o segundo na rampa da Nove de Julho em direção aos Jardins e o terceiro na 23 de Maio. Sem esses argumentos, a Costa Sul continua padrão. O distrito nativo tem direção livre, minimapa, geometria simplificada com blocos instanciados, rampas, cobertura e farol. A colisão com o limite da via aplica retorno automático. O tráfego nativo do distrito usa até 11 veículos na 23 de Maio. Os semáforos, o mirante e os carros nas ruas adjacentes são exclusivos do navegador.

Source/Redline/Paulista.h fornece a geração geométrica e a seleção de nível. Tests/test.cmd validou na iteração 9 um total de 6.261 peças, incluindo 264 segmentos de piso do corredor inferior, os dois sentidos de travessia e a passagem por cima na Paulista e na Alameda Santos. O teste executa a biblioteca independente. O módulo, o HUD e os argumentos não foram validados no Unreal Editor.


A iteração 10 estende Paulista.h com terreno, rampas, vias de acesso, curva da pista elevada e separação em altura. Express.h calcula posição e frenagem de carros, ônibus e caminhões em dois percursos de retorno. Os testes em MSVC cobrem o núcleo independente. A seleção de mapa pelos argumentos, a exibição das instâncias e o HUD ainda não passaram por validação no editor.

Iteração 11 • Raio600.bin atualizado para 132 seções e 107.352 triângulos. [Origem, curvas e limitações do exportador](../docs/raio-600.md#iteração-11).

Iteração 12 • J alterna o ciclo solar de três minutos. N troca dia e noite manualmente. Os testes independentes cobrem o cálculo solar e a geometria dos postes. A tecla e a cena ainda precisam de validação no editor.

Iteração 13 • Use -Pinheiros para largar na aproximação da Ponte Eusébio Matoso. Paulista.h e Express.h têm o traçado e o tráfego. O teste independente confere a altura das três pontes, as duas margens e a densidade combinada dos dois distritos. O mapa nativo usa geometria simplificada e precisa de validação no editor.

O código da iteração 13 centraliza a câmera frontal nas manobras, orienta o garfo e a roda dianteira da Raio 600 e inclui o binário com 111.800 triângulos. A seleção Seguir a pista é exclusiva do navegador nesta versão. A integração no editor continua pendente.

Iteração 14 • -Tiete seleciona a marginal. A geometria nativa é simplificada. O núcleo C++ tem a ligação entre as marginais, três travessias sobre o Tietê e até 33 veículos na soma de 23 de Maio, Pinheiros e Tietê. A resposta física do contraesterço é verificada em ambos os sentidos por SerraTest.cpp. A cena, o argumento de partida e o HUD nativo ainda precisam de validação no Unreal Editor.

## Vila Aurora

Use -Aurora para iniciar na praça. A malha simplificada, o minimapa e as conexões de pista estão no código nativo. O teste em SerraTest.cpp exercita os acessos e o limite das quadras. A navegação por destino, a exploração a pé e a redistribuição de carros desta etapa estão na versão web. O Editor ainda precisa de validação.
