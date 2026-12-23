# Revisão gráfica de 23/12/2026

Base bfae0e8. Implementação parcial do [plano](GRAFICOS_REALISTAS.md) no index.html offline. A regulagem do DualSense, os arquivos privados e o ZIP não foram alterados. Todos os novos elementos são procedurais.

## Como conferir

1. Selecione Raio 600 e abra o estúdio. Compare Polar, Fogo e cor da garagem. Observe a tampa do tanque, a lateral dos pneus, a pinça e o eixo dianteiro. A malha em raio.js agora duplica o vértice do fechamento UV e compartilha a direção da normal, evitando interpolar a faixa inteira na última face. As quatro motos de world.js receberam correção dos aros, discos, espelhos e garfos e pequenas diferenças de motor, tanque, para-lama e escape. Continuam com base simplificada.
2. Para ver o Brisa GT, use uma cópia de teste sem o recurso privado, conforme o staging de PacoteWeb.ps1. O estúdio local ainda pode exibir o Elva. Em avenida.js, compare o para-brisa curvo, os faróis, as soleiras, o volante e os aros. O modelo próximo tem 23.016 triângulos por contagem de instâncias e o distante 13.096. A versão distante omite o console detalhado e simplifica rodas e acabamentos.
3. Em São Paulo, escolha Faria Lima, 60% de trânsito, Alto. Acelere com W e inspecione trilhos de roda, juntas, sarjetas, marquises e jardineiras até a JK em sol e à noite com chuva. As alterações de jardins.js e route.js usam lotes existentes e a máscara de desgaste local. Para conferir as extremidades, siga pela Alameda Santos até a Av. Brig. Luís Antônio. Veja [vias, fontes e contenção](sao-paulo.md#revisão-de-circulação-e-acabamento-de-23122026). A sinalização de paulista.js e atlas.js não modifica o grafo do GPS.
4. Teste os quatro níveis sem apagar o progresso. Todos incluem a revisão de materiais e fachadas. Em Baixo, Médio, Alto e Ultra, o Brisa passa à versão distante aos 22, 34, 48 e 60 m respectivamente e retorna à próxima 9 m antes. Nos demais veículos os raios aparecem a 18, 26, 38 e 48 m e desaparecem 4 m além. Mantidos os ajustes existentes de sombras e resolução.

## Medição

Chrome 159.0.8154.113 headless, ANGLE D3D11, RTX 4060, driver 32.0.16.1724, 1920 × 1080, Alto, tráfego em 60%, Brisa público. Três largadas por condição com W, 30 quadros de aquecimento e 180 amostras por largada. Quatro passos de física a 120 Hz por quadro. Tempo de HUD, renderização e leitura sincronizada de pixel, fora a simulação. Medianas dos FPS médios e dos P95 de cada série. Sem controle de outras cargas do computador.

| Ambiente | FPS antes | FPS depois | P95 antes | P95 depois |
|---|---:|---:|---:|---:|
| Sol alto | 112,8 | 106,7 | 18,2 ms | 18,9 ms |
| Noite com chuva | 76,2 | 74,9 | 21,4 ms | 23,0 ms |

As medianas ficaram dentro dos limites do guia, com perda de desempenho em ambos os ambientes. No quadro final da terceira série, 307 chamadas e 566.172 triângulos no sol, 310 e 544.134 na chuva. 49 texturas contabilizadas pelo renderer, sem medição de bytes da GPU. A volta contínua local em etapa intermediária, com 30% de trânsito e janela solicitada de 1200 × 760, completou as duas condições com 113,5 FPS e P95 14,6 ms no sol e 70,6 FPS e P95 19,6 ms à noite com chuva.

Passaram durante a revisão AtelierWeb local e em cópia pública, BikeWeb, PaulistaWeb, JardinsWeb, LightWeb, TrafficWeb, ExploreWeb e VoltaWeb -Continuo. O teste público adicional abriu as cinco motos, três acabamentos da Raio, carro, quatro presets, seis ambientes e quatro áreas costeiras. Não registrou erro WebGL nem requisição HTTP. A validação da volta antecedeu o último ajuste de tráfego da Paulista. PaulistaWeb foi repetido após o ajuste.

## Pendências

Rever filas geradas em extremos sem saída, conferir a pé as rampas e verificar outras bordas além da malha da Paulista. Validar traçado, mão de direção e cruzamentos com referências de rua antes de alterar a navegação. Aprofundar o acabamento da frota, vegetação e iluminação. Conferir manualmente espelhos, controles USB e Bluetooth e estabilidade em partidas longas. Não foi feito teste de ZIP extraído nesta etapa.
