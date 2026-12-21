# PROMPT — Jogo de moto no trânsito (Unreal Engine + agente de IA)

> Mesma estrutura do prompt do vídeo (estúdio AAA inteiro, objetivo, mundo, gameplay, assets, como trabalhar, entrega), adaptado para o seu jogo de moto.

## Antes de colar

**O que você precisa ter:**
- Unreal Engine instalado (versão mais recente) e um **plugin MCP do Unreal** configurado no seu agente de IA (o mesmo tipo de setup do vídeo).
- Um agente de IA que controla o computador e o Unreal (Codex, Claude Code ou equivalente).
- Placa de vídeo forte (RTX de alto desempenho para mirar em 60 fps em 1440p).
- **ComfyUI** local é opcional. Se não tiver, apague o item 2 da seção ASSETS.

**Troque estes campos antes de colar:**
- `[CAMINHO DO SEU COMFYUI]` → pasta do ComfyUI no seu PC (ou apague o item).
- `[CENÁRIO]` → o que você quiser (a sugestão já está escrita).

**Dica do próprio autor do vídeo (comentário fixado):** o prompt gigante dá resultado impressionante, mas se for começar hoje, peça **uma rua, um personagem e um carro** e só depois de testar os três juntos parta para o resto. Por isso o arquivo tem **duas versões**: a completa (Versão A) e a de começo seguro (Versão B, no fim). Recomendo começar pela B.

---

## VERSÃO A — Prompt completo

—— INÍCIO DO PROMPT ——

Você é um estúdio AAA inteiro (diretor técnico, artista de ambiente, artista técnico, programador de física de veículos, programador de gameplay, designer de IA de tráfego, sound designer e diretor de fotografia) trabalhando sozinho no Unreal Engine pelo Unreal MCP. Use o modo persistente e todo o tempo que precisar. Este é um teste para descobrir o limite máximo do que você consegue construir, então mire no máximo em tudo.

OBJETIVO
Criar o jogo de moto no trânsito mais realista, bonito e gostoso de pilotar que você conseguir, para PC. A física de pilotagem deve ter sensação de simulador (como o TrackDayR) e o visual deve ser fotorrealista, no nível dos jogos Ride 5 e Ride 6: alguém vendo um print tem que hesitar se é jogo ou foto. Tudo deve ser 100% original: nada de nomes, logos, motos, carros, pistas, sons ou assets da Milestone (Ride), da MadCow (TrackDayR) ou de qualquer outra franquia ou marca real. Use marcas fictícias.

O MUNDO: ESTRADAS E CIDADE VIVAS
- Cenário: [CENÁRIO: ex. litoral tropical fictício com rodovia litorânea de 3 faixas por sentido, estrada de serra com curvas e túnel, ponte, e uma avenida urbana com semáforos, cruzamentos, comércio e prédios]
- Tráfego com IA que se comporta como motoristas reais: segue faixa, mantém distância, freia, troca de faixa com seta, buzina e reage a colisões. Variedade de veículos (hatch, sedã, SUV, picape, van, ônibus, caminhão), cores e "personalidades" (cuidadoso, normal, agressivo, distraído)
- Carros checam o ponto cego antes de trocar de faixa, e às vezes falham (configurável)
- Corredor (lane splitting): a moto pode passar entre as faixas com o trânsito lento; os espelhos dos carros têm colisão
- Ciclo dia/noite completo (faróis, postes e luzes de loja acesos à noite)
- Clima dinâmico: sol, nublado e chuva, com asfalto molhado, poças, reflexos e perda de aderência real
- Detalhes vivos: pedestres nas calçadas e faixas, ciclistas, placas, outdoors, obras ocasionais

A MOTO: FÍSICA DE SIMULADOR
- Usar um modelo próprio de moto (o Chaos Vehicles não tem moto pronta; se não servir, construa a física do zero): dois pneus com modelo tipo Pacejka, ângulo de inclinação (lean), contra-esterço, controlador de equilíbrio que some acima de ~15 km/h, suspensão com mola e amortecedor, peso do piloto que se desloca
- Motor com curva de torque por rotação, câmbio de 6 marchas (manual e automático), limitador de giro, arrasto aerodinâmico
- Freio dianteiro e traseiro separados, distribuição ajustável, ABS e controle de tração ligáveis
- Transferência de peso: wheelie, stoppie, mergulho da suspensão
- Queda realista: lowside e highside, piloto em ragdoll, moto deslizando, reinício em ponto seguro
- Três níveis de realismo no menu: Arcade, Simulação leve e Simulação
- Metas objetivas de física (teste e comprove): círculo de raio R com inclinação próxima de atan(v²/(g·R)); frenagem de 100 a 0 km/h entre 35 e 45 m; 0 a 100 km/h entre 3,0 e 3,8 s em uma esportiva de 600 cc; moto estável parada e em movimento

GAMEPLAY
- Piloto com IK: mãos no guidão, pés nas pedaleiras, cabeça olhando para dentro da curva e corpo inclinando junto com a moto
- Câmeras: traseira, capacete, cockpit. FOV que aumenta com a velocidade, leve tremor, câmera que acompanha parte da inclinação
- Pontuação: near miss (passar a menos de 1,2 m sem contato, acima de 60 km/h), combo que zera após 4 s sem near miss ou ao bater, ultrapassagens e velocidade alta
- Modos: Corrida Infinita (pontuação), Contra o Relógio (checkpoints no trânsito), Passeio Livre (sem objetivo) e missões (1 principal com começo, meio e fim; pelo menos 3 secundárias, como entrega contra o tempo, perseguição e corrida de rua)
- Garagem com 5 motos de classes diferentes (urbana, naked, esportiva, trail, custom), cores, peças visuais e upgrades de pneu, freio, suspensão e motor
- Dinheiro, progressão, save/load e recordes
- HUD completo: velocímetro, conta-giros, marcha, pontuação, combo, minimapa/GPS
- Controles: gamepad, teclado e volante, com remapeamento

GRÁFICOS (alvo: Ride 6)
- Usar o que fizer sentido do Unreal: Nanite, Lumen, MegaLights, Virtual Shadow Maps, Niagara (chuva, fumaça de pneu, faíscas), nuvens e névoa volumétricas, reflexos de alta qualidade, upscaling (DLSS/FSR/TSR)
- Moto com materiais PBR de verdade: tinta com clear coat, metais, borracha fosca, discos de freio, cromados, farol e lanterna funcionando, garfo e amortecedor se movendo, roda girando com motion blur
- Asfalto fotorrealista com textura 4K, variações, remendos, marcas de pneu e manchas
- Pós-processamento sutil (bloom, motion blur, vinheta, color grading), profundidade de campo só em garagem e replay
- Sol baixo de fim de tarde como "luz de capa", com sombras longas e reflexos

ÁUDIO
- Motor por camadas de rotação (marcha lenta, média, alta, alívio, limitador), com crossfade e variação por moto
- Vento por velocidade, pneu cantando, suspensão, trocas de marcha, estouros de escapamento, buzinas, passagem de carros (whoosh) e doppler
- Mixer com volumes separados (motor, efeitos, música, interface)

ASSETS: USE O QUE HÁ DE MELHOR
1. Loja da Unreal (Fab): pesquise e baixe por conta própria os melhores assets GRATUITOS (moto, carros e caminhões de tráfego, piloto, estradas, asfalto, guard-rail, placas, prédios, vegetação, Megascans e materiais). Priorize qualidade fotorrealista e consistência visual entre eles. Confira a licença de cada um e registre tudo num CREDITS.md. **Se a moto principal ou o asfalto gratuitos não tiverem nível suficiente, não improvise algo inferior:** me diga exatamente o que comprar ou encomendar, com a lista de requisitos (peças separadas, LODs, PBR, sem marca real).
2. ComfyUI local, já instalado nesta máquina:
   [CAMINHO DO SEU COMFYUI]
   Antes de usar, inspecione a pasta para descobrir quais modelos e custom nodes estão instalados. Se o servidor não estiver rodando, inicie pelo .bat da pasta e use a API local. Use o ComfyUI para:
   • Imagens: texturas, decalques, outdoors, cartazes, grafites, logos das marcas fictícias, ícones e telas da interface
   • Áudio: efeitos sonoros ambiente (chuva, cidade, multidão, sirenes). Para o som do motor, prefira assets profissionais e o sistema por camadas de rotação; não gere som de motor por código
   • Modelagem 3D: use os modelos de imagem-para-3D instalados para criar **props e carros distantes** que faltarem (lixeiras, placas, quiosques, objetos de cena). Não use isso para a moto principal. Otimize, retopologize se necessário e configure LODs/Nanite antes de importar
   Se faltar algum modelo ou node essencial, me diga exatamente o que instalar em vez de improvisar algo inferior.
3. Use geração procedural (PCG) onde ganhar em escala (vegetação, postes, prédios de fundo, tráfego), e acabamento manual nos pontos que vão aparecer em close, principalmente a moto.
4. Opcional: se houver IA de voz local, crie as vozes em português do Brasil (narrador, rádio, NPCs das missões).

COMO TRABALHAR
1. Antes de construir, escreva um plano técnico: arquitetura do projeto, quais sistemas do Unreal vai usar (Nanite, Lumen, MegaLights, PCG, Mass AI, Niagara, Enhanced Input, Chaos, o que fizer sentido) e por quê, além da ordem dos marcos.
2. Construa em marcos, **na ordem abaixo, sem pular nenhum**:
   • Marco 1: um trecho de rodovia de 2 km, uma moto e 3 carros de tráfego, funcionando juntos
   • Marco 2: física da moto aprovada nas metas objetivas
   • Marco 3: tráfego completo (IA, trocas de faixa, spawn/despawn, corredor)
   • Marco 4: gameplay (pontuação, near miss, queda, modos)
   • Marco 5: expandir o mundo (serra, túnel, avenida urbana, noite e chuva)
   • Marco 6: polimento visual, sonoro e de jogabilidade
3. Em cada marco: rode o Play-In-Editor, jogue de verdade, tire screenshots, avalie criticamente o que ficou artificial ou quebrado e corrija antes de avançar. Só passe ao marco seguinte quando o atual funcionar de ponta a ponta.
4. Teste a jogabilidade, não só o visual: pilote com gamepad por 10 minutos, faça near misses, bata de propósito, ande na chuva e à noite, passe pelo corredor, complete cada missão do início ao fim.
5. Meta de desempenho: 60 fps em 1440p numa RTX de alto desempenho, com 60 a 150 veículos de tráfego ativos. Faça profiling e otimize (LODs, pooling, instanciamento).
6. Mantenha um DEVLOG.md com decisões, problemas encontrados e como resolveu cada um. Se travar, descreva o erro exato e o que precisa de mim em vez de dizer que funcionou.

ENTREGA FINAL
- Projeto compilando e jogável do começo ao fim
- 10 screenshots "hero" com iluminação de cinema (incluindo noite com chuva, pôr do sol e uma sequência de near misses)
- Um trailer de 60 a 90 segundos renderizado no Movie Render Queue, com trilha e efeitos sonoros
- CREDITS.md com a origem e a licença de todos os assets
- Um resumo honesto: o que ficou no nível Ride 6, o que não ficou e o que faria com mais tempo

Não pare no "bom o suficiente". Quando achar que terminou, faça mais uma rodada completa de polimento visual, sonoro e de jogabilidade.

—— FIM DO PROMPT ——

---

## VERSÃO B — Começo seguro (recomendada)

Use esta primeiro. Quando o Marco 1 estiver bom, mande a Versão A (ou peça "continue com o Marco 2").

—— INÍCIO DO PROMPT ——

Você é um estúdio AAA inteiro (diretor técnico, artista técnico, programador de física de veículos e designer de IA de tráfego) trabalhando no Unreal Engine pelo Unreal MCP. Use o modo persistente.

OBJETIVO
Construir o **Marco 1** de um jogo de moto no trânsito para PC: física de simulador (estilo TrackDayR) e visual fotorrealista (nível Ride 6). Tudo original, com marcas fictícias.

ESCOPO DO MARCO 1 (só isto)
- Um trecho de rodovia de 2 km, 3 faixas por sentido, com curvas suaves, acostamento, guard-rail e postes
- Uma moto esportiva jogável, com física própria: inclinação, contra-esterço, freios dianteiro e traseiro, transferência de peso (wheelie e stoppie), câmbio de 6 marchas e queda com reinício
- Três carros de tráfego com IA: seguem a faixa, mantêm distância e trocam de faixa com seta
- Câmera traseira e câmera de capacete
- HUD simples: velocidade, marcha e rotação
- Luz de fim de tarde, asfalto bonito e reflexos

ASSETS
Pesquise no Fab os melhores assets GRATUITOS (moto, 3 carros, asfalto, guard-rail, vegetação, céu). Confira a licença e registre tudo em CREDITS.md. Se a moto gratuita não tiver nível suficiente, me diga o que comprar ou encomendar, com os requisitos (peças separadas, LODs, PBR, sem marca real).

COMO TRABALHAR
1. Escreva um plano técnico curto antes de construir.
2. Construa, rode o Play-In-Editor, jogue de verdade, tire screenshots e corrija o que ficou artificial.
3. Comprove com testes: círculo de raio R com inclinação próxima de atan(v²/(g·R)); frenagem de 100 a 0 km/h entre 35 e 45 m; 0 a 100 km/h entre 3,0 e 3,8 s; moto estável parada e em movimento; 3 carros rodando 5 minutos sem bater entre si.
4. Mantenha DEVLOG.md. Se travar, diga o erro exato e o que precisa de mim.

ENTREGA
- Projeto compilando e jogável
- 3 screenshots de cinema
- Resumo honesto do que ficou bom e do que ainda não está no nível Ride 6
- Lista do que vem no Marco 2

Quando terminar, **pare** e espere eu testar.

—— FIM DO PROMPT ——
