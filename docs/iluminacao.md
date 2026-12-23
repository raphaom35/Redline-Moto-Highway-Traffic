# Iluminação • Iteração 12

[Iniciar na 23 de Maio](../index.html#ibirapuera). Use a seleção de clima para comparar o sol alto, a noite com chuva e o ciclo de dia e noite. No ciclo, a direção solar varia ao longo do tempo. No mapa de São Paulo, o céu e o sol ficam orientados em relação à cidade durante as curvas.

| Situação | Iteração 11 | Iteração 12 |
| --- | --- | --- |
| Sol alto | [Antes](luz12-antes0.png) | [Depois](luz12-depois0.png) |
| L2 na chuva à noite | [Antes](luz12-antes1.png) | [Depois](luz12-depois1.png) |
| Grau na chuva | [Antes](luz12-antes2.png) | [Depois](luz12-depois2.png) |

Capturas de Chrome com semente 75, moto parada na posição inicial e poses controladas. As imagens da iteração 12 precedem a divisão dos lotes de geometria. [Transição de clima](luz12-depois3.png).

## Superfícies e iluminação

- Cada pneu da moto tem uma área de contato calculada pela transformação da roda. A contribuição diminui quando a roda sobe. As áreas dos oito veículos mais próximos acompanham orientação, largura e comprimento. A diferença de altura evita projetar sombras de contato sobre a pista inferior.
- O brilho vermelho no asfalto acompanha a lanterna da moto durante a frenagem. A intensidade depende da chuva e da hora. O material da pintura e a viseira passam a refletir mais o entorno molhado. Uma virada de cerca de 8,5 graus já atualiza a captura local.
- O distrito usa as posições de luminárias da cena para selecionar quatro luzes pontuais e até doze reflexos de postes no piso. Pedras, ondulações e desníveis ainda usam aproximações locais. A reflexão plana pode se desalinhar nas rampas. A projeção de contato é analítica, sem traçado de raios. Não foram importadas imagens nem bibliotecas novas.

## Desempenho

Chrome headless, WebGL ANGLE Direct3D 11, NVIDIA GeForce RTX 4060, 1184 × 665, 35 veículos, sol alto. Três execuções independentes de ParqueWeb.ps1 por versão, com 12 quadros de aquecimento, 120 medidos e leitura de pixel por quadro. O percurso medido avançou 42,39 m incluindo o aquecimento.

| Configuração | FPS por execução | Mediana |
| --- | --- | --- |
| ZIP da iteração 11 | 259,4 · 262,4 · 253,1 | 259,4 |
| Iluminação nova, antes de dividir a geometria | 194,0 · 233,5 · 219,1 | 219,1 |
| Iluminação nova e divisão em setores | 277,3 · 184,3 · 238,9 | 238,9 |

Os maiores lotes do mapa foram repartidos em 200 grupos espaciais com 30.823 instâncias. Na câmera inicial, a contagem informada pelo renderizador para a passagem principal caiu de 562.446 para 311.406 triângulos, enquanto as chamadas de desenho aumentaram de 126 para 185. Todas as células ficam na memória. O ganho em triângulos não garante aumento de FPS. A mediana final ficou cerca de 8% abaixo da versão 11 e as execuções tiveram grande variação. A causa do resultado isolado de 130 FPS da iteração 11 continua indeterminada.

## Validação

LightWeb.ps1 verifica a posição solar numa curva de 90 graus, atualização das reflexões, o grau, o RL, orientação e altura no envio dos dados de tráfego, o sinal vermelho na leitura de pixels da faixa inferior do quadro, postes, shaders e preservação do objeto de progresso. As posições de teste são sintéticas. Não houve novo ensaio físico de Bluetooth.

O núcleo nativo Daylight.h calcula um ciclo de 180 segundos. SerraTest.cpp verifica 10.800 instantes, periodicidade da intensidade e presença das luminárias em Paulista.h. A tecla J alterna o ciclo no código do modo Unreal, e N retorna à alternância manual. A integração de cena aguarda compilação e validação no Unreal Editor.
