# Redline 25 • Conversões em arco nos terminais

[Guia de reprodução](../COMO_TESTAR.md) · [Revisão 24](atualizacao24.md) · [Próximo pedido](../PROXIMO_PEDIDO.md)

Ambiente: Linux, sem GPU, sem PowerShell, sem DualSense. Os testes `.js` rodaram em Chrome com SwiftShader.

| Item | Estado | Evidência |
|---|---|---|
| PicosWeb, VoltaWeb -Continuo, VisualWeb em GPU real | Não feito | Exigem Windows com GPU. Nenhum número novo; nenhum pré-aquecimento foi acrescentado sem medição. |
| Retorno por faixa em Santo Amaro, Cidade Jardim e JK | Não feito | Na malha atual só a Faria Lima tem canteiro (`jardimMedian`). As outras vias não têm canteiro, então placa e seta de retorno não se aplicam sem criar geometria e colisão novas. |
| Conversão física em arco nos terminais | Parcial | Em `straightSP`, carros da faixa 2 no último cruzamento viram à direita num arco de 7 m, só com verde nos primeiros 5 s da fase, vaga livre na via de destino e sem pedestres em fase conflitante. Viram carros transversais sem reaparecer. `FilaWeb.js`: PASS, 2 arcos, 0 reaparecimentos visíveis. Quadros parados em 460 m: 140292, igual à v24 (a queda não foi alcançada). As faixas 0, 1 e 3 continuam só com reaproveitamento fora de vista (`spUnseen`). |
| Pacote público | Reconstruído | Sem GLB; `elva-local.js` vazio. |
