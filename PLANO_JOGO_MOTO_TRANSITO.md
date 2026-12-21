# PLANO MESTRE — Jogo de Moto no Trânsito (física estilo TrackDayR + gráficos estilo Ride 6)

> **Para a IA que vai ler isto:** este documento é a especificação completa do projeto. Leia tudo antes de começar.
> Execute **uma fase por vez**, na ordem. Ao terminar cada fase, escreva `docs/fase-N.md` (o que foi feito, o que falta, problemas) e **pare para o humano testar**.
>
> **Para o humano:** cole o "Prompt inicial" (Seção 15) na IA, depois use o "Prompt de fase" a cada etapa. Faça só as tarefas da Seção 4.

---

## 1. Visão do jogo

**Nome provisório:** `RideTraffic` (troque quando quiser).

**Pitch:** simulador de moto com física realista (inclinação, peso, freio dianteiro/traseiro, wheelie) rodando em estradas e cidades cheias de tráfego inteligente. O jogador ultrapassa carros, passa "no corredor" entre as faixas, faz *near miss* (passar raspando) para ganhar pontos e evita bater.

**Referências (só para sentir o jogo, nunca copiar conteúdo):**
- Física e sensação de pilotagem: TrackDayR.
- Visual: Ride 5 / Ride 6 (luz, reflexos, motos detalhadas, pós-processamento).
- Tráfego: jogos de moto com mods de tráfego e jogos tipo "Traffic Rider".

**Pilares (em ordem de prioridade):**
1. **Pilotar é gostoso.** Se a física não for boa, o resto não importa.
2. **Tráfego vivo e justo.** Carros se comportam como motoristas reais, com variação (alguns distraídos, alguns agressivos).
3. **Visual bonito e fluido.** 60 FPS estáveis são mais importantes que gráficos extremos.
4. **Progressão simples.** Ganhar dinheiro, comprar motos, melhorar peças.

**O que NÃO é (por enquanto):** multiplayer, mundo aberto gigante, licenças de marcas reais, VR.

**Plataforma alvo:** PC Windows 10/11, controle (gamepad) e teclado. Depois: Steam.

**Cenário inicial:** rodovia de 2 a 4 faixas por sentido (mais simples para tráfego). Depois: avenidas urbanas com cruzamentos e semáforos.

---

## 2. Decisões técnicas fixas

| Item | Decisão | Motivo |
|---|---|---|
| Engine | **Unity 6 (versão LTS atual)** | C# em texto puro: a IA escreve e revisa código com facilidade |
| Render | **HDRP** (High Definition Render Pipeline) | Reflexos, luz volumétrica e materiais mais próximos do visual de Ride |
| Linguagem | C# | — |
| Input | pacote **Input System** (novo) | Gamepad, teclado e volante |
| Estradas | pacote **Splines** do Unity + gerador próprio | Controle total do traçado e das faixas |
| Áudio | FMOD (opcional) ou áudio nativo do Unity | Som de motor por RPM |
| Versionamento | **Git** (+ Git LFS para modelos e texturas) | Voltar atrás se algo quebrar |
| Metas de desempenho | 60 FPS em 1440p numa placa de vídeo da classe RTX 3060 | Ver Seção 12 |

**Antes de escrever qualquer código:** a IA deve conferir a documentação oficial da versão do Unity instalada e as versões dos pacotes. APIs mudam entre versões. Nunca assumir de memória.

**Alternativas (só se o humano pedir):**
- *Unreal Engine 5:* melhor visual "de fábrica" (Lumen/Nanite), mas é pior para a IA trabalhar (Blueprints são visuais; C++ é mais frágil).
- *Godot 4:* leve e 100% texto, mas gráficos bem abaixo do alvo.

---

## 3. Regras de trabalho para a IA

1. **Uma fase por vez.** Não adiantar fases futuras.
2. **O projeto sempre compila.** Nunca entregar com erros no Console.
3. **Tudo reproduzível por script.** A IA normalmente não clica no Editor. Então: criar cenas, prefabs e materiais por **Editor scripts** (`[MenuItem("Tools/Setup/...")]`), não à mão. Cada cena de teste deve ser gerada por um item de menu.
4. **Sem números mágicos.** Parâmetros de moto, pneu, carro e câmera ficam em **ScriptableObjects** (`BikeConfig`, `TireConfig`, `TrafficVehicleConfig`, `CameraConfig`).
5. **Testes automáticos** para a matemática (Pacejka, IDM, controlador de inclinação) em *EditMode*, e cenas de teste em *PlayMode*.
6. **Commit pequeno e frequente.** Mensagem no formato `fase-N: o que mudou`.
7. **Código organizado:** um *Assembly Definition* por módulo (Seção 5), classes pequenas, nomes em inglês no código e comentários em português.
8. **Desempenho desde o início.** Sem alocação de memória (`new`, LINQ, `string` concatenada) dentro de `Update`/`FixedUpdate`. Usar *object pooling* para carros.
9. **Não apagar nada do usuário.** Não mover nem renomear assets que o humano importou sem avisar.
10. **Se travar:** escrever em `docs/bloqueios.md` o que tentou, o erro exato e o que precisa do humano. Não inventar solução alegando que funcionou.
11. **Sem conteúdo protegido.** Não copiar modelos, sons, logos ou código de outros jogos. Usar marcas fictícias nas motos e carros.
12. **Ao final de cada fase:** rodar os testes, preencher o *checklist de aceite* da fase, escrever `docs/fase-N.md` e parar.

---

## 4. Tarefas que só o humano pode fazer

- [ ] Instalar **Unity Hub** e o **Unity 6 LTS** com os módulos *Windows Build Support*. Criar o projeto com o template **3D (HDRP)**.
- [ ] Instalar **Git**, **Git LFS**, **Blender** e um editor de código (VS Code ou Rider). Criar o repositório (GitHub/GitLab).
- [ ] Dar à IA acesso à pasta do projeto (ou usar uma ferramenta de IA com acesso ao computador).
- [ ] **Baixar e importar assets** (Seção 10) e conferir a licença de cada um.
- [ ] **Jogar e testar** cada fase, com gamepad, e reportar: sensação da moto, bugs, FPS.
- [ ] Aceitar licenças de pacotes e criar contas (Asset Store, Steamworks na fase final).

Dica: o humano não precisa saber programar. Precisa **descrever o que sentiu**, por exemplo: "a moto está leve demais na curva" ou "o carro da frente freou do nada".

---

## 5. Estrutura do repositório e arquitetura

```
RideTraffic/
├─ docs/                    # fase-N.md, decisões, bloqueios
├─ Assets/
│  ├─ _Project/
│  │  ├─ Scripts/
│  │  │  ├─ Core/           # utilidades, eventos, pooling, configs
│  │  │  ├─ Bike/           # física da moto, pneus, motor, câmera da moto
│  │  │  ├─ Rider/          # piloto, IK, animações
│  │  │  ├─ World/          # estradas, splines, faixas, cenário
│  │  │  ├─ Traffic/        # IA de tráfego, spawn, semáforos
│  │  │  ├─ Gameplay/       # pontuação, near miss, modos, missões
│  │  │  ├─ Audio/
│  │  │  ├─ UI/
│  │  │  ├─ Save/           # progresso, configurações
│  │  │  └─ Editor/         # scripts de setup (MenuItem)
│  │  ├─ Configs/           # ScriptableObjects
│  │  ├─ Prefabs/
│  │  ├─ Scenes/            # Test_*, Game_*
│  │  ├─ Materials/  Textures/  Models/  Audio/  VFX/
│  └─ ThirdParty/           # assets baixados (separados!)
└─ Packages/
```

**Módulos e dependências (setas = "usa"):**
`Gameplay → Bike, Traffic, World, UI, Audio` · `Traffic → World, Core` · `Bike → Core` · `World → Core`.
**Proibido** dependência circular. Comunicação entre módulos por eventos (`System.Action` ou ScriptableObject channels).

---

## 6. Fases

> Cada fase tem: **Objetivo → Passos → Entregáveis → Critérios de aceite.**
> Tempos são estimativas para IA + humano testando, trabalhando algumas horas por dia.

### FASE 0 — Preparação (1 a 2 dias)

**Objetivo:** projeto limpo, versionado e compilando.

**Passos:**
1. Criar o projeto Unity 6 com o template HDRP.
2. Configurar `.gitignore` do Unity e Git LFS para `*.fbx *.blend *.png *.tga *.exr *.wav *.psd`.
3. Em *Project Settings → Editor*: Asset Serialization = **Force Text**; Version Control = **Visible Meta Files**.
4. Instalar pacotes: Input System, Splines, Cinemachine, Test Framework, Burst, Mathematics, Collections, Jobs.
5. Criar a estrutura de pastas da Seção 5 e os *Assembly Definitions*.
6. Configurar **Physics**: `Time.fixedDeltaTime = 0.005` (200 Hz), Solver Iterations 12, Solver Velocity Iterations 4, *Auto Sync Transforms* desligado.
7. Criar `docs/README.md` com como abrir, compilar e rodar os testes.

**Aceite:** projeto abre sem erros, 1 cena vazia roda, commit inicial feito, testes (vazios) rodam.

---

### FASE 1 — Esqueleto jogável (2 a 3 dias)

**Objetivo:** uma cena de teste com chão plano, uma "caixa" que representa a moto, input e câmera.

**Passos:**
1. Menu `Tools/Setup/Build Test_Flat` que gera a cena: chão plano grande, luz direcional, câmera, `PlayerBike` (cubo + Rigidbody).
2. **Input** (Input System): acelerar, freio dianteiro, freio traseiro, direção (esquerda/direita), inclinar o corpo (frente/trás), embreagem/marcha (opcional), reiniciar.
   - Gamepad: gatilho direito = acelerador, gatilho esquerdo = freio dianteiro, botão = freio traseiro, analógico esquerdo = direção, analógico direito = inclinar corpo.
   - Teclado: W/S, setas ou A/D, espaço (freio traseiro).
3. Câmera com Cinemachine: **chase** (atrás), **capacete** (primeira pessoa) e **cockpit**. Alternar com um botão.
4. HUD mínimo de depuração: velocidade, RPM, marcha, ângulo de inclinação, FPS.

**Aceite:** o cubo se move com input, as 3 câmeras alternam, o HUD mostra valores. 60+ FPS.

---

### FASE 2 — Física da moto (o coração do jogo) (2 a 4 semanas)

**Objetivo:** a moto acelera, freia, inclina e faz curvas de forma convincente. Detalhes e fórmulas na **Seção 7**.

**Passos (cada um com teste antes de seguir):**
1. **Suspensão e rodas por raycast.** Duas rodas (dianteira e traseira), cada uma com mola e amortecedor (`F = k·x + c·v`). Moto parada deve ficar em pé sobre o chão (assistente de equilíbrio em baixa velocidade).
2. **Motor e câmbio.** Curva de torque por RPM, 6 marchas, relação final, limitador de rotação. Opção de câmbio automático e manual.
3. **Tração longitudinal.** Força na roda traseira limitada por `μ·Fz` (círculo de atrito).
4. **Freios.** Dianteiro e traseiro separados, distribuição ajustável, **ABS** ligável.
5. **Transferência de peso.** `Fz` dianteira e traseira variam com aceleração (Seção 7). Se `Fz_dianteira ≤ 0` = **wheelie**; se `Fz_traseira ≤ 0` = **stoppie**.
6. **Direção e inclinação.** Controlador de inclinação (PD) que segue o ângulo-alvo calculado pela velocidade e pela direção desejada. Contra-esterço visual no guidão.
7. **Pneus.** Força lateral com fórmula de Pacejka simplificada e efeito de camber (inclinação).
8. **Arrasto aerodinâmico e resistência ao rolamento.**
9. **Queda.** Se inclinação > limite, ou impacto forte, ou perda total de aderência: separar piloto (ragdoll) e moto (física livre). Reiniciar em um ponto seguro.
10. **Ajuste fino (tuning)** até bater as metas da Seção 11.

**Cenas de teste:** `Test_Bike_Flat`, `Test_Bike_Circle` (círculo de raio conhecido), `Test_Bike_Slalom` (cones), `Test_Bike_Brake` (frenagem de 100 km/h a 0).

**Aceite:**
- Moto fica em pé parada e em movimento sem "tremer".
- Círculo de raio R em velocidade v tem inclinação dentro de 10% de `atan(v²/(g·R))`.
- Frenagem 100→0 km/h entre 35 e 45 m (moto esportiva, asfalto seco).
- 0→100 km/h entre 3,0 e 3,8 s (esportiva); wheelie possível no 1º e 2º câmbio sem controle.
- Queda e reinício funcionam sem travar.
- O humano testa com gamepad e aprova a sensação ("pilotável e previsível").

---

### FASE 3 — Estradas e mundo (1 a 2 semanas)

**Objetivo:** gerar uma rodovia a partir de um traçado, com faixas lógicas.

**Passos:**
1. **Gerador de estrada** a partir de uma *Spline*: malha do asfalto, acostamento, faixas pintadas, guard-rail, postes.
2. **Rede de faixas (lane graph):** cada faixa é uma polilinha com sentido, limite de velocidade, faixa vizinha à esquerda/direita, sucessor e antecessor. Salvar em ScriptableObject ou JSON.
3. **Superfícies:** asfalto, zebra, acostamento, grama, terra. Cada uma com coeficiente de atrito (usado pela física).
4. **Circuito de teste:** rodovia em loop de ~4 km com curvas suaves e uma subida.
5. **Cenário:** árvores, placas, postes, barreiras, morros distantes (*billboards*/skybox) e *LODs*.
6. **Streaming simples:** carregar/descarregar trechos conforme a distância do jogador.

**Aceite:** dá para rodar um loop completo com a moto; a rede de faixas pode ser desenhada com `Gizmos` e bate com a estrada; sem quedas de FPS ao dar a volta.

---

### FASE 4 — Tráfego inteligente (2 a 4 semanas)

**Objetivo:** carros que seguem faixas, mantêm distância, trocam de faixa e reagem à moto. Detalhes na **Seção 8**.

**Passos:**
1. **Veículo de tráfego** (prefab): corpo, colisor, rodas giratórias, setas, luz de freio, faróis.
2. **Seguir faixa:** o carro anda sobre a polilinha da faixa (cinemática, sem física pesada).
3. **Seguir o carro da frente** com o modelo **IDM** (Seção 8).
4. **Troca de faixa** com o modelo **MOBIL** (Seção 8), com seta piscando antes.
5. **Spawn/despawn** em volta do jogador com *pooling* (Seção 8).
6. **Diversidade:** tipos (hatch, sedã, SUV, picape, van, ônibus, caminhão), cores, velocidades e "personalidades" (cuidadoso, normal, agressivo, distraído).
7. **Interação com moto:** carros checam a moto no ponto cego antes de trocar de faixa; moto no "corredor" (entre faixas) com colisor dos espelhos.
8. **LOD de IA:** longe = cinemático barato; perto (< 60 m) = colisor ativo; em impacto = vira corpo físico (Rigidbody dinâmico).
9. **Cruzamentos e semáforos** (só na fase urbana): faixas conflitantes e ciclos de semáforo.

**Cenas de teste:** `Test_Traffic_Highway`, `Test_Traffic_Stress` (150 carros ativos).

**Aceite:**
- 60 a 150 carros ativos, sem batidas entre eles em condições normais.
- Trocas de faixa acontecem sem colisão, com seta antes.
- Carros respeitam distância e freiam quando o da frente freia.
- Nenhum carro "nasce" na frente da câmera nem some visível.
- Custo de CPU do tráfego ≤ 3 ms por frame.

---

### FASE 5 — Gameplay (1 a 2 semanas)

**Objetivo:** transformar a simulação em jogo.

**Passos:**
1. **Pontuação:**
   - *Near miss:* carro passa a menos de 1,2 m lateral sem contato, com a moto acima de 60 km/h → pontos. Mais perto e mais rápido = mais pontos.
   - *Ultrapassagem* e *tempo em alta velocidade* dão pontos extras.
   - **Combo:** multiplicador sobe a cada near miss e zera após 4 s sem nenhum, ou ao bater.
2. **Colisão:** leve (perde combo e velocidade), forte (queda). Câmera lenta curta na queda.
3. **Modos de jogo:**
   - *Corrida Infinita:* pontuação máxima antes de bater X vezes.
   - *Contra o Relógio:* checkpoints no trânsito.
   - *Passeio Livre:* sem objetivo, para curtir.
4. **Dinheiro:** pontos viram dinheiro ao final.
5. **Polícia** (opcional, depois).

**Aceite:** dá para jogar uma sessão completa de 5 minutos em cada modo, com pontuação coerente e sem exploits óbvios.

---

### FASE 6 — Visual (alvo: estilo Ride 6 / TrackDayR) (2 a 4 semanas)

**Objetivo:** chegar ao nível visual definido na **Seção 9**.

**Passos:**
1. Aplicar o **checklist HDRP** da Seção 9 (céu, nuvens, névoa, reflexos, sombras, pós-processamento).
2. **Moto de alta qualidade** (60 mil a 120 mil triângulos no LOD0) com materiais PBR: tinta com *clear coat*, metal, carbono, borracha, plástico.
3. **Animações da moto:** garfo e amortecedor se movendo, guidão girando, roda girando (com troca para textura borrada em alta velocidade), disco de freio, luz de freio, farol.
4. **Piloto** com IK: mãos no guidão, pés nas pedaleiras, cabeça olhando para dentro da curva, corpo inclinando.
5. **Asfalto realista** com textura de detalhe, marcas de pneu, manchas de óleo e poças (decals).
6. **Ciclo dia/noite** e **chuva** (partículas + pista molhada + reflexos).
7. **Cenário em camadas:** vegetação com vento, prédios modulares, placas, postes com luz de noite.
8. **Qualidade gráfica ajustável** (Baixo, Médio, Alto, Ultra) e suporte a upscaling (DLSS/FSR/STP).

**Aceite:** capturas de tela lado a lado com o visual de referência (fornecidas pelo humano) e aprovação dele; FPS mantido (Seção 12).

---

### FASE 7 — Áudio (1 semana)

1. **Motor por RPM:** 3 a 5 camadas de som (marcha lenta, média, alta, alívio de acelerador, limitador) com *crossfade* por RPM e carga.
2. Sons extras: troca de marcha, escapamento estourando (*backfire*), vento (por velocidade), pneu cantando, suspensão, colisões, buzinas de carros, sirene (opcional).
3. **Doppler** e passagem de carros (*whoosh* no near miss).
4. Mixer com volumes separados (música, efeitos, motor, interface).
5. Música opcional com licença livre.

**Aceite:** o som do motor acompanha a rotação sem "pulos", e muda de personalidade entre as motos.

---

### FASE 8 — Interface e progressão (2 semanas)

1. **Menus:** principal, seleção de modo, garagem, configurações (gráficos, áudio, controles), pausa.
2. **Garagem:** 5 motos de classes diferentes (urbana, naked, esportiva, trail, custom), cada uma com `BikeConfig` próprio; cores e peças visuais.
3. **Upgrades:** pneus, freios, suspensão, motor (alteram parâmetros do config).
4. **HUD final:** velocímetro e conta-giros estilizados, marcha, pontuação, combo, mapa/rota (opcional).
5. **Save/Load** em JSON: dinheiro, motos compradas, upgrades, recordes, configurações.
6. **Remapeamento de controles.**

**Aceite:** fluxo completo menu → garagem → jogo → resultado → garagem, salvando e carregando corretamente.

---

### FASE 9 — Otimização e qualidade (2 semanas, contínua)

1. Usar **Profiler** e **Frame Debugger**; cumprir os orçamentos da Seção 12.
2. LODs, *occlusion culling*, instanciamento de GPU, atlas de texturas, compressão de texturas.
3. *Pooling* de tudo que nasce e morre (carros, partículas, decals).
4. Jobs/Burst para tráfego se a CPU estourar.
5. Teste de resistência: 30 minutos de jogo sem vazamento de memória nem queda de FPS.
6. Correção de bugs da lista `docs/bugs.md`.

**Aceite:** metas de FPS e memória cumpridas em duas máquinas diferentes.

---

### FASE 10 — Online (opcional, 2 a 4 semanas)

1. **Ranking online** (Steamworks Leaderboards ou serviço próprio) com pontuação por modo.
2. **Fantasma** (*ghost*) da melhor volta/rodada.
3. **Multiplayer** só depois e só em *Passeio Livre* (Photon, Mirror ou Netcode). Tráfego precisa ser determinístico ou controlado pelo servidor.

---

### FASE 11 — Empacotamento e lançamento (1 a 2 semanas)

1. Build Windows (IL2CPP), ícone, tela de abertura, créditos e licenças de terceiros.
2. Testar em máquinas limpas (sem Unity instalado).
3. Página na Steam (Steamworks), trailer, capturas, build de teste fechado.
4. Política de privacidade e coleta de erros (crash reports).

---

## 7. Referência técnica — Física da moto

**Abordagem recomendada: modelo arcade-sim híbrido.** Um único `Rigidbody` com duas rodas por raycast, e um **controlador de inclinação** que mantém a moto em pé e inclinada do jeito certo. É bem mais estável e mais fácil de a IA implementar do que um modelo de múltiplos corpos (garfo + chassi + pendular).

### 7.1 Equações principais

- **Curva estacionária:** aceleração lateral `a_lat = v·ω = g·tan(φ)`. Logo o ângulo de inclinação é `φ = atan(v·ω / g)` e, para raio R, `φ = atan(v² / (g·R))`.
- **Limite de inclinação:** `φ_max` (rua ≈ 50°, pneu slick ≈ 60°). Aceleração lateral máxima: `a_lat_max = g·tan(φ_max)`. Taxa de guinada máxima: `ω_max(v) = a_lat_max / v`.
- **Direção em baixa velocidade (geometria):** `ω = v·tan(δ) / L`, com δ = ângulo do guidão e L = distância entre eixos.
- **Taxa de guinada desejada:** `ω_des = input_direção · min(ω_max(v), v·tan(δ_max(v)) / L)`.
- **Ângulo-alvo de inclinação:** `φ_alvo = atan(v · ω_des / g)` (limitado a ±φ_max).
- **Controlador PD de inclinação (roll):** `τ = Kp·(φ_alvo − φ) − Kd·φ_dot`, aplicado como torque no eixo longitudinal da moto.
  Ganhos iniciais com inércia de rolagem `I ≈ 25 kg·m²` e frequência natural `ω_n ≈ 12 rad/s`:
  `Kp = I·ω_n² ≈ 3600` e `Kd = 2·I·ω_n·ζ ≈ 600` (ζ = 1).
- **Transferência de peso (a = aceleração longitudinal, h = altura do centro de massa, L = entre-eixos, l_f/l_r = distâncias do CM às rodas dianteira/traseira):**
  `Fz_dianteira = m·g·(l_r / L) − m·a·h / L`
  `Fz_traseira  = m·g·(l_f / L) + m·a·h / L`
  Se `Fz_dianteira ≤ 0` → wheelie. Se `Fz_traseira ≤ 0` → stoppie.
- **Círculo de atrito (por roda):** `sqrt(Fx² + Fy²) ≤ μ·Fz`. Se passar, reduzir os dois proporcionalmente (derrapagem).
- **Força lateral do pneu (Pacejka simplificada):**
  `Fy = D·sin(C·atan(B·x − E·(B·x − atan(B·x))))`, com `D = μ·Fz` e `x = α_efetivo`.
  `α_efetivo = α + k_camber·γ` (α = ângulo de deriva, γ = inclinação da roda).
  Valores iniciais: `B ≈ 10, C ≈ 1,9, E ≈ 0,97, k_camber ≈ 0,6`.
- **Arrasto:** `F_arrasto = 0,5·ρ·CdA·v²` com `ρ = 1,2 kg/m³`.
- **Suspensão:** `F = k·x + c·v` por roda, com curso limitado; usar `x` e `v` para o mergulho ao frear.
- **Força de tração:** `F = torque_motor · relação_total · eficiência / raio_da_roda`, limitada por `μ·Fz`.

### 7.2 Esqueleto de código (referência)

```csharp
// Fórmula de Pacejka simplificada
public static float Pacejka(float x, float B, float C, float D, float E)
{
    float bx = B * x;
    return D * Mathf.Sin(C * Mathf.Atan(bx - E * (bx - Mathf.Atan(bx))));
}

// Controlador de inclinação (verificar sinais no teste!)
void ApplyLeanControl(float dt)
{
    float v = Mathf.Max(speedMs, 0.5f);
    float yawRateDes = steerInput * Mathf.Min(cfg.MaxYawRate(v), cfg.LowSpeedYawRate(v));
    float phiTarget = Mathf.Clamp(Mathf.Atan(v * yawRateDes / 9.81f),
                                  -cfg.maxLeanRad, cfg.maxLeanRad);
    float phi = Vector3.SignedAngle(groundUp, transform.up, transform.forward) * Mathf.Deg2Rad;
    float phiDot = Vector3.Dot(rb.angularVelocity, transform.forward);
    float torque = cfg.leanKp * (phiTarget - phi) - cfg.leanKd * phiDot;
    rb.AddTorque(transform.forward * torque, ForceMode.Force);
}
```

> O sinal do ângulo e do torque depende do sistema de coordenadas. A IA deve validar com `Test_Bike_Circle`: virar à direita deve inclinar à direita.

### 7.3 Boas práticas

- Rodar a física em `FixedUpdate` (200 Hz). Interpolar o `Rigidbody` para a câmera ficar suave.
- Filtrar o input (suavização e curva de resposta) e limitar a taxa de mudança do guidão.
- **Assistente de equilíbrio** em baixa velocidade, que some gradualmente acima de ~15 km/h.
- Três "níveis de realismo" no menu: **Arcade**, **Simulação leve**, **Simulação** (muda assistências, ganhos do controlador e rigidez da queda).
- Ter um **modo debug** que desenha vetores de força, `Fz` de cada roda, ângulo de inclinação e escorregamento.

---

## 8. Referência técnica — IA de tráfego

### 8.1 Seguir o carro da frente — IDM (Intelligent Driver Model)

```
a = a_max · [ 1 − (v / v0)^4 − (s* / s)^2 ]
s* = s0 + v·T + v·Δv / (2·sqrt(a_max·b))
```

Onde: `v` = velocidade, `v0` = velocidade desejada, `s` = distância até o líder, `Δv = v − v_líder`, `s0` = distância mínima (≈ 2 m), `T` = intervalo de tempo desejado (1,2 a 1,8 s), `a_max` (1,5 a 2,5 m/s²), `b` = frenagem confortável (2 a 3 m/s²).

```csharp
public static float IdmAccel(float v, float v0, float gap, float dv,
                             float aMax, float b, float T, float s0)
{
    float sStar = s0 + Mathf.Max(0f, v * T + v * dv / (2f * Mathf.Sqrt(aMax * b)));
    float free = 1f - Mathf.Pow(v / v0, 4f);
    float inter = sStar / Mathf.Max(gap, 0.1f);
    return aMax * (free - inter * inter);
}
```

**Variação por personalidade:** multiplicar `v0` por 0,9 a 1,15; mudar `T` e `a_max`. Agressivo: T menor, `v0` maior. Cuidadoso: T maior.

### 8.2 Troca de faixa — MOBIL

Trocar de faixa se **(1)** for seguro e **(2)** valer a pena:
- Segurança: a desaceleração imposta ao novo seguidor ≥ `−b_safe` (≈ −4 m/s²).
- Vantagem: `Δa_eu + p·(Δa_outros) > Δa_limite` (≈ 0,2 m/s²), com `p` = educação (0 a 0,5).
- Regra extra para a moto: **checar o ponto cego** com uma caixa na faixa-alvo que inclua a moto. Motoristas "distraídos" falham essa checagem de vez em quando (configurável, e **desligável** no modo fácil).
- Seta pisca por 1 a 2 s antes da troca; troca leva 2 a 3 s com curva suave.

### 8.3 Corredor (lane splitting)

A moto passa entre faixas quando o trânsito está lento. Para isso:
- Carros deixam um pequeno espaço lateral (variável por personalidade).
- Espelhos têm colisor próprio. Raspar no espelho = penalidade pequena, não queda imediata.
- Carros agressivos às vezes "fecham" o corredor.

### 8.4 Spawn e despawn

- **Anel de spawn:** 250 a 400 m à frente (fora da câmera) e 100 m atrás; nunca dentro do campo de visão.
- **Densidade** por tipo de pista e horário; ajustar para manter 60 a 150 veículos ativos.
- **Pooling:** reutilizar objetos; nada de `Instantiate`/`Destroy` durante o jogo.
- **Verificar vaga** antes de criar um carro (sem sobrepor outro).
- **Velocidade inicial** igual à do fluxo da faixa.

### 8.5 Detecção de *near miss*

Capsule/Sphere em volta da moto. Quando um carro entra na zona lateral (< 1,2 m) e sai sem colisão, com a moto acima de 60 km/h: evento `NearMiss(distância, velocidade, veículo)`. Cada carro conta uma vez por passagem.

### 8.6 Reações

Carros buzinam, freiam bruscamente ou desviam quando há um acidente à frente. Ao receber um impacto forte, o carro troca de cinemático para `Rigidbody` dinâmico.

---

## 9. Referência técnica — Gráficos (alvo: Ride 6 / TrackDayR)

**Realismo importante:** o nível visual de jogos como Ride 6 vem de motos modeladas por equipes profissionais, calibração de materiais e muito polimento. Com assets bons (comprados ou gratuitos) e HDRP bem configurado, dá para chegar perto em capturas de tela. Chegar exatamente igual exige arte profissional. Combine isso com o humano desde o começo.

### 9.1 Checklist HDRP

- [ ] **Céu físico** (*Physically Based Sky*) com hora do dia e sol que se move.
- [ ] **Nuvens volumétricas** e **névoa volumétrica** (leve, para dar profundidade).
- [ ] **Exposição** automática com adaptação suave; *tonemapping* ACES.
- [ ] **Sombras em cascata** de boa resolução + *contact shadows*.
- [ ] **Reflexos:** *Screen Space Reflections* (e *Ray Tracing* opcional no Ultra); *Reflection Probes* na pista.
- [ ] **Iluminação global:** *Screen Space Global Illumination* ou probes + lightmaps nos trechos fixos.
- [ ] **Oclusão ambiente** (SSAO/GTAO).
- [ ] **Pós-processamento (sutil):** *bloom*, *motion blur* (câmera + objeto, intensidade baixa), aberração cromática mínima, vinheta leve, *film grain* mínimo, *color grading*.
- [ ] **Profundidade de campo** só na garagem e no modo foto/replay.
- [ ] **Upscaling:** DLSS/FSR/STP para ganhar FPS.
- [ ] **Efeito de velocidade:** FOV sobe com a velocidade (≈ 70° → 90°), leve tremor, vento nas bordas. Sem exagero.

### 9.2 Elementos que mais pesam no visual

1. **Moto:** modelo, tinta com *clear coat*, reflexos, cromados e discos de freio.
2. **Asfalto:** textura PBR 4K + mapa de detalhe + variação de cor + marcas + poças.
3. **Luz:** sol baixo, contraste forte, sombras longas, reflexos no molhado.
4. **Cenário:** vegetação com vento, placas, postes, muretas, morros; nada "pelado".
5. **Carros do tráfego:** modelos variados com luzes funcionando.
6. **Câmera:** movimento natural (inclinação junto com a moto, ~20% do ângulo).

### 9.3 Noite e chuva

- Faróis com *light cookie* e alcance real; postes com luzes em *pool*.
- Chuva: partículas, pista molhada (suavidade alta + decals de poça), respingos, gotas na viseira (modo capacete).
- Neblina de calor (*heat haze*) em dias quentes (opcional).

---

## 10. Assets: de onde vir e licenças

**A IA não cria modelos 3D profissionais.** O humano precisa obter ou encomendar esses assets. Sempre guardar a licença de cada um em `docs/licencas.md`.

| Tipo | Onde procurar (verifique a licença e o preço atuais) |
|---|---|
| Motos 3D | Unity Asset Store, Fab, TurboSquid, CGTrader, Sketchfab (só os que permitem uso comercial); ou encomendar a um modelador |
| Carros, caminhões e ônibus | Asset Store, Fab, Sketchfab (CC), TurboSquid |
| Texturas e materiais | Poly Haven (CC0), ambientCG (CC0), Quixel/Fab |
| HDRIs de céu | Poly Haven (CC0) |
| Vegetação e cenário | Asset Store, Fab, Quaternius/Kenney (CC0, estilo mais simples) |
| Animações de piloto | Mixamo (conta Adobe gratuita) ou animação própria no Blender |
| Sons | Freesound (CC0/CC-BY), Zapsplat, ou gravação própria |
| Ferramentas de estrada | pacote Splines + gerador próprio; opções pagas: EasyRoads3D, Road Architect |
| Dados de mapa reais | OpenStreetMap (ruas e prédios reais) para fases urbanas |

**Regras legais:**
- Não usar nome, logo ou design protegido de marcas reais de moto/carro sem licença. Usar marcas **fictícias**.
- Não extrair modelos, sons ou texturas de outros jogos (TrackDayR, Ride etc.).
- Respeitar atribuição (CC-BY) e registrar nos créditos.

**Lista mínima para a primeira versão jogável (*vertical slice*):** 1 moto esportiva + piloto, 6 tipos de carro, 1 caminhão, 1 ônibus, texturas de asfalto, árvores, guard-rail, placas, postes, céu HDRI, 10 sons de motor/ambiente.

---

## 11. Parâmetros iniciais de ajuste (moto esportiva ~600 cc)

> Valores de partida. A IA deve ajustar até cumprir as metas de aceite.

| Parâmetro | Valor inicial |
|---|---|
| Massa moto + piloto | 190 kg + 75 kg |
| Distância entre eixos (L) | 1,40 m |
| Altura do centro de massa | 0,60 m |
| Distribuição de peso (l_f / l_r) | 0,70 m / 0,70 m |
| Raio da roda | 0,31 m (diant.) / 0,32 m (tras.) |
| Potência de pico | ~67 kW (≈ 90 cv) a 12.500 rpm |
| Torque de pico | ~65 N·m a 10.500 rpm |
| Rotação máxima | 14.000 rpm |
| Marchas (relação da caixa) | 2,60 / 1,95 / 1,62 / 1,38 / 1,22 / 1,10 |
| Redução primária × final | ≈ 5,6 |
| CdA (arrasto) | 0,35 m² |
| μ do pneu (rua / slick) | 1,2 / 1,5 |
| Inclinação máxima (rua / slick) | 52° / 60° |
| Suspensão (mola / amortecedor) | começar com k = 35.000 N/m, c = 3.000 N·s/m e ajustar |
| Câmera chase | 3,2 m atrás, 1,4 m acima, FOV 70°→90° |
| Tráfego (rodovia) | v0 80 a 120 km/h, T = 1,2–1,8 s, s0 = 2 m, a_max = 1,5–2,5 m/s² |

**Outras classes de moto (derivar da esportiva):** urbana (menos potência, mais estável), naked (mais torque), trail (suspensão longa, pneu com menos aderência no asfalto), custom (pesada, inclina pouco).

---

## 12. Testes, QA e orçamentos de desempenho

### 12.1 Testes automáticos (obrigatórios)

- **EditMode:** `Pacejka`, `IDM`, MOBIL, curva de torque, conversões de unidade, controlador PD (resposta ao degrau sem oscilação forte).
- **PlayMode:** moto parada fica em pé por 10 s; moto em círculo mantém raio e inclinação esperados; frenagem dentro da meta; tráfego roda 5 minutos sem colisão entre carros; sem exceções no Console.

### 12.2 Orçamento por frame (60 FPS = 16,6 ms)

| Item | Orçamento |
|---|---|
| Física total | ≤ 3 ms |
| Tráfego (IA) | ≤ 3 ms |
| Scripts de jogo + UI | ≤ 2 ms |
| Renderização (CPU) | ≤ 5 ms |
| Reserva | ≥ 3 ms |

Memória de vídeo alvo: ≤ 6 GB em Alto. Tempo de carregamento: ≤ 20 s.

### 12.3 Protocolo de teste humano (cada fase)

1. Jogar 10 minutos com gamepad.
2. Responder: *Pilotar está gostoso? Algo estranho? FPS?*
3. Anexar logs (`Player.log`) e, se possível, um vídeo curto do problema.
4. A IA registra tudo em `docs/bugs.md` com severidade e passos para reproduzir.

---

## 13. Riscos e plano B

| Risco | O que fazer |
|---|---|
| Física instável (moto cai ou treme) | Aumentar amortecimento (Kd), reduzir `fixedDeltaTime`, subir o assistente de equilíbrio; começar do modo Arcade e liberar realismo aos poucos |
| FPS baixo com muito tráfego | Reduzir carros ativos, IA cinemática à distância, Jobs/Burst, LODs mais agressivos |
| Visual abaixo do esperado | Investir em assets melhores (moto e asfalto são os que mais pesam), calibrar luz e exposição antes de qualquer outra coisa |
| A IA não consegue operar o Editor | Tudo por Editor scripts (Regra 3); o humano só abre o projeto e clica em `Tools/Setup/...` |
| Prazo longo demais | Cortar escopo: 1 moto, 1 rodovia, 1 modo (Corrida Infinita). Só depois expandir |
| Hardware fraco | Qualidade Baixo/Médio; ou **Plano B:** versão em Godot 4 ou Three.js (web) com visual simplificado |

---

## 14. Roadmap resumido e marcos

| Marco | Fases | O que o humano consegue fazer |
|---|---|---|
| **M1 – Pilotar** | 0 a 2 | Andar de moto numa pista de testes, física aprovada |
| **M2 – Trânsito** | 3 e 4 | Andar numa rodovia com tráfego vivo |
| **M3 – Jogo** | 5 | Jogar uma partida completa com pontuação |
| **M4 – Bonito** | 6 e 7 | Visual e som no nível-alvo (*vertical slice*) |
| **M5 – Produto** | 8 e 9 | Menus, garagem, progressão e desempenho |
| **M6 – Lançamento** | 10 e 11 | Ranking, build final, Steam |

**Ideias futuras:** mapa urbano real via OpenStreetMap, polícia, entregas, clima dinâmico, replays e modo foto, suporte a volante e VR, mods da comunidade.

---

## 15. Prompts prontos

### Prompt inicial (colar uma vez)

```
Você é um engenheiro de jogos sênior. Leia o arquivo PLANO_JOGO_MOTO_TRANSITO.md inteiro.
Vamos construir o jogo descrito nele em Unity 6 (HDRP), em C#, para PC.
Regras: trabalhar uma fase por vez; o projeto sempre compila; tudo reproduzível por Editor scripts;
parâmetros em ScriptableObjects; testes automáticos para a matemática; commits pequenos.
Antes de escrever código, confira a documentação oficial da versão instalada do Unity.
Comece pela FASE 0. Ao terminar, escreva docs/fase-0.md e pare para eu testar.
Se algo exigir ação minha, liste em docs/bloqueios.md de forma objetiva.
```

### Prompt de fase (repetir para cada fase)

```
Execute a FASE N do PLANO_JOGO_MOTO_TRANSITO.md.
Siga os passos e cumpra todos os critérios de aceite.
Rode os testes, gere as cenas de teste por menu (Tools/Setup/...) e escreva docs/fase-N.md.
Não adiante fases futuras. Pare ao terminar e me diga exatamente o que testar.
```

### Prompt de correção (depois de testar)

```
Resultado do meu teste da FASE N:
- O que senti: <descreva>
- Problemas: <liste>
- FPS: <valor>
Corrija, reexecute os testes, atualize docs/fase-N.md e docs/bugs.md e pare.
```

---

## 16. Checklist final de lançamento

- [ ] Todas as fases aprovadas pelo humano
- [ ] Testes automáticos passando
- [ ] 60 FPS nas máquinas-alvo (Alto) e 30+ FPS em máquina fraca (Baixo)
- [ ] Sem erros no `Player.log` em 30 min de jogo
- [ ] Licenças e créditos de todos os assets em `docs/licencas.md` e na tela de créditos
- [ ] Nenhuma marca, modelo ou som protegido sem licença
- [ ] Build testado em PC sem Unity instalado
- [ ] Página da Steam pronta, com capturas e trailer
