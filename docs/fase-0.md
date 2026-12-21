# Fase 0 — Auditoria e preparação

## Arquitetura encontrada

O repositório ainda não contém um projeto de engine. Há documentos de especificação, um kit de tráfego com três mapas PBR de asfalto, um preset JSON de tráfego e um script Python para Blender. Não foram encontrados `Assets/`, `Packages/`, cenas Unity, assemblies ou código de gameplay. `git` está disponível; Unity, Unity Hub e Blender não foram encontrados nos comandos disponíveis nesta sessão.

O plano mestre define Unity 6 LTS com HDRP, C#, Input System e Splines. O prompt Unreal é uma alternativa documental e conflita com essa decisão fixa; para esta implementação, prevalece o plano mestre. A especificação de controles acrescenta metas para DualShock 4/DualSense em Windows e Android, mas não existe ainda uma camada de input à qual integrar esses recursos.

## Plano de integração

1. Após a preparação do projeto Unity HDRP, auditar a versão efetiva da engine e dos pacotes, as plataformas configuradas e a estrutura criada pelo Editor.
2. Na Fase 1, adicionar um setup de editor reproduzível para `Test_Flat`, um veículo provisório com Rigidbody, controles de teclado/gamepad, câmeras e HUD de depuração.
3. Manter input, telemetria e feedback do controle desacoplados. Só selecionar APIs ou dependências de feedback avançado depois de verificar o que a versão e a plataforma efetivamente oferecem.
4. Usar os assets fornecidos no kit quando adequados e documentar origem/licença antes de incorporar material externo.

## Checklist da Fase 0

- [ ] Projeto Unity 6 LTS HDRP criado e abrindo no Editor.
- [ ] Pacotes e configurações da Fase 0 instalados/configurados.
- [x] Conteúdo existente auditado sem mover nem apagar arquivos.
- [ ] Cena vazia abre e roda no Editor.
- [ ] Testes iniciais executam.
- [ ] Commit inicial.

## Resultado

A estrutura-base do projeto foi criada em `UnityProject/`, com versão do Editor e HDRP fixadas. O ambiente encontrado é Windows Server 2019 build 17763, abaixo do mínimo publicado para Unity 6.7 (Windows 10 21H1/build 19043). O Hub legado foi baixado e iniciado, mas a instalação não foi confirmada; nenhum código Unity foi compilado.

## Próxima etapa

Concluir a instalação/validação do Unity `6000.6.12f1` em um sistema suportado (ou validar explicitamente a configuração não suportada no Server 2019), restaurar HDRP e executar o HDRP Wizard. Depois disso, validar a cena vazia e então avançar à Fase 1.
