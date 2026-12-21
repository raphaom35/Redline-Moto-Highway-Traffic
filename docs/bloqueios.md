# Bloqueios

## Fase 0 — Unity Editor não instalado/validado no Windows Server 2019

**O que foi verificado:** o sistema desta máquina é Windows Server 2019 Standard, build 17763. `UnityProject/` contém a estrutura inicial, `ProjectVersion.txt` aponta para `6000.6.12f1` e `Packages/manifest.json` fixa HDRP `17.6.0`. O Hub e o Editor não estão instalados.

**Erro exato:** não houve erro de compilação; não há executável Unity instalado para abrir ou compilar `UnityProject/`. A tentativa inicial com o link antigo do instalador retornou HTTP 404. O instalador legado oficial do Hub (3.19.5) foi baixado e iniciado, porém o processo continua sem janela identificável e não foi possível confirmar a conclusão; `Unity Hub.exe` e `Unity.exe` não existem nos caminhos padrão verificados.

**Compatibilidade:** os requisitos oficiais atuais do Unity 6.7 listam Windows 10 21H1 (build 19043) ou mais recente para o Editor; o Server 2019 desta máquina está no build 17763 e não aparece como configuração suportada. O Unity Hub atual também exige Windows 10 21H1 ou mais novo. O Hub 3.19.5 é a versão legada indicada pela Unity para Windows 10 20H2 e anteriores, mas a documentação não confirma Windows Server 2019 nem compatibilidade dele com Unity 6.7.

**Necessário para concluir a preparação:** usar uma máquina/VM com Windows 10 21H1+ ou Windows 11 para instalar Unity `6000.6.12f1` com Windows Build Support, abrir `UnityProject/`, restaurar HDRP e executar o HDRP Wizard; ou validar manualmente se o Editor 6.7 funciona neste Server 2019, assumindo a configuração não suportada. Até isso ocorrer, não é seguro afirmar compilação ou avançar a fase Unity como testada. Blender é opcional para a Fase 1.
