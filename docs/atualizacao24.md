# Redline 24 • Retorno por faixa, GPS e filas

[Guia de reprodução](../COMO_TESTAR.md) · [Próximo pedido](../PROXIMO_PEDIDO.md)

Ambiente de desenvolvimento desta revisão: Linux, sem GPU, sem PowerShell e sem DualSense. Os testes `.js` rodaram em Chrome com SwiftShader; os `.ps1` novos foram escritos pelo mesmo padrão dos existentes e **não foram executados**.

| Item | Estado | Evidência |
|---|---|---|
| Picos da primeira passagem (Faria Lima/JK) | Preparado, não medido | `PicosWeb.js` separa programas, texturas e geometrias novos por quadro (materiais, frota, sombras, reflexos), frio/quente e parado/movimento. Em SwiftShader a execução não terminou; os números reais exigem a GPU. |
| Voltas frias/quentes e comparação com VisualWeb | Não feito | `VoltaWeb.ps1 -Continuo` exige Windows/PowerShell. |
| Retorno por faixa na Faria Lima | Implementado e testado | Setas em U pintadas e placa "RETORNO" em cada pista; o GPS diz "Faça o retorno no cruzamento N m". Captura: [v24-retorno.png](v24-retorno.png). Outras vias com canteiro ficam para a próxima revisão. |
| GPS passando direto / pista oposta | Implementado e testado | `GpsWeb.js`: PASS. |
| Fila em terminais | Parcial | `spUnseen` permite reaproveitar carros parados só fora da vista (>460 m, ou >140 m e atrás do jogador). `FilaWeb.js`: PASS. Reaproveitamentos 8 → 33, 0 reaparecimentos visíveis, quadros de carros parados em 460 m −19,5%. Conversões físicas em arco não foram feitas. |
| Bloqueio e travessia nos seis cruzamentos | Implementado e testado | `FilaWeb.js` confere 6 cruzamentos, seco e chuva, sem fase 6 sem `jkClear`. JKWeb, BordasWeb e FaixaWeb: PASS. |
| TrafficWeb | Falha pré-existente | Falha em "density 1" também na base sem as mudanças deste pacote, neste ambiente. |
| Espelhos e gatilhos DualSense | Não feito | Sem dispositivo. |
| Pacote público | Reconstruído | `Redline-Costa-Sul.zip` sem GLB; `elva-local.js` substituído por `window.localElva=null`. `PacoteWeb.ps1` inclui Fila e Gps. |
