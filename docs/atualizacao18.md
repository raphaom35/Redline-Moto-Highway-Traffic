# Redline 18 • Jardim do Oeste

[Início da entrega](../index.html#entregas) · [Guia de teste](../COMO_TESTAR.md) · [Dia](v18-start0.png) · [Noite com chuva](v18-start1.png) · [Mapa](v18-1.png) · [Raio 600](v18-3.png)

## O que mudou

Quatro vias novas ligam o Centro à Vila Aurora e aos galpões junto ao Tietê. A malha fictícia cresceu cerca de 4,06 km, para aproximadamente 30,3 km de eixos, 41 vias e áreas e 22 destinos. O asfalto ganhou normais e rugosidade de detalhe a cada 3 m sobre o pavimento do kit. A Raio 600 recebeu aletas, fixações e placa. Os carros ganharam discos, pinças, maçanetas e acabamentos. Veja [antes](v18-antes.png) e [depois do ajuste no material](v18-0.png), antes da instalação do pórtico. Consulte os [créditos](CREDITOS.md) para a procedência.

Os carros usam dois novos circuitos com conversões tangentes, setas, desaceleração na chuva e distância do veículo à frente. A frota máxima continua em 57. A travessia da Rua da Estação considera a chegada diagonal da moto antes de liberar os pedestres. Os testes de queda usam uma grade de colisão para fachadas e obstáculos retangulares alinhados aos eixos. Isso ainda deixa de fora peças inclinadas, vegetação e colisões detalhadas no túnel e no viaduto.

O áudio Web Audio tem camadas de motor, escape, vento, chuva e trânsito próximo. A reprodução obedece ao controle Som. O projeto permanece offline. Não houve avaliação auditiva em caixas de som nem novo ensaio com controle físico ou Unreal Editor nesta etapa.

## Validação da versão web

As rotinas PowerShell em Unreal/Tests usam Chrome com perfis temporários. O teste TripWeb.ps1 percorre o trecho Centro–Paulista–Pátio Aurora–Tietê sem reiniciar, com velocidade controlada em 8 m/s. Uma execução inicial cortou a curva para a contramão e colidiu. Após ajustar a trajetória do piloto de teste para a faixa correta, as seis combinações de clima e trânsito completaram 2.844 m sem colisão. Esse ensaio não mede a dificuldade para um piloto humano.

OesteWeb.ps1 verifica o traçado a cada 50 cm, a reação diagonal, uma fachada, o GPS e o pagamento único. O ensaio de entrega posiciona o jogador em cada parada. O teste de frota simula oito minutos por combinação a 30 passos por segundo, com observador parado no Oeste. Verifica sobreposições dos novos carros com o restante da frota a cada 0,1 s e paradas de 30 s ou mais. Não houve sobreposições amostradas nem bloqueios nos seis casos. Os trajetos são predefinidos e não há escolha livre de destino por motorista.

| Trânsito | Motoristas entre bairros | Voltas somadas por cenário | FPS seco | P95 seco | FPS chuva à noite | P95 chuva |
|---|---:|---:|---:|---:|---:|---:|
| 0% | 0 | 0 | 116,2 | 10,8 ms | 91,1 | 15 ms |
| 50% | 4 | 4 | 126,0 | 9,4 ms | 126,8 | 9,9 ms |
| 100% | 8 | 10 | 166,5 | 10 ms | 123,7 | 9 ms |

Chrome headless WebGL via ANGLE D3D11, NVIDIA GeForce RTX 4060, 1184 × 665. Foram medidos 120 quadros após 12 de aquecimento com leitura de pixel. O P95 indica o tempo abaixo do qual ficaram 95% dos quadros. Uma rodada por combinação com variação de carga da máquina não permite concluir que aumentar o trânsito melhore o desempenho.

Para repetir na raiz do projeto de desenvolvimento, execute no PowerShell

~~~powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\TripWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\OesteWeb.ps1
~~~

O ZIP para jogadores inclui apenas os arquivos necessários para jogar, o guia e os créditos. A entrega dá 450 créditos após a última parada. O saldo fica no armazenamento local da mesma origem e perfil.
