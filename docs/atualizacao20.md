# Redline 20 • Estúdio e Faria Lima

[Como testar](../COMO_TESTAR.md) · [Dia](v20-dia.png) · [Chuva](v20-noite.png) · [Dia na v19](v19-0.png)

## Ambientação

A vista do [Internacional Plaza](https://street-view.io/s/-23.591350,-46.681760) orientou a marquise de táxi, grades baixas, sinalização amarela e fachadas. A [vista perto do Pátio Victor Malzoni](https://street-view.io/s/-23.586700,-46.682900) orientou a arborização mais próxima do meio-fio, o gramado e os bancos. As vistas foram consultadas no Street View.io. O Instant Street View indicou navegador incompatível. A geometria foi gerada em código e continua em escala reduzida.

Nos quatro trechos da avenida há 48 trajetórias de pedestres em duas calçadas, com animação e distância de exibição limitada. Os novos pedestres ficam nas calçadas. Os semáforos e travessias coordenadas na JK continuam pendentes.

## Veículos

- A Raio 600 recebeu [Polar](v20-moto.png) e [Fogo](v20-fogo.png), com grafismos originais e trama de carbono. Para usar só a cor selecionada na garagem, escolha Cor da garagem. As fotos fornecidas serviram de referência de acabamento. A malha esportiva continua sendo a Raio 600.
- O [Elva local](v20-elva.png) usa uma malha simplificada convertida de McLaren Elva/McLaren Elva.glb por Unreal/Tests/ElvaLocal.ps1. A conversão agrupa vértices, separa eixos e recria os materiais sem importar as texturas originais. O arquivo gerado ocupa cerca de 7,6 MB. A origem não inclui licença de redistribuição verificável.
- O ZIP usa o [Brisa GT](v20-brisa.png), um conversível original mais leve. As duas variantes têm rodas animadas no trânsito. O carro aparece em exposição junto ao primeiro ponto de táxi. Os esportivos próximos usam a simulação e as dimensões de colisão do veículo substituído. A troca para a carroceria comum a 85 m ainda pode ser perceptível.
- No estúdio, arraste para girar, use a roda para aproximar, alterne entre os veículos e saia com Esc. O controle também tem comandos de estúdio. Não houve validação física do DualSense nesta etapa.

## Validação

AtelierWeb verificou o estúdio, a volta ao menu, as rodas, os pedestres e a troca de modo. No teste a 60% de trânsito apareceram 16 pedestres e dois esportivos próximos. JardinsWeb registrou 19 desvios em 240 segundos simulados sem sobreposição detectada entre veículos locais. CurvasWeb completou as duas conversões na JK no seco e no molhado.

Chrome headless, RTX 4060, ANGLE D3D11, 1184 × 665, qualidade Alta, trânsito a 100%, moto parada na largada e trânsito ativo. Três séries de 120 quadros após 12 de aquecimento com sincronização por leitura de pixel. Outros testes do navegador puderam rodar simultaneamente. Os números são amostras curtas.

| Versão e ambiente | FPS nas séries | P95 em ms |
|---|---|---|
| ZIP, sol | 146,1 / 156,1 / 151,6 | 7,9 / 7,5 / 7,4 |
| ZIP, chuva à noite | 80,3 / 73,3 / 69,9 | 13,6 / 15,3 / 16,0 |
| Local, sol | 121,9 / 123,6 / 127,7 | 9,5 / 9,1 / 8,7 |
| Local, chuva à noite | 74,9 / 83,3 / 81,1 | 18,5 / 14,0 / 14,3 |

Para preparar uma nova edição pública use Unreal/Tests/PacoteWeb.ps1. O processo cria uma cópia separada com o arquivo de dados privados substituído, extrai o ZIP e executa Atelier, Jardins, Bike, Curvas, Traffic, Explore e Light. Distribua apenas o ZIP verificado.
