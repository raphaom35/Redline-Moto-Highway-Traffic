# Redline 27 • Acabamento de superfícies

[Revisão 26](atualizacao26.md) · [Próximo pedido](../PROXIMO_PEDIDO.md)

Ambiente: Linux, sem GPU, sem PowerShell, sem DualSense (Chrome com SwiftShader).

| Item | Estado | Evidência |
|---|---|---|
| Acabamento mais realista (pedido: visual tipo Forza 6/GTA 6) | Parcial | `src/fotorrealismo.js` aplica, nos níveis Alto e Ultra, micro-relevo e rugosidade irregular a materiais PBR lisos demais e verniz (`clearcoat`) às tintas metálicas já físicas. Os materiais não são trocados. Captura: [v27-acabamento.png](v27-acabamento.png). A diferença é sutil; o visual ainda é estilizado, pois a geometria é procedural e sem texturas fotográficas. Sem GPU para medir custo. |
| PicosWeb, VoltaWeb, VisualWeb em GPU real | Não feito | Exigem Windows com GPU. |
| Canteiro/retorno em Santo Amaro, Cidade Jardim e JK | Não feito | Decisão de design pendente. |
| Arco em vias transversais | Não feito | |

## Vegetação (pedido posterior)

Folhagem com verdes mais saturados e escuros, copas das árvores da margem com 6 grupos de folhas (antes 4) e paleta menos pastel (`cidade.js`, `tiete.js`, `ibirapuera.js`). Captura: [v27-vegetacao.png](v27-vegetacao.png). **Não feito:** prédios mais parecidos com os de São Paulo e carros mais detalhados como nas fotos de referência. Exigem novos modelos/texturas de fachada e carroceria, e continuam procedurais e simples.
