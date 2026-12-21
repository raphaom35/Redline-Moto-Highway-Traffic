# PLANO DE ASSETS 3D — como conseguir motos, carros e cenário para o RideTraffic

> Complemento do arquivo `PLANO_JOGO_MOTO_TRANSITO.md` (use os dois juntos).
>
> **Para a IA:** seu papel aqui é ser **curadora, técnica e organizadora** dos assets. Você não vai criar uma moto de nível Ride 6 do zero. Você vai ajudar o humano a **escolher, comprar/baixar, preparar, importar, validar e documentar** os modelos.
> **Para o humano:** você decide, paga e baixa. A IA faz todo o trabalho técnico em volta disso.

---

## 1. Realidade: o que a IA faz e não faz

| A IA FAZ | A IA NÃO FAZ |
|---|---|
| Pesquisar e comparar assets pelos critérios deste plano | Modelar à mão uma moto realista de nível profissional |
| Escrever scripts de **Blender (Python)** e **Unity (C#)** para preparar, importar e validar os modelos | Comprar ou baixar por você (conta, pagamento e aceite de licença são seus) |
| Converter materiais para HDRP, criar LODs, colliders, prefabs e variantes de cor | Garantir sozinha a licença: você confere o texto da licença de cada asset |
| Escrever o briefing para um artista 3D contratado | Substituir o olho de artista para julgar se está "bonito" |
| Montar a cena de visualização para comparar os modelos sob a mesma luz | |
| Registrar licenças e créditos em `docs/licencas.md` | |

**Regra de ouro:** gaste mais dinheiro e tempo na **moto principal** e no **asfalto**. São o que mais define o visual no estilo Ride 6. Carros de tráfego, cenário e props podem ser mais simples.

---

## 2. Visão geral em 8 etapas

1. **A. Decidir** o caminho e o orçamento (Seção 3).
2. **B. Fechar a especificação técnica** dos assets (Seção 4).
3. **C. Curadoria:** a IA pesquisa e monta uma tabela de candidatos (Seção 7).
4. **D. Aquisição:** o humano baixa, compra ou contrata.
5. **E. Preparação no Blender:** limpeza, escala, pivôs, nomes, LODs.
6. **F. Importação no Unity:** materiais HDRP, prefabs, colliders, validação.
7. **G. Variantes e polimento:** cores, sujeira, luzes, desgaste.
8. **H. Documentação:** licenças, créditos e catálogo de assets.

> **Importante:** não espere os assets finais para começar. As Fases 0 a 5 do plano do jogo funcionam com modelos simples (placeholders). Troque pelos finais na Fase 6, usando *Prefab Variants* (Seção 12).

---

## 3. Os 4 caminhos para conseguir modelos 3D

| Caminho | Qualidade possível | Custo | Esforço seu | Quando usar |
|---|---|---|---|---|
| **1. Comprar/baixar pronto** | Média a muito alta | Grátis a médio | Baixo | **Caminho principal.** Carros, cenário e, se achar, a moto |
| **2. Contratar um artista 3D** | Alta a profissional | Mais alto | Médio (briefing e revisões) | **Moto principal** exclusiva e sem problema de licença de marca |
| **3. Modelar você mesmo (Blender)** | Depende de meses de prática | Grátis | Muito alto | Props simples, ajustes e kitbashing (montar a partir de peças) |
| **4. Geradores de 3D por IA** | Baixa a média | Assinaturas | Médio (muita limpeza) | Props de fundo e carros distantes; **não** para a moto principal |

**Recomendação (em ordem):**
1. Moto principal: comprar uma boa e bem separada em peças, **ou** contratar um artista.
2. Carros de tráfego: comprar 1 ou 2 pacotes de veículos coerentes entre si.
3. Cenário: pacotes + texturas gratuitas (CC0).
4. Geradores por IA: só para complementar, depois de testar a qualidade e conferir os termos de uso atuais.

**Notas sobre cada caminho:**
- *Caminho 1:* lojas e sites comuns: Unity Asset Store, Fab, TurboSquid, CGTrader, Sketchfab (só os com licença que permite uso comercial). **Preços e termos mudam**; a IA deve consultar as páginas atuais antes de recomendar.
- *Caminho 2:* plataformas de freelancers e portfólios de artistas (ex.: ArtStation, Fiverr, Upwork, grupos brasileiros de modelagem 3D). Use o briefing da Seção 11. Peça entrega **por etapas** (Seção 11).
- *Caminho 4:* modelos gerados costumam vir com malha bagunçada, textura "assada" (sem materiais separados), rodas fundidas no corpo e sem UV limpa. Precisam de retopologia manual. Verifique também **quem é dono do resultado** nos termos da ferramenta.

---

## 4. Especificação técnica dos assets (o "contrato")

Qualquer modelo, comprado ou encomendado, deve cumprir isto (ou ser ajustado no Blender até cumprir).

### 4.1 Regras gerais

- **Escala:** 1 unidade = 1 metro. Moto esportiva ≈ 2,05 m de comprimento; carro compacto ≈ 4,0 m.
- **Orientação:** frente do veículo = **+Z** no Unity; cima = +Y.
- **Pivô do objeto raiz:** no chão, no centro entre as rodas.
- **Formato:** `.fbx` (ou `.blend` + exportação para FBX).
- **Partes separadas** (isso é obrigatório para animar e simular): rodas, guidão, garfo, discos, luzes, espelhos.
- **Texturas PBR (HDRP):** Base Color, Normal, **Mask Map** (R = metálico, G = oclusão, B = máscara de detalhe, A = suavidade), Emissive. Resolução 2K (carros) e 4K (moto principal e asfalto).
- **Nomes:** prefixos `SM_` (malha), `M_` (material), `T_` (textura), `PF_` (prefab).
- **Sem logotipos protegidos** (Seção 9).

### 4.2 Moto principal

**Triângulos:** LOD0 60 mil a 120 mil · LOD1 ≈ 30 mil · LOD2 ≈ 10 mil · LOD3 ≈ 3 mil.

**Hierarquia esperada:**

```
Bike_Root                      (pivô no chão, entre as rodas)
├─ Body                        (carenagem, tanque, banco)
├─ Frame
├─ Steering                    (pivô no eixo da direção, com o ângulo de caster)
│  ├─ Handlebar
│  ├─ Fork                     (tubos que deslizam na suspensão)
│  ├─ Wheel_F                  (pivô no centro da roda)
│  ├─ Disc_F  / Caliper_F
│  └─ Headlight
├─ Swingarm
│  ├─ Wheel_R                  (pivô no centro da roda)
│  ├─ Disc_R  / Caliper_R
│  └─ Chain + Sprocket
├─ Engine + Exhaust
├─ Mirrors_L / Mirrors_R
├─ Lights: Taillight, Brakelight, Indicator_FL/FR/RL/RR
└─ Anchors (objetos vazios): Seat, Hand_L, Hand_R, Foot_L, Foot_R, Head
```

**Slots de material separados:** `Paint` (tinta), `Metal`, `Plastic`, `Rubber`, `Glass`, `Light`, `Carbon`.
**Medidas reais** (entre-eixos, raio da roda, altura do banco) devem bater com o `BikeConfig` da física.

### 4.3 Carros e veículos de tráfego

**Triângulos:** carro LOD0 15 mil a 40 mil · LOD1 ≈ 8 mil · LOD2 ≈ 3 mil · LOD3 ≈ 1 mil. Caminhão/ônibus LOD0 até 60 mil.

**Hierarquia esperada:**

```
Car_Root                       (pivô no chão, centro do veículo)
├─ Body                        (material Paint separado para trocar a cor)
├─ Wheel_FL / Wheel_FR         (pivô no centro; esterçam)
├─ Wheel_RL / Wheel_RR
├─ Lights: Head_L/R, Tail_L/R, Brake_L/R, Indicator_FL/FR/RL/RR
├─ Glass                       (vidro, material transparente)
└─ Collider (simples: caixa ou 2 caixas)
```

Precisamos de **variedade de silhueta:** hatch, sedã, SUV, picape, van, ônibus, caminhão. Cores e detalhes mudam por material, não por modelo novo.

### 4.4 Piloto e equipamentos

- Personagem **humanoide** (rig compatível com Unity Humanoid), separado em capacete, jaqueta, luvas, calça, botas.
- A posição de pilotar é feita por **IK** (Animation Rigging) nas âncoras da moto: mãos no guidão, pés nas pedaleiras, cabeça olhando na curva. **Não precisa** de animação pronta de pilotagem.
- Triângulos: 30 mil a 60 mil no LOD0.

### 4.5 Cenário e estrada

- **Asfalto:** textura PBR 4K tileável (+ mapa de detalhe) com variações (novo, gasto, remendado), marcas de pneu e manchas como *decals*.
- **Props:** guard-rail, postes, placas, barreiras, cones, árvores e arbustos com LOD e vento, prédios modulares.
- **Coerência:** escolha 1 ou 2 pacotes de cenário com o mesmo estilo. Misturar estilos muito diferentes estraga o visual.

---

## 5. Lista de compras priorizada (versão mínima jogável)

| Prioridade | Asset | Quantidade | Observações |
|---|---|---|---|
| 1 | **Moto esportiva** | 1 (depois mais 4) | Peças separadas, PBR, LODs. Mais importante do jogo |
| 2 | **Asfalto/estrada** | 1 a 2 materiais | Qualidade 4K + decals |
| 3 | **Carros de tráfego** | 6 a 8 modelos | Hatch, sedã, SUV, picape, van, ônibus, caminhão |
| 4 | **Cenário de rodovia** | 1 ou 2 pacotes | Guard-rail, postes, placas, vegetação |
| 5 | **Piloto + capacete** | 1 | Humanoid rig, peças separadas |
| 6 | **Céu HDRI e texturas** | vários | Poly Haven, ambientCG (CC0) |
| 7 | **Sons** | motor, vento, carros, UI | Freesound/Zapsplat ou pacote de som |

**Ordem recomendada de gasto:** 1 → 2 → 3 → 4 → 5 → 6 → 7.

---

## 6. Como avaliar um asset antes de comprar/baixar

A IA deve conferir cada candidato e preencher a tabela da Seção 7. O humano confere o que a IA não consegue ver (se parece bonito).

**Checklist técnico:**
- [ ] A página diz **compatível com Unity 6 e HDRP** (ou o formato FBX com texturas PBR para converter)?
- [ ] O preview mostra **wireframe** ou número de triângulos? Está dentro da faixa da Seção 4?
- [ ] Tem **LODs**?
- [ ] As **rodas, guidão, discos e luzes** são objetos separados? (Se for tudo uma peça só, descarte a moto.)
- [ ] Tem textura PBR (Normal, Metallic/Smoothness ou Mask)? Resolução?
- [ ] Os materiais estão separados por tipo (tinta, metal, borracha, vidro)?
- [ ] Interior ou cockpit (para câmera em primeira pessoa)?
- [ ] Escala e proporção realistas?
- [ ] **Licença:** uso comercial permitido? Atribuição obrigatória? Pode ser revendido dentro de um jogo?
- [ ] **Marcas reais** (logos e nomes) presentes? (Seção 9)
- [ ] Avaliações e data de atualização recentes?

**Teste de 10 minutos antes de comprar:** olhar todas as imagens de preview, o vídeo (se houver) e a lista de arquivos. Pesquisar o nome do asset em fóruns. Se o vendedor tiver outros assets, ver a qualidade deles.

**Pontuação (a IA calcula):** 0 a 5 em cada critério (técnica, estilo, licença, custo-benefício). Só recomendar os que passam de 3,5 e **sem reprovação** na licença.

---

## 7. Etapas detalhadas

### ETAPA A — Decisão e orçamento (1 dia)

**Humano:** defina quanto pode gastar e se aceita contratar um artista. Escolha 3 a 5 imagens de referência visual (capturas de tela suas).
**IA:** montar `docs/assets/decisao.md` com: caminho escolhido, orçamento por categoria, riscos e cronograma.

**Prompt:**
```
Leia PLANO_ASSETS_3D.md. Monte docs/assets/decisao.md com o caminho recomendado,
o orçamento por categoria que eu informar e os riscos. Pergunte no máximo 3 coisas
antes de montar, só o que for essencial (orçamento, estilo, prazo).
```

### ETAPA B — Especificação técnica (meio dia)

**IA:** transformar a Seção 4 em `docs/assets/especificacao.md` e ajustar às medidas do `BikeConfig` (entre-eixos, raio da roda). Gerar a **tabela de nomes de peças** esperada.

### ETAPA C — Curadoria (2 a 3 dias)

**IA (com acesso à internet):** para cada categoria da Seção 5, listar **5 a 10 candidatos**, conferir pelo checklist da Seção 6 e gerar `docs/assets/candidatos.md` com esta tabela:

| Categoria | Nome | Link | Preço | Triângulos | LODs | Peças separadas | PBR | Licença | Marcas reais? | Nota | Observações |
|---|---|---|---|---|---|---|---|---|---|---|---|

**Humano:** olhar os top 3 de cada categoria e escolher.

**Prompt:**
```
Faça a curadoria da categoria "<moto esportiva>" conforme a Seção 5, 6 e 7 do PLANO_ASSETS_3D.md.
Pesquise lojas atuais (preço e licença mudam: leia a página real, não confie na memória).
Gere a tabela em docs/assets/candidatos.md e recomende os 3 melhores com justificativa curta.
Não recomende nada com licença incerta.
```

### ETAPA D — Aquisição

**Humano:** compra ou baixa, aceita a licença, salva o **comprovante** em `docs/assets/licencas/` e coloca os arquivos em `Assets/ThirdParty/<NomeDoPacote>/`. Se for contratar, usar a Seção 11.
**IA:** registrar cada asset em `docs/licencas.md` (nome, autor, link, licença, data, onde foi usado, exigência de crédito).

### ETAPA E — Preparação no Blender (por modelo)

**IA** escreve scripts de Blender (Python) para:
1. Conferir escala (1 unidade = 1 m) e aplicar transformações (`Ctrl+A`).
2. Renomear partes pelos nomes da Seção 4.
3. Posicionar pivôs: rodas no centro, direção no eixo certo, raiz no chão.
4. Separar partes que vieram juntas (quando possível).
5. Gerar **LODs** (modificador *Decimate*) quando o asset não tem.
6. Remover geometria interna invisível e duplicatas.
7. Exportar FBX.

Exemplo de partida (a IA deve adaptar e testar):

```python
import bpy

# 1) aplicar rotação e escala em todas as malhas
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH':
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

# 2) criar um LOD simplificado por cópia + Decimate
def make_lod(obj, ratio, suffix):
    dup = obj.copy()
    dup.data = obj.data.copy()
    dup.name = f"{obj.name}_{suffix}"
    bpy.context.collection.objects.link(dup)
    mod = dup.modifiers.new("Decimate", 'DECIMATE')
    mod.ratio = ratio
    return dup

# 3) exportar FBX (conferir a orientação no Unity: frente = +Z)
bpy.ops.export_scene.fbx(
    filepath="//export/bike.fbx",
    apply_scale_options='FBX_SCALE_ALL',
    use_mesh_modifiers=True,
    bake_space_transform=True,
)
```

> Se o humano não souber usar o Blender, a IA escreve o passo a passo com imagens/atalhos, ou o humano contrata uma "limpeza e preparação" do modelo (barato) com um freelancer.

### ETAPA F — Importação no Unity (por modelo)

**IA** cria **Editor scripts** em `Assets/_Project/Scripts/Editor/`:

1. `AssetImporterTool` (`Tools/Assets/Importar Veículo`):
   - Ajusta as configurações de importação do FBX (escala, normais, tangentes, *read/write* desligado).
   - **Converte materiais** para `HDRP/Lit` (Mask Map correto, normal map marcado como *Normal map*).
   - Cria o **prefab** com a hierarquia da Seção 4, `LODGroup`, colliders simples e âncoras.
2. `VehicleSetup` (`Tools/Assets/Montar Moto` e `Montar Carro`):
   - Liga as rodas ao script de física (`BikeController`/`TrafficVehicle`).
   - Cria a variante de material de tinta para trocar cores.
3. `AssetValidator` (`Tools/Assets/Validar`): confere escala, triângulos por LOD, nomes, pivôs, texturas faltando, shaders rosa, materiais duplicados e escreve `docs/assets/validacao.md`.
4. Cena `Test_AssetViewer` (gerada por script): mesmo asset sob 3 luzes (meio-dia, pôr do sol, noite), com mesa giratória e modo wireframe, para o humano comparar candidatos.

**Aceite da etapa:** o veículo aparece em `Test_AssetViewer`, sem material rosa, rodas girando, direção esterçando, suspensão movendo, 0 erros no validador.

### ETAPA G — Variantes e polimento

- **Cores:** variantes de tinta por *Material Property Block* ou *Prefab Variants* (carros: 8 a 12 cores comuns, com pesos de frequência).
- **Desgaste e sujeira:** máscaras de sujeira e poeira por veículo (leve, médio, sujo).
- **Luzes:** emissivos para faróis, lanternas, freio e setas, controlados por código (ligam e apagam).
- **Calibração de materiais no HDRP:** tinta com *clear coat*, metal com reflexo correto, borracha fosca, vidro com reflexo e leve transparência.
- **Mesma exposição:** todas as peças devem parecer do mesmo jogo sob a mesma luz. A IA compara no `Test_AssetViewer` e ajusta.

### ETAPA H — Documentação final

A IA gera:
- `docs/licencas.md` — lista completa (nome, autor, licença, link, onde usado, crédito).
- `docs/assets/catalogo.md` — catálogo com miniatura, triângulos e prefab de cada asset.
- Tela de **créditos** do jogo com tudo que exige atribuição.

---

## 8. Scripts que a IA deve entregar (resumo)

| Ferramenta | Script | Função |
|---|---|---|
| Blender | `prep_vehicle.py` | Escala, nomes, pivôs, limpeza, LODs, exportação |
| Blender | `batch_export.py` | Processa vários modelos de uma pasta |
| Unity | `AssetImporterTool` | Importa FBX, converte para HDRP, cria prefab |
| Unity | `VehicleSetup` | Liga rodas, luzes, âncoras e scripts de física |
| Unity | `AssetValidator` | Valida regras e gera relatório |
| Unity | `Test_AssetViewer` | Cena de comparação sob várias luzes |
| Unity | `PaintVariantTool` | Gera variantes de cor |

---

## 9. Licenças e marcas (importante)

> A IA não é advogada. Estas são boas práticas; para lançar na Steam, vale uma conferência profissional.

- Leia a **licença real** de cada asset, sem confiar só no resumo da loja. Procure: uso comercial, uso em jogos, revenda, modificação e atribuição.
- Licenças tipo **CC0** não exigem crédito. **CC-BY** exige crédito. **CC-NC** (não comercial) **não serve** se você pretende vender.
- Modelos de motos e carros de **marcas reais** (logos, nomes, desenhos reconhecíveis) podem ser vendidos "para uso editorial/pessoal" e ter risco se usados num jogo comercial. Para lançar, prefira modelos **genéricos/fictícios** ou remova logos e nomes.
- **Nunca** extraia modelos, sons ou texturas de outros jogos (TrackDayR, Ride etc.).
- Se usar modelos gerados por IA, leia os termos da ferramenta sobre uso comercial **e guarde um registro** de como foram feitos.
- Guarde **prints dos termos** na data da compra em `docs/assets/licencas/`.

---

## 10. Direção de arte (o "look" do jogo)

Antes de escolher assets, o humano e a IA definem o visual para que tudo combine. A IA gera `docs/assets/look.md` com:

- **Referências** (suas capturas de tela de Ride/TrackDayR): luz, cores, saturação, contraste.
- **Hora do dia padrão:** sol baixo (fim de tarde) costuma ficar muito bonito.
- **Paleta:** cores das motos e dos carros de tráfego (evitar tudo muito saturado).
- **Regras de coerência:** mesma exposição, mesmo nível de sujeira e mesma escala de textura.
- **Itens que mais pesam:** reflexos na tinta, asfalto detalhado, sombras longas, vegetação viva.

---

## 11. Modelo de briefing para contratar um artista 3D (moto principal)

```
Projeto: jogo de moto para PC (Unity 6, HDRP), visual realista.
Entrega: 1 moto esportiva genérica (sem marcas reais), inspirada em esportivas ~600 cc.

Requisitos técnicos:
- Escala real (1 u = 1 m), frente = +Z, pivô no chão entre as rodas.
- LOD0 60–120 mil triângulos; LOD1 ~30 mil; LOD2 ~10 mil; LOD3 ~3 mil.
- Peças separadas: carenagem, tanque, banco, quadro, guidão, garfo, roda dianteira,
  roda traseira, discos, pinças, balança, corrente, escape, espelhos, farol, lanterna, setas.
- Pivôs: rodas no centro; direção no eixo do caster.
- Texturas PBR 4K: Base Color, Normal, Mask Map (R metálico, G oclusão, B detalhe, A suavidade), Emissive.
- UVs limpas, sem sobreposição. Slots de material: Paint, Metal, Plastic, Rubber, Glass, Light, Carbon.
- Formatos: .fbx + .blend + texturas separadas.
- Âncoras vazias: Seat, Hand_L, Hand_R, Foot_L, Foot_R, Head.

Direitos: cessão total de uso comercial no jogo, sem logos ou marcas de terceiros.
Referências: <imagens suas>.
Entrega por etapas: 1) blockout (proporções) 2) modelo final sem textura 3) texturas e materiais 4) LODs e ajustes.
Cada etapa é revisada por mim antes de liberar o pagamento da seguinte.
```

**Dicas para contratar:** peça portfólio com **motos ou veículos** (não só personagens), combine pagamento em etapas, deixe os direitos por escrito e peça os arquivos-fonte.

---

## 12. Plano B e placeholders (não travar o projeto)

- **Placeholders:** use veículos simples (gratuitos ou gerados por script) nas Fases 0 a 5. Ao receber os assets finais, a IA troca usando **Prefab Variants** e mantém as mesmas âncoras e nomes, então nada quebra.
- **Se o orçamento for pequeno:** comprar só a moto e 3 a 4 carros; usar texturas CC0 para a estrada; reaproveitar modelos mudando cor e escala sutil.
- **Se não achar a moto ideal:** contratar só a moto (Caminho 2) e usar pacotes prontos para o resto.
- **Se o visual ficar aquém do esperado:** primeiro melhorar **luz e exposição** e o **asfalto**, depois a moto, e só então os carros.

---

## 13. Checklist final de assets

- [ ] Todos os modelos cumprem a Seção 4 e passam no `AssetValidator`
- [ ] Moto principal com peças separadas, LODs e âncoras do piloto
- [ ] Pelo menos 6 tipos de veículo de tráfego, com variação de cor
- [ ] Asfalto, cenário e céu definidos e coerentes entre si
- [ ] Piloto com IK funcionando na moto
- [ ] Nenhum material rosa, nenhum modelo com escala errada
- [ ] `docs/licencas.md`, `docs/assets/catalogo.md` e a tela de créditos prontos
- [ ] Nenhuma marca real nem conteúdo extraído de outros jogos
- [ ] Capturas de tela aprovadas pelo humano frente às referências

---

## 14. Prompt inicial para a IA (colar uma vez)

```
Você é a curadora e engenheira técnica de assets 3D do meu jogo de moto (Unity 6, HDRP).
Leia PLANO_ASSETS_3D.md e PLANO_JOGO_MOTO_TRANSITO.md inteiros.
Você não vai modelar a moto: você vai pesquisar, comparar, preparar (Blender/Unity por script),
validar e documentar os assets. Pesquise preço e licença nas páginas atuais.
Comece pela ETAPA A: faça no máximo 3 perguntas essenciais e depois gere docs/assets/decisao.md.
Quando precisar de algo que só eu posso fazer (comprar, baixar, aceitar licença), liste em docs/bloqueios.md.
```
