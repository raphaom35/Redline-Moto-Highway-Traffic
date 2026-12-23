# Redline 29 • Arco também nas vias transversais

[Revisão 28](atualizacao28.md) · [Próximo pedido](../PROXIMO_PEDIDO.md)

Ambiente: Linux, sem GPU, sem PowerShell, sem DualSense (Chrome com SwiftShader).

| Item | Estado | Evidência |
|---|---|---|
| Arco em `straightSP` nas vias transversais | Implementado e testado | A conversão à direita no último cruzamento agora vale para carros nos dois eixos, só com verde, vaga livre na saída e tempo de fase. `FilaWeb.js`: PASS, 5 arcos, 0 reaparecimentos visíveis, quadros parados em 460 m 136488 → 120941 (−11,4%). |
| PicosWeb, VoltaWeb, VisualWeb em GPU real | Não feito | Exigem Windows com GPU. |
| Remasterização (meio-fio, calçadas, fachadas, carros, moto/piloto) | Não feito nesta revisão | Pendente. |
| Canteiro/retorno em Santo Amaro, Cidade Jardim, JK | Não feito | Decisão de design pendente. |
| Capturas | Sem novas | Mudança só de tráfego. |
