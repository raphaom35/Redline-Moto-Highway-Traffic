# Redline 26 • Arcos nas faixas laterais

[Revisão 25](atualizacao25.md) · [Próximo pedido](../PROXIMO_PEDIDO.md)

Ambiente: Linux, sem GPU, sem PowerShell, sem DualSense (Chrome com SwiftShader).

| Item | Estado | Evidência |
|---|---|---|
| PicosWeb, VoltaWeb -Continuo, VisualWeb em GPU real | Não feito | Exigem Windows com GPU; sem números não há alvo para `renderer.compile`. |
| Canteiro e retorno em Santo Amaro, Cidade Jardim e JK | Não feito | Decisão de design pendente (exige geometria e colisão). Nada foi adicionado. |
| Arco em `straightSP` | Parcial | A condição agora vale para qualquer faixa cujo cruzamento final seja uma rua da grade (`paulista.s`), incluindo as faixas 0 e 3. `FilaWeb.js`: PASS, 3 arcos, 0 reaparecimentos visíveis, quadros parados em 460 m 140292 → 136488 (−2,7%). Vias transversais continuam sem arco. |
| Capturas e pacote | Pacote reconstruído | Capturas não refeitas. |
