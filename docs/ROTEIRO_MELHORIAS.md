# Redline: roteiro de próximos passos para a IA implementar

## 1. Pedido pronto para copiar

> Trabalhe em `D:\Games\Redline-Moto-Highway-Traffic`. Leia este roteiro, [o pedido visual](GRAFICOS_REALISTAS.md), [o README](../README.md), [o guia de testes](../COMO_TESTAR.md), [o próximo pedido registrado](../PROXIMO_PEDIDO.md) e [a revisão gráfica de 23/12/2026](revisao-grafica-2026-12-23.md). Implemente os próximos passos em ordem, com pequenas entregas verificáveis. Não reinicie do zero, não migre silenciosamente para Unreal, não quebre o jogo offline e não reimplemente o que já existe. Primeiro valide o estado atual; depois corrija desempenho e tráfego, conclua os extremos e as calçadas, melhore o mapa e as ruas usando referências reais, e só então amplie missões e conteúdo. Preserve os controles, a física, os dados do jogador, o estúdio, os materiais PBR e a calibração do analógico/DualSense. Não use o Elva privado como requisito público. Não declare nada concluído sem testes e sem informar pendências. Trabalhe em português e entregue mudanças reais, não apenas sugestões.

O objetivo é melhorar o **jogo inteiro**: estabilidade, circulação urbana, mapa, navegação, veículos, ambiente e progressão. Este arquivo não substitui o [pedido visual detalhado](GRAFICOS_REALISTAS.md); ele define a ordem geral e complementa o que fazer depois. A IA deve implementar, não apenas responder que conhece o plano. Se só puder fazer uma parte, entregar a próxima etapa inteira, informar onde parou e deixar a seguinte pronta para continuar.

## 2. Estado da árvore e regras de trabalho

| Ponto | Estado observado e consequência |
| --- | --- |
| Base pública | [index.html](../index.html) é uma página offline com scripts clássicos e Three.js r160 em `vendor`; manter essa estrutura e a ordem dos scripts. |
| Versão e roteiro | [README](../README.md) e [PROXIMO_PEDIDO](../PROXIMO_PEDIDO.md) descrevem a versão 22 e os objetivos da 23. O pedido anterior cita `docs/atualizacao22.md`, mas esse arquivo não estava na árvore consultada; não inventar seu conteúdo. |
| Revisão gráfica disponível | [revisao-grafica-2026-12-23.md](revisao-grafica-2026-12-23.md) registra implementação parcial e testes da árvore atual. Ela diz que a calçada já recebeu tratamento em parte, que as demais motos continuam simplificadas e que frota/vegetação/iluminação ainda precisam de aprofundamento. Não recomeçar essas áreas cegamente. |
| Calçadas e extremos | O código atual de [paulista.js](../src/paulista.js) contém `slideDistrictEdge()` e separa barreiras reais de guia comum; [sao-paulo.md](sao-paulo.md) descreve essa mudança. Ainda faltam verificação de outras bordas, rampas a pé e filas nos extremos sem saída. Não tratar o comportamento antigo como se ainda estivesse intacto. |
| Tráfego e semáforos | [jk.js](../src/jk.js) diz que quatro cruzamentos compartilham um relógio e usa o estado de `q.jk`. [jardins.js](../src/jardins.js) ainda tem caminhos base/alternativo e veículos gerados por grupos. A independência de ciclos e o trânsito transversal da Brasil são objetivos da 23, não conquistas a presumir. |
| Volta e entregas | [dispatch.js](../src/dispatch.js) contém uma volta guiada de quatro pontos dos Jardins e um itinerário de coleta/entregas. [jardins.js](../src/jardins.js) tem as vias da área. A segunda volta pela Cidade Jardim e Pinheiros ainda precisa ser implementada e validada. |
| Motos e veículos | [raio.js](../src/raio.js) tem a Raio própria; [world.js](../src/world.js) contém o modelo genérico das outras quatro motos e a frota. [avenida.js](../src/avenida.js) contém o Brisa GT público e o Elva local opcional. [atelier.js](../src/atelier.js) é o estúdio. |
| Mapa | [atlas.js](../src/atlas.js) define nós, arestas, lugares e GPS; [nove.js](../src/nove.js) seleciona camadas e geometria; [paulista.js](../src/paulista.js), [jardins.js](../src/jardins.js), [pinheiros.js](../src/pinheiros.js) e [tiete.js](../src/tiete.js) dividem o mundo. [sao-paulo.md](sao-paulo.md) explica que o mapa é fictício e reduzido. |
| Unreal | [Unreal/README.md](../Unreal/README.md) descreve um protótipo nativo não validado no editor; [Unreal/Tests](../Unreal/Tests) também contém os testes web. Não confundir um teste PowerShell do navegador com validação da Unreal. |
| Assets e distribuição | [CREDITOS](CREDITOS.md) e [PacoteWeb.ps1](../Unreal/Tests/PacoteWeb.ps1) documentam recursos e staging público. O GLB do Elva e sua malha privada não podem entrar no ZIP. A revisão gráfica relata que não testou ZIP extraído naquela etapa. |

**Regras para a IA:**

1. Antes de editar, inspecionar o código atual, `git status --short` e os testes próximos. Não apagar mudanças de outras pessoas nem arquivos privados. Preservar trabalho já feito, inclusive mudanças não rastreadas; se houver conflito real, informar em vez de sobrescrever.
2. Usar o código e a revisão como fontes, não apenas o texto antigo do README. Marcar cada etapa como `não iniciada`, `parcial`, `implementada e testada` ou `bloqueada`, com evidência. Não declarar uma etapa concluída por existir o arquivo ou a função.
3. Não alterar a arquitetura geral, migrar para outro motor, instalar dependências por padrão ou adicionar chamadas de rede ao jogo. Recursos novos devem funcionar offline e ser autorizados para uso/distribuição. Referências de GTA/Assetto Corsa são de qualidade, não permissão para copiar assets.
4. Para um novo script JS, registrar na [index.html](../index.html) em ordem de dependência; preservar o funcionamento por arquivo local no Chrome/Edge. Não criar um sistema paralelo de física, mapa ou eventos se o atual puder ser ampliado.
5. Mudar somente o que a etapa exige. Fazer entregas pequenas e testar antes da seguinte. Se a etapa depender de uma decisão visual ou funcional não resolvida aqui, usar o padrão explicitado abaixo e documentar; não travar a entrega por detalhes menores.
6. Preservar saldo, garagem, upgrades, configurações, calibração, teclas e botões personalizados, DualSense USB/Bluetooth e o menu em português. Se um dado salvo precisar mudar, usar migração compatível e testar com dados antigos; nunca resetar o progresso para corrigir um bug.
7. Não incluir no ZIP modelos privados, arquivos temporários, screenshots privadas ou assets sem licença. Documentar origem/atribuição de todo recurso novo que precise disso.
8. Ao concluir uma etapa, informar o que foi implementado, comandos/testes e saídas, métricas, diferenças e pendências. Se não houver GPU, editor Unreal, controle físico ou referência de rua disponível, declarar exatamente o que não foi possível validar.

## 3. Sequência recomendada

| Ordem | Etapa | Entrega esperada |
| --- | --- | --- |
| 1 | Medir, reproduzir e proteger o estado atual | Linha de base de FPS/P95, capturas de referência e testes de regressão sem alterar ZIP/progresso |
| 2 | Corrigir desempenho e picos de quadro | Melhorias em percurso completo, em especial chuva; reduzir custo sem esconder o problema |
| 3 | Estabilizar bordas, calçadas e obstáculos | Sem queda artificial por guia/calçada, sem parede invisível, com colisões reais preservadas |
| 4 | Tráfego e semáforos independentes | Brasil transversal, ciclos por cruzamento e filas sem bloqueio global |
| 5 | Mapa e ruas mais fiéis | Fontes verificadas, conexões e sentidos coerentes com a realidade e o GPS; compactação documentada |
| 6 | Segunda volta e missões | Volta guiada Cidade Jardim/Pinheiros, entrega e navegação consistentes |
| 7 | Veículos, personagens e cenário | Frota, motos restantes, pedestres, vegetação e iluminação próximos |
| 8 | Pilotagem, áudio e acessibilidade | Refinar somente após validar o comportamento atual; não alterar calibração aprovada |
| 9 | Qualidade, empacotamento e documentação | ZIP público validado, capturas, créditos, guia e próximos passos |
| 10 | Backlog opcional | Somente depois das entregas essenciais; cada item precisa de validação separada |

## 4. Etapas detalhadas

### Etapa 1 — Linha de base e proteção do comportamento atual

**Arquivos:** [game.js](../src/game.js), [world.js](../src/world.js), [VoltaWeb.js](../Unreal/Tests/VoltaWeb.js), [VisualWeb.js](../Unreal/Tests/VisualWeb.js), [revisão gráfica](revisao-grafica-2026-12-23.md).

1. Ler o estado atual e os testes disponíveis. Verificar `git status --short`; se houver trabalho local, não revertê-lo. Abrir [index.html](../index.html) no Chrome/Edge e registrar navegador, GPU, driver, resolução, qualidade e densidade.
2. Reproduzir a Faria Lima no sol e à noite com chuva: 0% para isolar o mundo, 30% para a volta e 60% para comparação visual. Se o objetivo for medir uma regressão, usar o mesmo equipamento, cenário, resolução e densidade em todas as séries.
3. Registrar capturas antes/depois em posições reproduzíveis: estúdio de moto/carro, Faria Lima e JK, uma borda do mapa, uma calçada e uma vista noturna com chuva. Não aprovar uma mudança com base apenas numa imagem do estúdio.
4. Rodar `VoltaWeb.ps1 -Continuo` antes e depois; registrar mediana de FPS e P95 por série, duração e hardware. Para a referência atual da revisão gráfica, usar as medições ali descritas apenas como comparação contextual: equipamento e carga podem variar.
5. Verificar rapidamente menu, garagem, estúdio, partida/pausa, troca de câmera, mapa, entrega e a volta atual. Em cada alteração de física ou colisão, acrescentar teste automatizado e um roteiro manual.

**Critério de conclusão:** existe uma linha de base com comandos, condições e limitações; nenhum progresso salvo é perdido e o comportamento atual é documentado.

### Etapa 2 — Desempenho e picos de quadro

**Arquivos:** [world.js](../src/world.js), [route.js](../src/route.js), [paulista.js](../src/paulista.js), [cidade.js](../src/cidade.js), [jardins.js](../src/jardins.js), [game.js](../src/game.js), [avenida.js](../src/avenida.js), [VoltaWeb.ps1](../Unreal/Tests/VoltaWeb.ps1).

1. Priorizar a volta completa, não só o início ou a moto parada. Medir seco e noite com chuva; registrar picos e a região em que ocorreram, não apenas a média de FPS. O [pedido da versão 23](../PROXIMO_PEDIDO.md) destaca tempos de quadro mais altos no percurso completo, especialmente na chuva.
2. Investigar o custo de renderização, sombras, reflexão planar, captura de reflexos da moto, instâncias de cidade e partículas de chuva. O custo deve ser atribuído a medições; não desligar tudo indiscriminadamente.
3. Manter `LOD` e histerese onde já existem: a revisão gráfica registra Brisa próximo/distante em 22/34/48/60 m e retorno 9 m antes, conforme o preset; os raios de outros veículos aparecem a 18/26/38/48 m e somem 4 m além. Ajustar somente com ganho medido e sem pop-in; não aplicar a política de LOD à geometria articulada de forma incorreta.
4. Verificar contagem de draw calls, triângulos e texturas quando o navegador permitir. Separar medição de GPU, CPU e teste headless; não declarar memória GPU em bytes sem medição real.
5. Evitar criação repetida de geometrias, materiais, texturas e objetos durante o percurso; revisar descarte seguro de recursos próprios e manter compartilhados. Confirmar que a troca de qualidade, garagem e estúdio não acumula recursos ao longo de sessões longas.
6. Não esconder picos com baixa resolução global, remoção de chuva/reflexo ou corte abrupto da distância de visão. Baixo deve ser jogável; Alto deve manter a melhoria visual; Ultra pode acrescentar refinamento. Qualquer degradação por preset deve ser descrita.

**Critério de conclusão:** cenário de chuva e seco medidos em pelo menos três séries equivalentes; metas de referência são 60 FPS e P95 ≤ 33,3 ms em Alta/1080p/60%, quando houver equipamento adequado. Relatar números reais e limites de ambiente. Como regra de regressão, não aceitar queda mediana de FPS acima de 10% ou aumento de P95 acima de 15% sem justificar e corrigir; buscar preservar ou melhorar a base. Esses números são metas, não garantias de hardware.

### Etapa 3 — Extremos do mapa, calçadas e colisões

**Arquivos:** [paulista.js](../src/paulista.js), [nove.js](../src/nove.js), [ibirapuera.js](../src/ibirapuera.js), [pinheiros.js](../src/pinheiros.js), [tiete.js](../src/tiete.js), [aurora.js](../src/aurora.js), [walk.js](../src/walk.js), [fall.js](../src/fall.js), [impact.js](../src/impact.js), [PaulistaWeb.js](../Unreal/Tests/PaulistaWeb.js), [ExploreWeb.js](../Unreal/Tests/ExploreWeb.js).

1. Verificar `slideDistrictEdge()` e o tratamento atual antes de alterar: a calçada comum já deve desacelerar e orientar sem queda; as barreiras reais ainda podem causar impacto. Expandir a verificação a Jardins, Pinheiros, Tietê, 23 de Maio e Vila Aurora, não apenas à Paulista. Corrigir falhas encontradas sem desfazer a implementação atual.
2. Os limites sem saída devem ter fechamento visual natural e orientação de retorno. Evitar chão cortado, prédio flutuando, parede invisível e veículos surgindo em local visível; usar placas/grades/obras plausíveis ou continuação cenográfica quando necessário.
3. Não permitir giro automático de 180°, teleporte ou parada inexplicável em guias comuns. Quando houver uma barreira real, ela deve ser visível e a colisão coerente. Não criar atalho diagonal através de quarteirão ou mudança de nível por tentativa de posição.
4. Calçada baixa não deve causar queda, encerrar a corrida ou travar a câmera. Preservar colisão com veículos, prédios, barreiras de pontes e viadutos; separar física de obstáculos reais de contato com guia. Não desativar todas as colisões para corrigir uma só.
5. Verificar rampas e travessias a pé, em especial o retorno à moto e a praça da Vila Aurora. O piloto a pé não pode atravessar prédio, nem o jogador deve perder acesso a uma calçada/rampa válida.
6. Investigar as filas nos extremos sem saída mencionadas na revisão. Evitar veículos presos em fila, retornando no mesmo lugar ou surgindo na frente da câmera. A regra de reaparecimento deve considerar distância e ocupação da faixa.
7. Acrescentar testes específicos: toque de guia em baixa e alta velocidade, ângulo raso e frontal, borda em chuva, rampa, ponte e barreira real. Validar que somente os impactos reais chegam a `crash()` e que o GPS não sugere uma saída bloqueada.

**Critério de conclusão:** em testes automatizados e manualmente, a calçada não derruba nem encerra a corrida, a câmera permanece controlável e os obstáculos reais continuam colidindo. O jogador entende o limite e os veículos não ficam presos.

### Etapa 4 — Trânsito e semáforos dos Jardins

**Arquivos:** [jk.js](../src/jk.js), [jardins.js](../src/jardins.js), [paulista.js](../src/paulista.js), [central.js](../src/central.js), [dispatch.js](../src/dispatch.js), [JKWeb.js](../Unreal/Tests/JKWeb.js), [FaixaWeb.js](../Unreal/Tests/FaixaWeb.js), [JardinsWeb.js](../Unreal/Tests/JardinsWeb.js).

1. Antes de editar, verificar o estado dos ciclos atuais, que hoje compartilham relógio em `jk.js`. Implementar ciclos independentes por cruzamento ou por grupos explicitamente coordenados, preservando fases de segurança e a travessia protegida. Um carro ou pedestre bloqueando uma faixa não pode interromper todas as travessias.
2. Acrescentar tráfego transversal da **Av. Brasil** de forma compatível com a rede de Jardins, os circuitos e os semáforos. Não adicionar veículo visual sem rota física e sem decisões de parada/desvio.
3. Manter a preferência da faixa de pedestres, as linhas de retenção, a fase de segurança e o tempo de saída dos veículos. Garantir que a liberação não ocorra com carro ainda dentro da área protegida; um bloqueio persistente deve ser tratado por timeout, desvio ou recálculo, não por travamento global.
4. Distinguir a faixa do jogador e a do tráfego. Verificar carros parados, fila, conversão e desvio com a moto atravessando ou parada na faixa. Evitar que carros avancem sobre pedestres ou que filas se formem em cruzamento já ocupado.
5. Preservar e testar as conversões já existentes de JK e os desvios quando o jogador obstrui a via. A assistência de frenagem do jogador não pode substituir o comportamento real dos veículos.
6. Expandir os testes para múltiplos cruzamentos, 0/30/60/100% de trânsito e seco/molhado; simular um cruzamento bloqueado enquanto outro precisa continuar funcionando. Confirmar ausência de sobreposição nas amostras e registrar limites do teste, não ausência universal de colisões.

**Critério de conclusão:** a Brasil tem trânsito transversal; cruzamentos não bloqueados continuam operando; os ciclos exibidos, as paradas e os pedestres concordam. Os testes atuais e os novos passam sem aumentar o custo de CPU de forma descontrolada.

### Etapa 5 — Mapa e ruas mais fiéis à realidade

**Arquivos:** [atlas.js](../src/atlas.js), [nove.js](../src/nove.js), [paulista.js](../src/paulista.js), [jardins.js](../src/jardins.js), [pinheiros.js](../src/pinheiros.js), [tiete.js](../src/tiete.js), [ibirapuera.js](../src/ibirapuera.js), [sao-paulo.md](sao-paulo.md), [pedido visual](GRAFICOS_REALISTAS.md).

1. Priorizar **Faria Lima → JK → Cidade Jardim → Santo Amaro → Brasil** e suas ligações; depois Paulista/Rebouças, Nove de Julho, 23 de Maio, Ibirapuera, Pinheiros e Tietê. O mapa atual é compacto e fictício; não prometer São Paulo inteira nem copiar uma cidade de outro jogo.
2. Consultar [OpenStreetMap](https://www.openstreetmap.org/) e sua [licença/atribuição ODbL](https://www.openstreetmap.org/copyright), além de [Google Maps/Street View](https://www.google.com/maps), [Mapillary](https://www.mapillary.com/) ou outra fonte aberta com termos compatíveis. Verificar ordem das vias, conexões, curvas, canteiros, retornos, sentidos e pontos de referência. Conferir pelo menos dois cruzamentos do grupo prioritário em mais de um ângulo quando disponível.
3. Registrar uma tabela: via/cruzamento, URL ou coordenadas, data da consulta, situação atual, ajuste proposto e o que será compactado. Distinguir dado de mapa, observação visual e inferência; não inventar fonte ou precisão. Se uma fonte não estiver disponível, informar e usar outra.
4. Não baixar ou distribuir panoramas, capturas, texturas ou dados de terceiros sem licença/termos que autorizem esse uso. Imagens disponíveis publicamente não são automaticamente livres para redistribuição; usar Street View apenas como referência quando permitido e reconstruir cenários com geometria/textura própria. Dados OSM devem respeitar atribuição e requisitos da licença conforme o uso.
5. Sincronizar a geometria navegável, `atlas.js`, o minimapa, o mapa completo, o GPS, destinos e pontos de missão. A mudança de rua não pode quebrar acessos de entregas, concessionária, retorno à moto, início da volta ou as ligações entre distritos.
6. Manter desníveis e a separação entre camadas; não ligar a Nove subterrânea à Paulista só porque elas se cruzam no minimapa. Se precisar reduzir distância, documentar a escala e preservar relações de conexão e direção.
7. Melhorar marcos visuais próximos: placas, canteiros, árvores, pontos de táxi, acessos e fachadas reconhecíveis. Usar uma pequena região bem feita antes de espalhar mudanças por toda a cidade. Não copiar fachadas fotografadas nem marcas de terceiros sem autorização.

**Critério de conclusão:** tabela de referências e decisões; mapa e mundo concordam; rotas existentes e a volta guiada continuam funcionando; diferenças intencionais de escala/traçado estão documentadas.

### Etapa 6 — Segunda volta guiada e progressão

**Arquivos:** [dispatch.js](../src/dispatch.js), [atlas.js](../src/atlas.js), [jardins.js](../src/jardins.js), [pinheiros.js](../src/pinheiros.js), [game.js](../src/game.js), [index.html](../index.html), [VoltaWeb.js](../Unreal/Tests/VoltaWeb.js), [CourierWeb.js](../Unreal/Tests/CourierWeb.js).

1. Criar uma segunda volta guiada por **Cidade Jardim e Pinheiros**. Definir percurso fechado e reproduzível, sentido e checkpoints na rede atual; não inventar uma conexão se o mapa não a tiver. Usar nomes claros e indicar o ponto de início no menu ou no mapa.
2. Preservar a Volta dos Jardins atual: Faria Lima → JK → Santo Amaro → Brasil → Faria Lima. Não sobrescrever `lapGates`, `lapTarget()` ou `lapStep()` para a segunda volta; generalizar o sistema sem mudar o comportamento da primeira.
3. Definir cancelamento, fim, cronômetro e retorno ao passeio livre. A segunda volta não deve conflitar com entregas ou GPS manual; definir prioridade explícita e manter a regra atual de que abrir/fechar mapa não cancela a volta.
4. Tornar a interface da volta legível: próximo ponto, progresso e orientação; o jogador deve conseguir corrigir uma curva perdida sem reiniciar. Validar com teclado e controle; não adicionar dependência de clique.
5. Verificar entregas existentes e as regras de parada, cancelamento e crédito. Não adicionar novas missões antes de a volta e o GPS atual estarem estáveis. Se acrescentar novos itinerários, começar com poucos pontos conectados e documentar recompensas sem alterar o esquema salvo sem migração.

**Critério de conclusão:** a volta nova completa sem manipular posição, velocidade ou estado; primeira volta e entregas continuam funcionando. A nova volta pode ser cancelada e retomada conforme a regra definida, sem sobrescrever a missão errada.

### Etapa 7 — Motos, carros, pedestres e cenário

**Arquivos:** [raio.js](../src/raio.js), [world.js](../src/world.js), [avenida.js](../src/avenida.js), [atelier.js](../src/atelier.js), [cidade.js](../src/cidade.js), [quadras.js](../src/quadras.js), [jardins.js](../src/jardins.js), [walk.js](../src/walk.js), [serra.js](../src/serra.js), [route.js](../src/route.js), [mirrors.js](../src/mirrors.js). Consultar também a [fase visual completa](GRAFICOS_REALISTAS.md).

1. Preservar os avanços registrados na revisão gráfica: Raio, Polar/Fogo, pintura, pneus, garfo e Brisa GT; não recomeçar do zero. Melhorar primeiro detalhes próximos que ainda prejudiquem a leitura em movimento, com foco em juntas, pneus, metal, vidro e pilotos.
2. As quatro motos genéricas continuam simplificadas. Diferenciar Vela (urbana), Fera (naked), Serra (trail) e Brasa (custom) por proporção e peças visíveis. Preservar preços, upgrades, IDs, controle e o comportamento de cada uma; não tratar um clone com nova cor como moto distinta.
3. Aprofundar a frota de trânsito: sedã/compacto/SUV/ônibus/caminhão, rodas, vidros, interiores, faróis e lanternas. A carroceria precisa ter silhueta, as rodas não podem atravessar para-lamas e o vidro não pode parecer plástico opaco. Preservar `halfWidth`, comprimento, massa e colisão; detalhes visuais não devem mudar física.
4. Melhorar pedestres e piloto a pé quando próximos, sem reescrever as regras de travessia. Diferenciar roupas, proporções e movimento sem bloquear a passagem nem introduzir colisão fantasma.
5. Continuar fachadas e vegetação próximas; afastar cartões de árvores, repetir menos padrões e manter profundidade de janelas, lojas e marquises. Usar LOD e instanciamento: não criar um conjunto de malhas detalhadas para todos os prédios distantes.
6. Melhorar iluminação e sombras sem exagerar saturação ou bloom. Testar sol alto, fim de tarde, noite e chuva. Preservar a leitura de semáforos e faixas; vidro, metal e borracha devem responder diferentemente à mesma luz.
7. Conferir o estúdio e o mundo em separado; brilho de estúdio não substitui a leitura da rua. O Brisa GT deve funcionar no ZIP público sem Elva; qualquer substituição por distância na instalação privada não pode aparecer como requisito do pacote público.

**Critério de conclusão:** capturas equivalentes antes/depois, em estúdio e em movimento; sem regressão da física ou do desempenho. Informar quais veículos foram realmente aprimorados e quais continuam simplificados.

### Etapa 8 — Pilotagem, controles, áudio e acessibilidade

**Arquivos:** [dynamics.js](../src/dynamics.js), [game.js](../src/game.js), [dualsense.js](../src/dualsense.js), [mirrors.js](../src/mirrors.js), [dispatch.js](../src/dispatch.js), [BikeWeb.js](../Unreal/Tests/BikeWeb.js), [MovimentoWeb.js](../Unreal/Tests/MovimentoWeb.js), [HandlingWeb.js](../Unreal/Tests/HandlingWeb.js).

1. Preservar a calibração já aprovada do analógico: zona morta, sensibilidade, centro e mapeamento. Só ajustar com causa reproduzível e comparação antes/depois; nunca redefinir valores salvos silenciosamente.
2. Verificar grau, RL, suspensão, frenagem, contraesterço e aderência na chuva. Corrigir somente problemas reproduzíveis e manter as diferenças entre Arcade, Simulação leve e Simulação; não substituir a física por um movimento puramente visual.
3. Conferir espelhos, câmeras e retorno da câmera ao sair do estúdio, mapa, mirante, entrega e queda. O HUD deve continuar legível e não se sobrepor aos novos indicadores de rota.
4. Validar teclado, toque, controle padrão e DualSense USB/Bluetooth; registrar o que foi automático e o que foi físico. Em falta de dispositivo físico, informar explicitamente; testes headless com relatório simulado não provam vibração ou resistência real.
5. Melhorar áudio somente se houver ganho audível: motor, escapamento, vento, chuva, semáforos e cidade; manter o som sintetizado offline e a opção de desligar. Se usar recursos externos, verificar a licença comercial e registrar a origem.
6. Melhorar legibilidade e acesso: textos do HUD, mensagens de erro/limite, contraste, ícones de mapa e controles de toque. Nunca depender apenas da cor; preservar rótulos em português e atalhos existentes.

**Critério de conclusão:** comportamento anterior preservado, regressões específicas cobertas e testes físicos identificados como feitos ou pendentes.

### Etapa 9 — Empacotamento, documentação e entrega

**Arquivos:** [PacoteWeb.ps1](../Unreal/Tests/PacoteWeb.ps1), [README.md](../README.md), [COMO_TESTAR.md](../COMO_TESTAR.md), [sao-paulo.md](sao-paulo.md), [CREDITOS.md](CREDITOS.md), [revisão gráfica](revisao-grafica-2026-12-23.md).

1. Atualizar documentação diretamente afetada: atalhos, controles, mapa, diferenças de traçado, limitações e instruções de teste. Se existir `docs/atualizacao22.md` em outra cópia, não presumir que esteja na árvore atual; não criar notas antigas fictícias. Para mudanças novas, usar um arquivo de notas com data/versão correta.
2. Produzir capturas equivalentes, com ambiente, resolução e densidade; incluir ao menos uma de moto, carro, rua/prédio e chuva. Separar capturas públicas de capturas com o Elva privado; não distribuir o GLB nem a malha derivada.
3. O fluxo [PacoteWeb.ps1](../Unreal/Tests/PacoteWeb.ps1) cria staging, valida o ZIP e roda uma lista fixa de suites; se houver testes novos relevantes, executá-los também separadamente e, se fizer sentido, adicioná-los à lista sem retirar os existentes.
4. Extrair o ZIP gerado em outra pasta e abrir [index.html](../index.html) de lá sem rede; verificar scripts, Brisa GT, mapa, volta e ausência de GLB/modelo privado. Não registrar apenas que o script rodou: abrir a cópia extraída e validar o que ela contém.
5. Informar se o ZIP foi atualizado ou não. Não gerar nem substituir o ZIP automaticamente se a tarefa foi apenas documentação; esta etapa deve ser aplicada quando a IA estiver implementando e entregando uma versão jogável.

**Critério de conclusão:** ZIP público validado em pasta separada quando solicitado; guia, créditos e notas atualizados; hardware e pendências relatados sem alegações de equivalência com GTA ou Assetto Corsa.

## 5. Como rodar os testes

Executar na raiz do projeto no PowerShell. Os scripts abaixo são exemplos: escolher os relevantes à etapa e não declarar sucesso sem saída `PASS`/`PACOTE OK` ou equivalente. Não rodar todos por padrão se a etapa for pequena, mas rodar os relacionados e testar manualmente o cenário afetado.

```powershell
git status --short
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\VoltaWeb.ps1 -Continuo
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\VisualWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\AtelierWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\BikeWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\TrafficWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\LightWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\PaulistaWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\JKWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\FaixaWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\JardinsWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\EntradaWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\CourierWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\ExploreWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\NoveWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\ParqueWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\RiverWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\TieteWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\MovimentoWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\HandlingWeb.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Unreal\Tests\PacoteWeb.ps1
```

- Os scripts pressupõem Chrome no caminho padrão de Windows; se o caminho for diferente, documentar a adaptação sem mudar a lógica do jogo. [VoltaWeb.ps1](../Unreal/Tests/VoltaWeb.ps1) aceita `-Continuo`; [CityWeb.ps1](../Unreal/Tests/CityWeb.ps1) e [SerraWeb.ps1](../Unreal/Tests/SerraWeb.ps1) podem ser usados se os setores costeiros mudarem.
- Para regressões de calçada ou bordas, conferir o teste [PaulistaWeb.js](../Unreal/Tests/PaulistaWeb.js) e acrescentar cenários equivalentes nas áreas afetadas. Para uma nova volta, acrescentar teste reproduzível de percurso, ordem dos pontos, conclusão e cancelamento.
- Um teste headless simulado não comprova USB/Bluetooth físico, conforto dos comandos, qualidade visual percebida, ausência universal de colisões nem desempenho em todo hardware. Se a etapa depender disso, informar o que foi validado manualmente e o que continua pendente.

## 6. Backlog depois das prioridades

| Ideia | Escopo e limite |
| --- | --- |
| Expansão por Radial Leste e Avenida do Estado | A documentação aponta essas vias como próximas; validar conectividade e licenças, criar uma região por vez e manter GPS/colisão consistentes. Não abrir o mapa inteiro sem conteúdo. |
| Tráfego mais natural | Melhorar espaçamento, conversões e prioridades locais após ciclos independentes; não implementar IA global de motoristas sem testes de fila e colisão. |
| Mais missões e garagem | Introduzir depois da volta e entregas estáveis; preservar saldo e compras existentes. Novos itens precisam de objetivo, recompensa e teste de persistência. |
| Personalização de motos | Melhorar acabamento e opções existentes antes de criar novas; preservar Polar/Fogo e pintura da garagem. Não exigir modelo privado. |
| Clima e ambiente avançados | Melhorar chuva, poças, vegetação e sombras próximas com orçamento de qualidade; não ativar todos os efeitos em todas as configurações. |
| Unreal nativo | Só em pedido separado ou após validação da base web. Há um [roteiro nativo](../Unreal/README.md) com pendências no editor; não prometer Lumen, Nanite ou paridade sem compilação e teste no motor. |
| Outras plataformas | Android, outros navegadores e outros controles são oportunidades; validar entrada/touch e desempenho reais antes de anunciar suporte. |

## 7. Modelo de entrega da IA

Ao terminar cada etapa, responder em português com:

1. **Etapa e estado:** `implementada e testada`, `parcial` ou `bloqueada`; citar evidência.
2. **Mudanças:** arquivos alterados e o que mudou de fato.
3. **Como testar:** comandos, áreas e sequência manual de reprodução.
4. **Resultados:** testes que passaram/falharam, hardware e condições de medição, FPS/P95 se aplicável.
5. **Visual e mapa:** capturas antes/depois e fontes verificadas quando houver mudança visual ou de via; registrar desvios intencionais de escala.
6. **Limitações e próximo passo:** o que ficou pendente, por quê e qual etapa seguir.

Se houver pouco tempo ou se uma ferramenta estiver ausente, concluir uma etapa pequena e verificável em vez de espalhar mudanças incompletas. Não declarar que o jogo inteiro ficou realista ou equivalente a outro título; informar o que foi realmente melhorado.
