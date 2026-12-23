# Créditos da versão offline

- Three.js r160, licença MIT em vendor/LICENSE.
- [Asphalt 02, Rob Tuytel](https://polyhaven.com/a/asphalt_02). Mapas JPEG 1K de cor, normais OpenGL e rugosidade. Os dois primeiros já estavam no projeto, verificados por SHA-256. O terceiro foi incorporado na versão 18. A camada é combinada com o pavimento PBR original do kit em src/pista.js.
- [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky), [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) e [Rock Face 03](https://polyhaven.com/a/rock_face_03). Os recursos da Poly Haven usam [CC0](https://polyhaven.com/license).
- Os modelos do Redline são gerados em código. [CGTrader](https://www.cgtrader.com/3d-models/motorcycle) e [Sketchfab](https://sketchfab.com/tags/motorbike) serviram como referências de detalhamento. Nenhuma malha desses catálogos foi distribuída.
- O som é sintetizado em Web Audio. [Debsound](https://freesound.org/people/Debsound/sounds/391748/) e [Hencocor](https://freesound.org/people/Hencocor/sounds/407437/) têm exemplos de motor no Freesound com restrição de uso comercial. Nenhuma dessas gravações foi incorporada.

## Jardins • versão 19

Geometria, mobiliário, sinalização, trajetos e fachadas originais gerados em src/jardins.js. A ciclovia e as torres usam como referências a [Prefeitura de São Paulo](https://prefeitura.sp.gov.br/web/pinheiros/w/noticias/32278) e a [foto do encontro entre JK e Faria Lima](https://commons.wikimedia.org/wiki/File:JK_-_Faria_Lima.jpg). O mapa é uma interpretação compacta. Nenhum panorama, fotografia, traçado ou textura do Google foi incorporado.

## Versão 20

As vistas do [Internacional Plaza](https://street-view.io/s/-23.591350,-46.681760) e do [trecho próximo ao Pátio Victor Malzoni](https://street-view.io/s/-23.586700,-46.682900) foram consultadas para orientar os detalhes urbanos. Os panoramas não fazem parte do jogo.

O Brisa GT, os acabamentos Polar e Fogo e o mobiliário foram modelados ou desenhados em código para o projeto. As imagens de motos enviadas pelo usuário serviram como referência de acabamento. A cópia privada usa uma malha simplificada do McLaren Elva.glb fornecido pelo usuário. O arquivo indica captura do visualizador Sketchfab e não traz comprovação de licença de redistribuição. O ZIP exclui o GLB e a malha derivada. Não distribua a pasta local com o modelo sem verificar os direitos.

## Revisão gráfica de dezembro de 2026

Novas peças, fachadas, materiais e vegetação procedurais criados no projeto. A consulta visual ao [OpenStreetMap, © colaboradores, ODbL](https://www.openstreetmap.org/copyright), a panoramas de rua e a documentos municipais orientou o desenho compacto dos Jardins. O pacote não contém mapas, panoramas, texturas extraídas das referências nem o modelo privado.

## Versão 23

Novos detalhes das motos, Brisa GT, demais veículos, roupas, placas e mobiliário criados em código no projeto. Referências visuais do [entorno da JK](https://street-view.io/s/-23.59135,-46.68176) e da [ciclovia da Faria Lima](https://street-view.io/s/-23.58180,-46.68420). O desenho viário é uma interpretação compacta. Não foram adicionados recursos externos nem chamadas a serviços de mapas.

## Acabamento fotorrealista e loading

`src/fotorrealismo.js` adiciona tone mapping ACES, exposição por clima, sombras mais definidas e vinheta/grão de lente (desligados em Baixo). A tela de loading mostra o progresso do carregamento e reaparece ao pressionar PILOTAR. Os vídeos e sites de referência não puderam ser acessados e nenhum asset de terceiros foi incorporado; apenas os recursos CC0 já listados acima são usados.
