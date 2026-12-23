Este relatório registra a etapa anterior. Para a física e os controles atuais, consulte [a situação atual](situacao.md).

# Raio 600 • comparação e testes

A Raio 600 é a esportiva disponível desde o início. A nova geometria foi criada para o projeto em `raio.js` com malhas paramétricas, perfis de carenagem, formas do Three.js e componentes instanciados. O modelo não utiliza arquivos de terceiros. A pista mantém o kit PBR fornecido, o ambiente da Poly Haven sob CC0 e o Three.js r160 sob a licença MIT incluída em vendor/LICENSE.

| Câmera | Antes | Depois |
|---|---|---|
| Garagem | ![Raio anterior](antes-garagem.png) | ![Carenagem e transmissão](depois-garagem.png) |
| Traseira | ![Piloto anterior](antes-traseira.png) | ![Piloto articulado](depois-traseira.png) |

Na garagem, a carenagem lateral ganhou entradas de ar, proteção inferior, bolha e aletas. Os aros agora deixam ver a pista entre os raios. Os discos giram com as rodas, e as pinças ficam no garfo e na balança. A corrente acompanha a roda traseira. Na vista traseira, o piloto tem ombreiras, protetor de coluna e capacete independente. Em curva, a bacia e o tronco se deslocam para dentro, o joelho abre e a cabeça acompanha a trajetória. O piloto se abaixa com a velocidade.

![Teste de inclinação](curva.png)

O ângulo de cada roda é a distância percorrida dividida pelo raio de 0,332 m. A animação da suspensão usa o sinal de transferência de carga do jogo para mover o chassi em relação aos eixos. Não calcula derrapagem individual, curso por contato com o solo nem deformação dos pneus. Os braços e as pernas usam segmentos ajustáveis com mãos e pés ancorados. O piloto da queda continua usando o modelo articulado simplificado. A mudança de modelo se aplica à Raio 600. As outras quatro motos mantêm a geometria anterior.

## Desempenho

Chrome em modo headless no Windows, WebGL pelo ANGLE em Direct3D 11, NVIDIA GeForce RTX 4060. Área de renderização de 1084 × 585. Comparação com a versão do ZIP anterior, mesma semente aleatória, esportiva, vista traseira e orla seca. Com o jogo em execução, o teste avançou a posição na estrada a 10 m/s, sem usar o acelerador. Após dois segundos de aquecimento, contou intervalos de requestAnimationFrame por cinco segundos.

| Versão | Intervalos | Tempo | Média |
|---|---:|---:|---:|
| Antes | 500 | 5,0001 s | 100,0 FPS |
| Depois | 500 | 5,010 s | 99,8 FPS |

Uma amostra curta por versão. A diferença de 0,2 FPS é pequena demais para concluir que houve perda de desempenho. O teste não mede a taxa mínima em tráfego denso, chuva ou tela cheia.

## Testes funcionais

- No Chrome, as cinco motos e as três câmeras renderizaram. A queda da esportiva retornou ao menu. A abertura da garagem e o reinício mantiveram o registro local redline3 no perfil de teste. O ZIP não contém dados do jogador.
- O diagnóstico do jogo no Chrome confirmou permissão WebHID, interface Bluetooth e mais de 37 mil pacotes HID recebidos. A Gamepad API também detectou um controle. Não se inferiu resistência mecânica a partir do sucesso de envio.
- Nos dois testes físicos, o jogador não sentiu efeitos no navegador e a reconexão não funcionou. A segunda versão incluiu monitoramento dos pacotes e tentativa de reabrir interfaces autorizadas. O diagnóstico registrou zero reaberturas. A causa ainda não foi isolada.
- O teste direto anterior do Windows confirmou vibração. O caminho USB foi mantido e não foi retestado fisicamente nesta etapa. O teste de gatilhos no navegador é opcional. Acesse [o modo de diagnóstico](../index.html#controle) para abrir o painel no Chrome.


## Iteração 11

| Câmera | Versão 10 | Versão 11 |
|---|---|---|
| Traseira | [Antes](raio-antes0.png) | [Depois](raio-depois0.png) e [freando](raio-depois3.png) |
| Garagem sem menu sobreposto | [Antes](raio-antes1.png) | [Depois](raio-depois1.png) |
| Frontal em grau de 37° | [Antes](raio-antes2.png) | [Depois](raio-depois2.png) |

Capturas no Chrome com a mesma semente 75, Raio 600, sol alto e enquadramento fixo em cada par. A câmera de garagem foi acionada após iniciar a partida para esconder os menus. O enquadramento frontal deixa ver a parte inferior da moto, ainda simplificada.

O gerador original em raio.js interpola os perfis da carenagem, tanque, rabeta, banco e bolha. Os silenciadores usam perfis de revolução. As novas faixas articuladas acompanham os segmentos dos membros. Os desenhos do macacão, capacete e placa fictícia foram criados em Canvas 2D com a fonte local do sistema. Nenhum arquivo externo novo é necessário. A lanterna responde à frenagem dianteira ou traseira no navegador.

O início do curso de R2 ficou mais suave. Em 25% de pressão, a demanda teórica passou de 18,0% para 16,9%. A interpolação cúbica preserva os onze pontos de torque e limita os extremos. A saída da zona morta do analógico tem transição suave no primeiro décimo do curso útil. Não alteramos os parâmetros dos efeitos hápticos.

O teste BikeWeb em Chrome verificou a luz de freio, 99 poses, 1.000 intervalos das curvas e entradas sintéticas de controle. O DualSense físico precisa de novo teste de sensibilidade. As alterações se aplicam ao modelo esportivo. A física continua aproximada.

O exportador em Unreal/Tools/ExportBike.js gerou Raio600.bin com 132 seções e 107.352 triângulos. O formato atual armazena geometria, normais e cores por seção. Os desenhos em textura e a luz de freio variável estão apenas na versão WebGL. O núcleo C++ usa as novas curvas, mas ainda falta validar o conjunto no Unreal Editor.
