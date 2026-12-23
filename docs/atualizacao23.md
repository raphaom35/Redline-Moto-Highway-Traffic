# Redline 23 • Cidade Jardim e Pinheiros

23 de dezembro de 2026 · [Abrir a volta](../index.html#volta-pinheiros) · [Guia de reprodução](../COMO_TESTAR.md) · [Decisões sobre as vias](sao-paulo.md#versão-23--verificação-de-23122026)

## Resultado por etapa do roteiro

| Etapa | Estado | Evidência e escopo |
|---|---|---|
| 1. Base | Implementada e testada | Base 80015e0 da revisão 22 com registro dos picos, perfil isolado, capturas e comparação abaixo. |
| 2. Desempenho | Parcial | Menor P95 nas duas condições, mas persistem quadros isolados acima de 100 ms. |
| 3. Limites | Implementada e testada nos pontos amostrados | Mais 17 fechamentos em Aurora e no entorno do parque. A busca de uma vaga para reaparecer considera quatro entradas distantes e ocupação. Se o jogador ficar olhando para o terminal ainda pode haver fila. |
| 4. Trânsito | Implementada e testada | Seis controles locais, dois fluxos na Brasil desde a largada a 30%, passagem protegida, retenção e reavaliação de ocupação. Testes de bloqueio e cruzamento abaixo. |
| 5. Mapa | Parcial | Dois pares de vistas do entorno, ciclovia, placas e táxi. Escala compacta mantida. Não houve reconstrução topográfica nem validação de todas as conversões. |
| 6. Voltas | Implementada e testada | Seis pontos na volta nova, quatro na anterior. Ordem, cancelamento, GPS manual, entrega e conclusão no seco e na chuva. |
| 7. Veículos e cidade | Parcial | Cinco motos, Brisa GT, detalhes da frota e personagens. As motos secundárias ainda compartilham o piloto simplificado. |
| 8. Pilotagem e acesso | Parcial | Testes simulados de comandos, pausa, toque remapeado, HUD, queda, grau e RL. Nenhum novo teste físico. Áudio preservado sem comparação auditiva. |
| 9. Distribuição | Implementada e testada | ZIP público, guia, notas, créditos e capturas. |

## Como funciona

- Em **Início em São Paulo**, selecione **Volta de Pinheiros • 1,4 km**. A primeira curva na Cidade Jardim é à direita. Atravesse a ponte, siga pela marginal, volte pela Eusébio Matoso e retorne à Faria Lima pela Rebouças. Abra o mapa para ver a numeração. A contagem inclui o tempo nos semáforos. O modo continua livre ao terminar. Cancelar descarta o tempo e os pontos. Selecione a volta outra vez no menu para reiniciar.
- O caminho da Brasil já fazia parte da malha. Novos pontos de partida de carros usam os circuitos físicos existentes, conservando a densidade e as rotas alternativas. Cada encontro da Brasil, Cidade Jardim e JK com Faria Lima ou Santo Amaro tem relógio, intertravamento e pedestres próprios. Uma retenção local impede a abertura de nova fase conflitante até liberar a área. O painel lê o sinal desse encontro. O jogador continua responsável por parar no vermelho.
- O GPS continua por ruas. As distâncias são estimativas de eixo. Os números no mapa mostram os pontos restantes e a linha destaca só o próximo destino. Abrir e fechar mantém o percurso. Limpar, escolher outra rota ou iniciar entrega encerra a volta. As entregas mantêm os três destinos e os 450 créditos. Não houve mudança no formato do salvamento.
- Ações de toque agora usam o índice da ação mesmo se a tecla original foi remapeada. Os botões têm nomes acessíveis. A calibração do analógico, as rotinas de DualSense, a física e os mapas PBR permanecem em uso.

## Capturas públicas

| Cena | Base 22 | Revisão 23 |
|---|---|---|
| Raio 600 | [Antes](graf-depois-raio.png) | [Depois](v23-depois-raio.png) |
| Serra 900 | [Antes](v23-antes-serra.png) | [Depois](v23-depois-serra.png) |
| Brisa GT | [Antes](graf-depois-brisa.png) | [Depois](v23-depois-brisa.png) |
| Faria Lima | [Antes](graf-depois-rua.png) | [Depois](v23-depois-rua.png) |
| Aproximação da JK | [Antes](v23-antes-jk.png) | [Depois](v23-depois-jk.png) |
| Aproximação da Brasil | [Antes](v23-antes-brasil.png) | [Depois](v23-depois-brasil.png) |
| Noite com chuva | [Antes](graf-depois-chuva.png) | [Depois](v23-depois-chuva.png) |
| Em movimento | [Antes](v23-antes-pista.png) | [Depois](v23-depois-pista.png) |
| Guia | [Antes](graf-depois-guia.png) | [Depois](v23-depois-guia.png) |
| Final da Alameda Santos | [Antes](graf-depois-borda.png) | [Depois](v23-depois-borda.png) |

[Mapa numerado](v23-depois-mapa.png) · [Vela](v23-depois-vela.png) · [Fera](v23-depois-fera.png) · [Brasa](v23-depois-brasa.png)

Chrome sem interface, janela de 1200 × 760, Alto, 60% de trânsito, Sol alto salvo a imagem noturna. JK, borda e guia a 0%. Comparações com as mesmas poses e sem Elva. Para Raio, Brisa, Faria Lima, chuva, guia e borda foram reaproveitados os quadros finais da [revisão 22](graficos22.md). JK em (1224,25 m, 433 m) para a frente, Brasil em (1215 m, 180 m) no sentido contrário. Moto em movimento após 228 passos de 1/120 s acelerando.

As quatro motos secundárias usam superfícies próprias para tanque, banco e rabeta, quadro e rodas detalhadas com deslocamento independente de cada eixo. Vela recebeu bagageiro, Fera quadro treliçado, Serra proteções laterais e Brasa plataformas e encosto. A Raio recebeu detalhes de escape e entradas laterais. Brisa com soleiras e aletas, SUV com barras de teto, compacto com aerofólio, ônibus com marcadores e caminhão com fechos. Pedestres usam variações de roupa e proporção. Marcação na ciclovia, vegetação, cobertura de táxi e placa da ponte foram feitas em código.

## Medições

Windows, GeForce RTX 4060, driver 32.0.16.1724, ANGLE D3D11, Chrome 159.0.8154.113 sem interface. Os tempos incluem leitura de pixel para sincronizar a renderização. Não isolam CPU de GPU. P95 é o tempo em que 95% dos quadros terminaram. A carga de outros aplicativos pode variar.

### Faria Lima • VisualWeb.ps1

Brisa público, Alto, 1920 × 1080, 60% de trânsito. Aceleração em linha reta, 48 m no sol e 32 m na chuva. Cada uma das três séries inclui 30 quadros de aquecimento e 180 cronometrados com física e HUD intermitente. Valores em FPS / P95 em ms.

| Ambiente | Três séries da base | Três séries da revisão | Medianas antes → depois |
|---|---|---|---|
| Sol alto | 110 / 8,7 · 136,6 / 8,9 · 139,7 / 8,3 | 142,3 / 6,4 · 184,4 / 6,1 · 184,5 / 6,1 | 136,6 / 8,7 → 184,4 / 6,1 |
| Noite com chuva | 81,6 / 15,5 · 82,7 / 13,4 · 84,7 / 13,4 | 140,5 / 8,7 · 143,8 / 8,2 · 144,3 / 8,2 | 82,7 / 13,4 → 143,8 / 8,2 |

No último quadro do ensaio o Three.js reportou 384 → 280 chamadas de desenho, 573.044 → 451.526 triângulos e 30 → 30 texturas, sem medição em bytes. A revisão intermediária marcava 121,4 / 8,4 no sol e 94 / 13,5 na chuva. A perda diurna de 11,1% motivou uma nova rodada de otimização.

### Volta dos Jardins • VoltaWeb.ps1 -Continuo

Instalação local, Alto, 1184 × 665, trânsito 30%, uma volta completa por condição em cada rodada. Mede renderização e HUD a cada quatro passos de 1/120 s, sem incluir o custo da física. A nova espera de sinais da Brasil elevou o tempo simulado de 181 para 228 segundos. A média inclui mais tempo parado e não deve ser interpretada como ganho idêntico em movimento.

| Condição | Metros | Quadros antes → depois | FPS antes → depois | P95 ms antes → depois | Maior quadro ms antes → depois |
|---|---:|---:|---:|---:|---:|
| Sol alto | 1531 | 5423 → 6837 | 101,6 → 151,9 | 13,1 → 8,9 | 180,6 → 156,2 perto da JK |
| Noite com chuva | 1528 | 5444 → 6846 | 81,2 → 131,3 | 15,5 → 9,9 | 266,9 → 249,2 antes da Cidade Jardim |

Os quadros que atualizaram o reflexo da pintura custaram em média 17,6 → 9,7 ms no seco e 21,4 → 12,3 ms na chuva. Os máximos ocorreram sem atualizar esse reflexo, em (1214, 507) e (1224, 251). Falta isolar o custo da primeira aparição de materiais e veículos. As medições com Raio antecedem os últimos fechamentos fora do trecho medido e a troca de peças nas outras quatro motos.

As câmeras passam a compartilhar a atualização das matrizes da cena. Os detalhes pequenos ficam fora das câmeras secundárias. Lotes totalmente encobertos pela neblina deixam de ser enviados, com margem de distância. No Médio e Alto o reflexo molhado pode ser reutilizado por um único quadro, até 49 ms e 62 cm de deslocamento, com controle de ângulo e mudança de câmera. Ultra mantém atualização contínua e Baixo continua sem reflexo planar. Mantidos resolução principal, chuva, sombras e níveis de detalhe dos veículos.

## Testes e distribuição

No PowerShell, use `powershell -NoProfile -ExecutionPolicy RemoteSigned -File Unreal/Tests/PacoteWeb.ps1`. Para testes individuais, troque PacoteWeb pelo nome desejado. A volta antiga aceita `VoltaWeb.ps1 -Continuo`, a nova aceita `VoltaWeb.ps1 -Pinheiros` ou os dois parâmetros juntos. Os relatórios da volta incluem tempo máximo, posição, atualização de reflexo e resolução.

**PACOTE OK** nas 13 verificações executadas a partir do ZIP extraído. O index.html extraído abriu diretamente por arquivo local com o Chrome configurado para não resolver hosts externos. Conferi a tela de seleção de Pinheiros. O pacote tem 10.916.097 bytes, sem GLB. O script elva-local.js contém apenas o marcador nulo. SHA-256 `54E1AF01C9F350A576BB539D015BB4F3DE5C1232C31048294F06C822C0891FE2`. O repositório remoto já continha a malha e o GLB no histórico anterior. Para distribuição use o ZIP.

- **Bordas, Faixa, JK, Rede e Jardins** passaram. 88 contatos, 12 aproximações, seis interseções e desvio ao encontrar a moto parada. A Rede verificou um bloqueio por 105 segundos com cinco outros ciclos funcionando e posterior recuperação. Em 135 segundos por cenário, nas densidades 0, 30, 60 e 100%, seco e molhado, não detectou sobreposição nas amostras dos carros dos Jardins. Três rodadas de estúdio no pacote terminaram cada uma com 127 geometrias e 29 texturas reportadas. O teste também cobriu rotação independente das rodas, comando de toque simulado e controle padrão simulado.
- **Volta, Pinheiros, Courier e Entrada** passaram. A nova volta percorreu 1386 m no seco e 1383 m na chuva em 129 s simulados, com 30% de trânsito. O ensaio inicial caiu na última curva molhada. Mudaram a velocidade e o alvo do piloto de teste ao retornar à Faria Lima. Nenhum reposicionamento ou escrita na velocidade durante a volta. Os controles são relatórios simulados. A entrega concedeu 450 créditos por itinerário e Entrada verificou 24 conversões.
- **Atelier, Bike, Traffic e Light** passaram com Brisa, mudanças de nível de detalhe, freio, grau, RL, iluminação, trânsito e materiais. Os testes funcionais do pacote podem coincidir com outras execuções e não são a fonte do comparativo de desempenho.
- **Ensaios locais adicionais** passaram em Paulista, Impacto, Explore, Handling, Movimento e Garagem. A garagem usou um perfil temporário com dados pré-carregados, cinco motos em movimento, tecla de aceleração personalizada, espelhos e retorno do mapa e do mirante. O progresso real do jogador não foi usado.

**Arquivos principais**. src/jk.js e jardins.js controlam a circulação. src/paulista.js compartilha bordas, sinalização e HUD. src/atlas.js, dispatch.js, game.js e index.html integram voltas, comandos e mapa. src/route.js e game.js coordenam as passagens de renderização. src/world.js, raio.js, avenida.js e walk.js contêm modelos e detalhes. Os ensaios ficam em Unreal/Tests e executam o jogo WebGL. Não houve compilação da Unreal nem teste no Edge ou Android.

[Próxima etapa proposta](../PROXIMO_PEDIDO.md) para investigar picos isolados, retornos por faixa e filas próximas ao jogador.
