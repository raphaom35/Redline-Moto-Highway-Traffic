# Especificação: Sistema de Controle de Moto — experiência inspirada em RIDE 6

## 1. Objetivo

Implementar no jogo um sistema completo de controle para motos, com suporte a:

- Controle PlayStation 4 (DualShock 4).
- Controle PlayStation 5 (DualSense).
- Outros controles compatíveis, quando possível, sem quebrar os recursos específicos do PlayStation.

**Plataformas oficialmente suportadas:** PC (Windows) e Android, com conexão por **Bluetooth** e por **USB** em ambas. Os consoles PlayStation 4 e 5 continuam cobertos na seção 9, caso o projeto também mire consoles.

Em todas as plataformas e conexões, o jogo deve detectar o controle automaticamente, reconectar sem reiniciar e identificar em tempo de execução quais recursos (vibração, gatilhos adaptáveis, barra de luz) estão realmente disponíveis.

A experiência deve ser inspirada nos recursos de imersão de RIDE 6, mas a implementação deve ser original. Não copiar código, assets ou configurações internas do RIDE 6.

**Prioridade:** no DualSense do PS5, usar os gatilhos adaptáveis (L2/R2), vibração e barra de luz para transmitir informações da pilotagem. No DualShock 4, oferecer a melhor experiência equivalente possível usando vibração convencional e controles analógicos.

## 2. Antes de implementar: identificar a tecnologia do projeto

Primeiro, inspecione o projeto e identifique:

- Engine e versão (Unity, Unreal, Godot ou outra).
- Linguagem e sistema atual de input.
- Plataformas de destino: PC Windows e Android (obrigatórias); PlayStation 4, PlayStation 5 etc., se o projeto também mirar consoles.
- Como a física da moto calcula acelerador, freio, RPM, velocidade, marcha, derrapagem e contato com o solo.
- Se já existe integração com controles ou middleware de input (por exemplo Input System da engine, SDL, Steam Input ou plugin de terceiros) e se ele funciona em Windows e Android.

Não reescreva o sistema de input ou a física sem necessidade. Integre a solução à arquitetura existente e explique qualquer dependência de SDK, plugin ou licença.

## 3. Mapeamento padrão sugerido

Todos os comandos devem ser remapeáveis nas configurações.

| Ação | DualShock 4 / DualSense |
|---|---|
| Acelerar | R2 |
| Frear dianteiro | L2 |
| Direção / inclinação | Analógico esquerdo |
| Olhar para trás | R3 ou botão configurável |
| Subir marcha | X ou botão configurável |
| Reduzir marcha | Quadrado ou botão configurável |
| Freio traseiro | Círculo ou botão configurável |
| Pausar | Options |
| Câmera | Touchpad ou botão configurável |

O mapeamento acima é uma proposta inicial, não uma afirmação de que seja o mapeamento exato do RIDE 6. Permitir alterar cada ação, inverter eixos e ajustar sensibilidade.

No Windows e no Android, os nomes dos botões podem variar conforme a biblioteca de input, o driver e a conexão (por exemplo, Options pode aparecer como Start, e o Touchpad como botão genérico). Mapear por identificadores lógicos de entrada e exibir nas configurações o nome correto do botão para o controle detectado.

## 4. Comportamento geral da pilotagem

### 4.1 Acelerador

- R2 deve ser lido como entrada analógica de 0 a 100%.
- A posição parcial do gatilho deve produzir aceleração proporcional.
- A resposta deve considerar curva de aceleração, marcha, RPM, tração e física da moto.
- Não tratar o acelerador como um botão digital liga/desliga.
- Permitir ajuste de sensibilidade, zona morta e curva de resposta.

### 4.2 Freios

- L2 deve ser uma entrada analógica de 0 a 100% para o freio dianteiro.
- O freio traseiro deve ter comando independente e remapeável.
- A frenagem deve respeitar a física do jogo, transferência de peso, aderência e sistema de assistência escolhido.
- Evitar que a vibração seja confundida com falha do controle ou prejudique a leitura do jogador.

### 4.3 Direção e inclinação

- O analógico esquerdo deve controlar a direção/inclinação da moto de maneira progressiva.
- Implementar zona morta configurável, sensibilidade e curva de resposta.
- Suavizar ruídos pequenos do analógico sem criar atraso perceptível.
- A resposta deve variar conforme velocidade e modelo de pilotagem, se a física do jogo oferecer esses dados.
- Não usar a inclinação do controle como requisito; controles de movimento devem ser opcionais.

### 4.4 Marchas

- Permitir câmbio manual e automático.
- No manual, oferecer comandos independentes para subir e reduzir marcha.
- Sincronizar efeitos de vibração e LED com a troca efetiva de marcha, e não apenas com o pressionamento do botão.
- Opcionalmente, oferecer embreagem manual em botão ou gatilho configurável.

## 5. Recursos específicos do DualSense (PS5)

**Importante:** os efeitos avançados abaixo são exclusivos do DualSense e dependem de integração compatível com a plataforma e do acesso às APIs/SDKs oficiais. No Windows e no Android, a disponibilidade varia conforme a biblioteca de input, o driver, a versão do sistema e o tipo de conexão (USB ou Bluetooth); ver seção 9. Não simular esses recursos no DualShock 4 como se fossem gatilhos adaptáveis.

### 5.1 Gatilho R2 — acelerador com resistência adaptável

Objetivo: transmitir sensação de carga e funcionamento do motor pelo gatilho direito.

Comportamento desejado:

- Em baixa rotação e aceleração leve, oferecer resistência discreta.
- Conforme o acelerador é pressionado e a carga do motor aumenta, modificar progressivamente a resistência.
- Em alta rotação, permitir pulsos ou vibração tátil sincronizados ao motor, sem criar uma vibração contínua desconfortável.
- Em perda de tração ou patinagem, aplicar um efeito curto e distinto, se houver dados confiáveis da física.
- Ao soltar o acelerador, retornar suavemente ao efeito neutro.
- Não usar resistência máxima o tempo todo.
- Limitar intensidade e frequência para preservar conforto e evitar fadiga.

O efeito deve ser calculado com base em variáveis reais do jogo, por exemplo:
- `throttleInput` (0–1)
- `engineRPM`
- `engineLoad` (0–1, se disponível)
- `wheelSlip` (0–1, se disponível)
- `gear`
- `motorcycleSpeed`

Não inventar valores de telemetria: conectar aos dados existentes da física. Se uma variável não existir, usar uma aproximação documentada e isolada.

### 5.2 Gatilho L2 — freio com resistência adaptável

Objetivo: transmitir sensação de frenagem e carga no freio esquerdo.

Comportamento desejado:

- Resistência progressiva conforme a pressão do freio aumenta.
- Pequena mudança tátil ao entrar em frenagem forte.
- Pulsos curtos e controlados quando o ABS estiver atuando, caso a moto tenha ABS simulado.
- Efeito distinto para perda de aderência ou bloqueio da roda, somente quando esses eventos forem detectados pela física.
- Retorno gradual ao estado neutro quando o jogador soltar o freio.
- A resistência não pode impedir o jogador de frear nem tornar o controle desconfortável.

Os efeitos devem refletir a intensidade real da frenagem, e não apenas a velocidade da moto.

### 5.3 Vibração tátil do DualSense

Criar um sistema de efeitos separados e combináveis, com prioridade e limite de intensidade:

| Evento do jogo | Resposta tátil pretendida |
|---|---|
| Motor em marcha lenta | Vibração muito leve e discreta |
| Aumento de RPM | Vibração progressiva associada à rotação |
| RPM muito alto | Pulsos rápidos e controlados, lembrando a vibração do motor |
| Troca de marcha | Pulso curto no instante da troca |
| Frenagem forte | Vibração curta e proporcional |
| ABS atuando | Pulsos rápidos enquanto o ABS estiver ativo |
| Roda traseira patinando | Vibração curta, distinta e proporcional |
| Passagem em zebra/irregularidade | Pulso conforme impacto e intensidade |
| Queda ou colisão | Efeito curto, mais intenso, com limite de conforto |
| Motor desligado | Efeito de motor desligado, sem vibração contínua |

A vibração de aceleração deve dar a sensação de que o motor está trabalhando. A vibração do freio deve comunicar frenagem e, quando aplicável, atuação do ABS. Não manter motores de vibração acionados continuamente sem necessidade.

### 5.4 Barra de luz do DualSense — indicador de RPM

Usar a barra de luz como painel complementar:

| Faixa de RPM | Cor sugerida |
|---|---|
| Baixa rotação | Verde |
| Rotação intermediária | Amarelo |
| Rotação elevada | Laranja |
| Próximo do limite de RPM | Vermelho |
| Momento de troca de marcha | Piscar brevemente em rosa ou outra cor configurável |

Requisitos:

- Normalizar o RPM pela faixa útil do motor da moto atual.
- Cada moto pode ter limite de RPM diferente.
- O LED deve acompanhar o motor selecionado, não um limite fixo global.
- O aviso de troca deve respeitar a configuração de câmbio e o momento correto de troca.
- Restaurar uma cor neutra em menus, pausa ou quando o controle desconectar.
- Permitir desligar ou reduzir o brilho nas configurações.

As cores são uma proposta de design inspirada na descrição pública do comportamento observado no RIDE 6; devem ser configuráveis.

### 5.5 Touchpad e alto-falante

- Não exigir o touchpad para pilotar.
- Se suportado, permitir uso opcional do touchpad para navegação de menus ou alternância de câmera.
- Usar o alto-falante do controle somente para sons curtos e opcionais, se a plataforma permitir.
- Não duplicar sons importantes do jogo sem uma opção de volume independente.

## 6. Suporte ao DualShock 4 (PS4)

O DualShock 4 deve oferecer:

- Leitura analógica de R2 e L2.
- Direção pelo analógico esquerdo.
- Mapeamento configurável dos botões.
- Vibração convencional nos motores do controle.
- Vibração por eventos: motor/RPM, troca de marcha, frenagem, ABS, terreno e colisão.
- Ajuste de intensidade e opção de desligar vibração.

**Limitação importante:** o DualShock 4 não possui os gatilhos adaptáveis do DualSense. Portanto, não implementar resistência física variável em L2/R2 no PS4. Reproduzir a intenção do efeito por vibração convencional, quando possível.

## 7. Arquitetura recomendada

Separar a leitura do controle, a telemetria da moto e a saída de efeitos.

Criar módulos ou serviços equivalentes a:

- `ControllerInputService`: identifica o dispositivo, lê e normaliza entradas.
- `MotorcycleTelemetry`: disponibiliza RPM, marcha, acelerador, freios, velocidade, derrapagem, ABS e impactos.
- `ControllerFeedbackManager`: recebe eventos e decide quais efeitos devem ser enviados.
- `DualSenseFeedbackAdapter`: implementa gatilhos adaptáveis, vibração avançada e barra de luz, quando suportados.
- `DualShock4FeedbackAdapter`: implementa vibração convencional.
- `ControllerSettings`: guarda preferências, remapeamento, sensibilidade e intensidade.
- `ControllerDeviceManager`: trata conexão (USB e Bluetooth), desconexão, troca de controle, troca de transporte (USB para Bluetooth e vice-versa) e reconexão automática.

Usar uma interface comum, por exemplo:

```text
IControllerFeedback
  SetThrottleTriggerEffect(data)
  SetBrakeTriggerEffect(data)
  PlayHapticEffect(data)
  SetControllerLight(data)
  ResetEffects()
```

Quando a engine não oferecer uma camada única para Windows e Android, criar um backend por plataforma (por exemplo `WindowsControllerBackend` e `AndroidControllerBackend`) atrás das mesmas interfaces, de modo que a lógica de pilotagem e de feedback não dependa da plataforma nem do tipo de conexão.

A interface é conceitual. Adapte nomes e tipos à linguagem e à engine do projeto. Não criar métodos que a API da plataforma não ofereça: cada adaptador deve implementar somente os recursos realmente suportados.

### 7.1 Separação entre física e feedback

- A física da moto é a fonte da verdade.
- O sistema de feedback nunca deve alterar a física da moto.
- O feedback apenas lê telemetria e transforma eventos em efeitos no controle.
- Se o controle não suportar um recurso, ignorar esse efeito e manter a pilotagem funcionando.
- Evitar dependência direta entre scripts de física e APIs específicas de controle.

### 7.2 Desempenho

- Atualizar efeitos em frequência apropriada à API e à engine.
- Não alocar memória continuamente no ciclo de atualização.
- Evitar enviar comandos idênticos repetidamente se a API permitir atualização por mudança.
- Misturar efeitos por prioridade e limitar intensidade total.
- Tratar perda de conexão e erros da API sem travar o jogo.
- Garantir que menus, pausa, troca de moto e encerramento limpem os efeitos corretamente.

## 8. Configurações de acessibilidade e personalização

Criar uma seção **Controles > Feedback do controle** com:

- Vibração: ligada/desligada.
- Intensidade geral: 0–100%.
- Vibração do motor: 0–100%.
- Vibração de frenagem: 0–100%.
- Vibração de terreno/impacto: 0–100%.
- Gatilhos adaptáveis (DualSense): ligado/desligado.
- Intensidade do acelerador: 0–100%.
- Intensidade do freio: 0–100%.
- Barra de luz/RPM: ligada/desligada.
- Brilho da barra de luz, se suportado.
- Restaurar configurações padrão.

Também oferecer:
- Remapeamento de botões.
- Sensibilidade e zona morta dos analógicos.
- Câmbio automático/manual.
- Opção de reduzir efeitos para pessoas sensíveis à vibração.
- Perfil por dispositivo, se viável.
- Tela **Controles > Dispositivos**: controle detectado (DualShock 4, DualSense ou genérico), tipo de conexão (USB ou Bluetooth), nível de bateria quando disponível e recursos suportados (vibração, gatilhos adaptáveis, barra de luz).

## 9. Compatibilidade e plataforma

Antes de escolher a implementação, verificar a plataforma:

- **PC:** avaliar o sistema de input já utilizado, Steam Input, SDL ou integração nativa compatível. Não presumir que todos os caminhos expõem os efeitos avançados do DualSense.
- **PlayStation 4:** usar o caminho oficial de suporte ao DualShock 4 e vibração convencional.
- **PlayStation 5:** usar APIs e SDKs oficiais para DualSense, incluindo efeitos de gatilho, háptica e luz quando disponíveis.
- **Unity/Unreal/Godot:** selecionar plugin, pacote ou integração compatível com a versão efetiva do projeto. Não instalar dependências sem verificar compatibilidade e licença.

### 9.1 Plataformas oficiais: PC (Windows) e Android

Matriz-alvo de compatibilidade (o resultado real depende de dispositivo, driver, sistema e API utilizada, por isso o asterisco):

| Recurso | PC Windows | Android |
|---|---|---|
| DualShock 4 por Bluetooth | Sim* | Sim* |
| DualShock 4 por USB | Sim* | Conforme aparelho* |
| DualSense por Bluetooth | Sim* | Sim* |
| DualSense por USB | Sim* | Conforme aparelho* |
| R2 e L2 analógicos | Sim* | Sim* |
| Direção pelo analógico esquerdo | Sim* | Sim* |
| Vibração convencional | Sim* | Conforme suporte* |
| Háptica avançada do DualSense | Integração adicional* | Integração adicional* |
| Gatilhos adaptáveis do DualSense | Integração adicional* | Integração adicional* |
| Barra de luz / LED de RPM | Integração adicional* | Integração adicional* |
| Touchpad e giroscópio (opcionais) | Conforme integração* | Conforme integração* |

\* Dependente de dispositivo, driver, sistema operacional, versão do Android, conexão e API utilizada. Não presumir suporte: detectar em tempo de execução.

### 9.2 PC (Windows)

- Aceitar DualShock 4 e DualSense por USB e por Bluetooth, com detecção automática ao plugar, desplugar ou emparelhar durante o jogo.
- Escolher a camada de input conforme a engine e o que o projeto já usa: Input System da engine, SDL, Steam Input ou integração nativa compatível. Avaliar o que cada caminho realmente expõe (leitura analógica, vibração, barra de luz, gatilhos adaptáveis).
- Evitar exigir ferramentas externas de emulação de controle do jogador. Se alguma for necessária para determinado recurso, documentar como limitação e manter a pilotagem funcionando sem ela.
- Alguns recursos avançados do DualSense podem ser expostos de forma diferente (ou não ser expostos) conforme a conexão ser USB ou Bluetooth. Detectar as capacidades por dispositivo e por tipo de conexão.
- Quando a integração for Steam Input, respeitar a configuração do usuário no cliente Steam e documentar como ela interage com o remapeamento interno do jogo.

### 9.3 Android

- Aceitar DualShock 4 e DualSense por Bluetooth e, quando o aparelho permitir, por USB (cabo OTG ou conexão USB direta). Informar na tela de dispositivos quando a conexão USB não for suportada pelo aparelho.
- Versões recentes do Android reconhecem controles PlayStation de forma nativa; definir e documentar a versão mínima de Android exigida pelo projeto e tratar o comportamento em versões anteriores.
- Ler as entradas pelo sistema de input do Android ou pela camada da engine, mapeando por identificadores lógicos, pois eixos e botões podem variar entre aparelhos.
- Vibração, barra de luz e demais saídas dependem de a API do sistema e do aparelho as expor para o controle conectado. Gatilhos adaptáveis e háptica avançada do DualSense exigem integração adicional e podem não estar disponíveis; nesse caso, usar vibração convencional como fallback.
- O controle é opcional em dispositivos móveis: manter ou oferecer controles por toque quando o jogo já os tiver, sem que a presença do controle os quebre.
- Considerar consumo de bateria do aparelho e do controle ao definir a frequência de envio de efeitos.

### 9.4 Conexão por USB e Bluetooth

- Detectar o controle e o tipo de conexão ao iniciar o jogo e a qualquer momento durante a sessão.
- Reconectar automaticamente após queda de Bluetooth, controle em suspensão ou troca de cabo, sem exigir reiniciar o jogo.
- Ao trocar de USB para Bluetooth (ou o contrário), tratar como novo dispositivo: reavaliar capacidades, reaplicar perfil e configurações do jogador e limpar efeitos pendentes.
- Se houver mais de um controle conectado, permitir escolher qual controla a moto e lembrar a escolha.
- Exibir aviso discreto de desconexão, pausar o jogo quando a configuração do jogador pedir e retomar com segurança na reconexão.
- Exibir nível de bateria e aviso de bateria baixa quando a plataforma informar esse dado.
- Tratar atraso (latência) variável do Bluetooth sem alterar a física: leituras de entrada continuam sendo a fonte, e os efeitos são apenas saída.

### 9.5 Regras gerais de compatibilidade

A disponibilidade de recursos varia conforme plataforma, conexão USB/Bluetooth, sistema operacional, driver, engine e API. Detectar capacidades em tempo de execução em vez de presumir que o dispositivo identificado oferece todos os efeitos.

## 10. Estados e regras de segurança do feedback

- Ao pausar, abrir menus ou perder foco, reduzir ou limpar efeitos.
- Ao desconectar o controle, parar todos os efeitos imediatamente.
- Ao reconectar, detectar novamente as capacidades do dispositivo.
- Ao trocar de USB para Bluetooth (ou o contrário), reavaliar capacidades e limpar efeitos pendentes antes de reaplicar as configurações.
- Quando o aplicativo for para segundo plano (principalmente no Android) ou perder foco no Windows, limpar os efeitos e restaurar a luz neutra do controle.
- Não deixar gatilhos presos em um efeito após troca de cena, queda ou encerramento.
- Respeitar configurações do jogador e limitações de acessibilidade.
- Manter a pilotagem integralmente funcional com vibração e gatilhos adaptáveis desligados.

## 11. Plano de implementação

Executar em etapas pequenas e verificáveis:

1. **Auditoria:** identificar engine, versão, sistema de input, física e plataformas.
2. **Input básico:** implementar detecção de DualShock 4/DualSense em Windows e Android, por USB e Bluetooth, com reconexão automática, e leitura analógica.
3. **Mapeamento:** implementar comandos remapeáveis e configurações.
4. **Telemetria:** expor RPM, marcha, aceleração, frenagem, ABS, derrapagem e impactos.
5. **Vibração comum:** implementar eventos básicos e validar no DualShock 4.
6. **DualSense:** implementar efeitos hápticos e gatilhos adaptáveis pelos meios oficiais disponíveis.
7. **LED:** sincronizar cor da barra de luz com RPM e troca de marcha.
8. **Configurações:** adicionar controles de intensidade, acessibilidade e desligamento.
9. **Testes:** validar dispositivos, plataformas (Windows e Android), tipos de conexão, estados, motos e condições de pilotagem.
10. **Documentação:** registrar dependências, limitações por plataforma e por tipo de conexão, versão mínima de Android e como testar.

Não tentar implementar tudo em um único script. Fazer commits ou entregas pequenas, mantendo o jogo executável em cada etapa.

## 12. Critérios de aceitação

A implementação só estará concluída quando:

- [ ] No Windows, DualShock 4 e DualSense funcionarem por USB e por Bluetooth.
- [ ] No Android, DualShock 4 e DualSense funcionarem por Bluetooth e, quando o aparelho permitir, por USB.
- [ ] O controle ser detectado automaticamente ao conectar, sem reiniciar o jogo.
- [ ] Haver reconexão automática após queda de Bluetooth, suspensão do controle ou troca entre USB e Bluetooth.
- [ ] Capacidades (vibração, gatilhos adaptáveis, barra de luz) serem detectadas em tempo de execução por plataforma e por tipo de conexão.
- [ ] DualShock 4 for reconhecido e permitir pilotagem completa.
- [ ] DualSense for reconhecido e permitir pilotagem completa.
- [ ] R2 e L2 forem lidos de forma analógica.
- [ ] Direção e inclinação forem suaves e configuráveis.
- [ ] Botões puderem ser remapeados.
- [ ] DualShock 4 apresentar vibração convencional por eventos.
- [ ] DualSense apresentar efeitos de gatilho adaptável quando a plataforma permitir.
- [ ] R2 transmitir sensação variável relacionada à aceleração/RPM.
- [ ] L2 transmitir sensação variável relacionada à frenagem e ABS, quando simulado.
- [ ] Vibrações de motor, marcha, terreno e eventos forem distintas e configuráveis.
- [ ] LED do DualSense acompanhar a faixa de RPM da moto e sinalizar troca de marcha.
- [ ] Desconexão, pausa e troca de cena limparem os efeitos.
- [ ] O jogo continuar funcionando se o controle não suportar recursos avançados.
- [ ] O jogador puder desligar ou reduzir todos os efeitos.
- [ ] Não houver queda relevante de desempenho nem comandos de feedback presos.
- [ ] As limitações por plataforma e por tipo de conexão estiverem documentadas.

## 13. Cenários de teste

Testar no mínimo:

1. Aceleração gradual, aceleração total e soltura do acelerador.
2. Motor em baixa, média e alta rotação.
3. Troca de marcha em diferentes rotações.
4. Frenagem leve, média e forte.
5. Atuação do ABS, se existir no jogo.
6. Derrapagem/perda de tração, se existir na física.
7. Passagem por diferentes superfícies e irregularidades.
8. Queda/colisão e retorno à pilotagem.
9. Pausa, menus, troca de moto e troca de pista.
10. Desconectar e reconectar cada controle durante a sessão.
11. Jogar com vibração e gatilhos adaptáveis desligados.
12. Jogar com um controle genérico sem recursos avançados.
13. Windows: DualShock 4 e DualSense por USB e por Bluetooth, incluindo plugar, desplugar e emparelhar durante o jogo.
14. Android: DualShock 4 e DualSense por Bluetooth e, em aparelho compatível, por USB, em mais de um aparelho e versão do Android.
15. Trocar de USB para Bluetooth (e o contrário) durante a sessão, e testar bateria baixa e controle em suspensão.
16. Levar o jogo para segundo plano e voltar, verificando que não restam efeitos presos nem luz do controle em cor errada.

## 14. Instrução final para a IA de desenvolvimento

Analise o projeto existente antes de alterar arquivos. Apresente primeiro um resumo da arquitetura encontrada e um plano de integração específico para a engine e plataforma do jogo. Em seguida, implemente por etapas, reaproveitando a física e o sistema de input existentes.

Não invente suporte de hardware ou APIs. Se algum recurso não estiver disponível na plataforma atual, explique a limitação e implemente o melhor fallback possível. Ao concluir cada etapa, informe:

- Arquivos criados ou alterados.
- Dependências adicionadas e motivo.
- Como testar.
- Resultado dos testes.
- Limitações conhecidas e próxima etapa.

**Resultado esperado:** uma experiência de controle de moto imersiva, com suporte consistente ao DualShock 4 e ao DualSense em PC (Windows) e Android, por USB e Bluetooth, e com os recursos avançados do DualSense aproveitados sempre que a plataforma permitir.
