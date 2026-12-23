# Redline 21 • Cruzamentos da JK

[Como testar](../COMO_TESTAR.md) · [Travessia diurna](v21-travessia.png) · [Noite com chuva](v21-sinal.png) · [Interior local](v21-interior.png)

## O que mudou

- A JK ganhou semáforos coordenados nos encontros com Faria Lima e Santo Amaro. O ciclo nominal de 41 segundos separa os eixos, reserva o vermelho de segurança e dá 13 segundos aos pedestres. Há dois pedestres na faixa sul de cada cruzamento. A fase pode atrasar se um carro ainda estiver saindo. Se o jogador permanecer sobre a faixa, o ciclo pode pular a travessia. A sinalização do painel é um auxílio. O piloto precisa respeitar o vermelho.
- Os carros usam linhas de retenção e cedem passagem antes das travessias. Os desvios continuam predefinidos. Em um sentido os motoristas podem desviar pela JK e no outro usam a faixa adjacente à moto parada. Os novos sinais não controlam todos os cruzamentos do mapa.
- O menu Pilotagem e controles mostra o eixo horizontal bruto e a resposta calculada para baixa velocidade. A medição de centro dura dois segundos e acrescenta três pontos percentuais à maior oscilação observada. Se o eixo ultrapassar 32% ou houver desconexão, a medição é cancelada. Restaurar repõe 100% de sensibilidade e 10% de zona morta, sem alterar a garagem.
- A direção suaviza a inversão e o retorno em velocidade. A suspensão tem amortecimento maior no retorno e resistência progressiva perto do fim do curso. O piloto projeta o quadril na curva, acompanha o guidão com a cabeça e se aproxima do tanque em velocidade. São aproximações de uma simulação de dois eixos.
- A Raio ganhou reservatório, comandos e pesos de guidão. Os automóveis receberam instrumentos e console. Na instalação local o Elva em movimento troca para o Brisa GT além de 36 m e volta abaixo de 30 m. Como são modelos diferentes, a troca pode aparecer. O carro em exposição deixa de ser desenhado além de 56 m. O ZIP inclui apenas o Brisa GT.

## Resultados no Chrome

**JKWeb** simulou quatro bloqueios por condição de piso, dois por sentido, com 100% de trânsito. Foram 240 s por cenário, total de 32 minutos simulados. Nos oito cenários não houve sobreposição detectada entre carros dos Jardins a 10 Hz, carro parado por 30 s seguidos ou faixa ocupada por carro durante a travessia. O ensaio verifica a faixa a 30 Hz. Isso não garante ausência de conflitos em outras situações.

**EntradaWeb** passou pelos dois lados da JK no seco e no molhado, sem trânsito e com comandos digitais simulando o relatório de controle. A velocidade de aproximação é medida a 45 m do centro do cruzamento e a de entrada a 7 m. O ensaio reduz a velocidade antes da conversão.

| Alvo de aproximação | Aproximação medida | Entrada na curva |
|---|---|---|
| 15 km/h | 15 km/h | 15 km/h |
| 30 km/h | 30 km/h | 22 km/h |
| 50 km/h | 49 km/h | 22 km/h |

**MovimentoWeb** verificou uma oscilação simulada de 4%, zona morta resultante de 7%, prévia com deflexão de 63% e restauração dos padrões. A prova física de conforto e precisão no DualSense fica pendente. O código de conexão USB e Bluetooth não foi alterado.

### Desempenho em movimento

Chrome headless, RTX 4060 via ANGLE D3D11, 1184 × 665, qualidade Alta e trânsito a 100%. Cada série parte da Faria Lima com acelerador aberto, 20 quadros de aquecimento e 140 medidos em passos de 1/60 s, com leitura sincronizada de pixel. Foram cerca de 27 m no seco e 18 m na chuva incluindo o aquecimento. P95 indica o tempo de quadro abaixo do qual ficaram 95% das amostras.

| Instalação | Ambiente | FPS por série | FPS mediano | P95 por série em ms |
|---|---|---|---|---|
| Local | Dia | 156,3 / 158,1 / 159,9 | 158,1 | 7,2 / 7,1 / 7,2 |
| Local | Noite com chuva | 99,0 / 103,0 / 81,3 | 99,0 | 11,9 / 11,0 / 18,9 |
| ZIP | Dia | 123,3 / 166,6 / 171,5 | 166,6 | 10,3 / 6,9 / 6,5 |
| ZIP | Noite com chuva | 102,5 / 102,8 / 104,1 | 102,8 | 10,4 / 10,4 / 10,4 |

As séries são curtas e podem sofrer interferência de outras execuções do Chrome. A versão 20 foi medida com moto parada, portanto os valores das duas versões não são comparáveis diretamente. As capturas ilustram o cruzamento com a câmera posicionada para inspeção e são independentes das medições.

Para reproduzir a verificação do ZIP execute `powershell -NoProfile -ExecutionPolicy RemoteSigned -File Unreal/Tests/PacoteWeb.ps1` na raiz do projeto. O script separa os dados privados do Elva e só substitui o pacote após os testes.
