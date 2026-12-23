# Próximo pedido • versão 25

Continue o Redline na pasta D:\Games\Redline-Moto-Highway-Traffic. Leia README.md, docs/atualizacao24.md e docs/ROTEIRO_MELHORIAS.md. Preserve o modo offline, os controles e o progresso. Mantenha o Elva privado fora da distribuição.

1. Repita no Windows com GPU real as medições que a versão 24 só pôde preparar: `PicosWeb.ps1`, `VoltaWeb.ps1 -Continuo` e `-Continuo -Pinheiros` (frio e quente, parado e em movimento) e `VisualWeb.ps1`. Use os números para atacar o maior custo de primeira aparição que o `PicosWeb` apontar (programas, texturas, geometrias, sombras, reflexo ou frota). Se um custo vier da compilação de materiais, pré-aqueça com `renderer.compile` durante o loading.
2. Estenda a sinalização de retorno por faixa (placa, seta de retorno e GPS com distância) às outras vias com canteiro: Santo Amaro (x = 850), Cidade Jardim e JK. Confira de perto, em movimento, de noite e na chuva, e teste o GPS para quem passa direto ou chega pela pista oposta nessas vias.
3. Troque a fila nos terminais por conversões físicas em arco, em cruzamento permitido, para os carros de `straightSP()` que hoje só são reaproveitados fora de vista (`spUnseen()`). Meça com `FilaWeb.ps1` a queda de quadros parados dentro de 460 m e mantenha zero reaparecimentos visíveis.
4. Valide espelhos e gatilhos com um DualSense físico (`TesteDualSense.ps1`, `Unreal/Tests/ElvaLocal.ps1` só em instalação local) e registre os picos de X/L2/R2. Investigue por que `TrafficWeb.ps1` falha na verificação `density 1` em Chrome/Linux sem GPU e corrija ou documente a dependência.
5. Atualize capturas, testes e o pacote público com `PacoteWeb.ps1` e crie `PROXIMO_PEDIDO.md` da versão 26.
