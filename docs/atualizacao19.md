# Redline 19 • Jardins e direção urbana

[Como testar](../COMO_TESTAR.md) · [Dia](v19-0.png) · [Chuva à noite](v19-1.png) · [Mapa](v19-2.png)

## O que mudou

- São Paulo é a abertura padrão, com largada na Brigadeiro Faria Lima. O atalho #faria também seleciona esse ponto. A densidade inicial é 60% para um perfil novo. Configurações de trânsito já salvas continuam valendo.
- Faria Lima, Santo Amaro, Brasil, Presidente Juscelino Kubitschek e Cidade Jardim acrescentam cerca de 3 km de eixos. Agora são 46 vias e áreas e 27 destinos. O canteiro cicloviário da Faria Lima só pode ser atravessado nas aberturas.
- Em São Paulo, pequenos movimentos do analógico entram aos poucos. Entre 9 e 23,4 km/h a direção passa gradualmente do ângulo do guidão à curva determinada pela aceleração lateral. A assistência de alinhamento diminui enquanto o piloto esterça e é desligada na simulação. A câmera antecipa a curva. Nos Jardins o contato lento com a guia procura acompanhar a via.
- Até 20 dos 77 veículos usam dois circuitos locais, com retorno alternativo pela JK diante de bloqueio. Quem já passou do desvio pode usar a faixa ao lado de uma moto parada. A lógica de desvio tem rotas predefinidas e não cobre bloqueios em toda a cidade.
- Prédios de vidro com brises, marquises, floreiras, entradas iluminadas, travessias, setas no asfalto e ciclovia central. Gráficos oferece Baixo, Médio, Alto e Ultra. Baixo desliga sombras. O custo da chuva permanece maior.

## Referências

A [Prefeitura de São Paulo](https://prefeitura.sp.gov.br/web/pinheiros/w/noticias/32278) e a [vista da JK com Faria Lima](https://commons.wikimedia.org/wiki/File:JK_-_Faria_Lima.jpg) orientaram os elementos urbanos. Não foi possível abrir o Google Street View nesta sessão. Os cruzamentos e distâncias foram adaptados para o jogo. A cidade é gerada localmente e funciona offline.

## Verificação no Chrome

Os scripts em Unreal/Tests usam Chrome em modo headless. Para repetir, execute por exemplo `powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\JardinsWeb.ps1` a partir do projeto com os testes. O ZIP jogável dispensa esses arquivos.

| Ensaio | Resultado |
|---|---|
| CurvasWeb | Saída da Faria Lima para a direita e a esquerda na JK, no seco e no molhado, sem trânsito. A maior variação do rumo por passo de 1/120 s foi 0,55° no seco e 0,50° na chuva. |
| JardinsWeb | Quatro trajetos amostrados a cada 0,5 m, cinco destinos acessíveis e densidades de 0%, 50% e 100%. Em 240 s simulados com a moto bloqueando uma faixa, 19 desvios, nenhuma sobreposição detectada entre carros locais a 10 Hz e nenhum carro parado por 30 s. |
| CourierWeb | Quatro paradas sem reposicionar a moto ou impor velocidade, trânsito em 0%. No seco, 4.632 m em 407 s. No molhado, 4.624 m em 411 s. Pagamento de 450 créditos em cada corrida. |
| TripWeb | Percurso interbairros com velocidade controlada no seco e no molhado, com 0%, 50% e 100% de trânsito. |

CurvasWeb e CourierWeb geram entradas de analógico, R2 e L2 pelo leitor de relatórios do jogo. A sensação de pilotagem no DualSense físico continua pendente de avaliação na versão 19.

### Desempenho do ZIP extraído

Chrome headless, NVIDIA GeForce RTX 4060 via ANGLE D3D11, área de 1184 × 665, Alto e trânsito a 100%. Moto parada na largada da Faria Lima, trânsito e simulação em andamento. Cada série usa 12 quadros de aquecimento e 120 medidos, com leitura de pixel para aguardar a GPU. P95 é o tempo abaixo do qual ficaram 95% dos quadros.

| Ambiente | FPS nas três séries | Mediana FPS | P95 em ms nas três séries |
|---|---|---|---|
| Sol alto | 173,4 / 162,2 / 153,7 | 162,2 | 6,7 / 7,5 / 7,4 |
| Noite com chuva | 92,6 / 84,6 / 96,7 | 92,6 | 12,9 / 14,9 / 12,1 |

É um ensaio curto de renderização. O desempenho em movimento, em tela cheia ou com outros equipamentos pode variar.
