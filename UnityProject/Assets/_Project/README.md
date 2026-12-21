# RideTraffic — Unity HDRP

Projeto Unity 6.7 LTS (`6000.6.12f1`) com HDRP `17.6.0` fixado no Package Manager.

## Abrir

No Unity Hub, use **Add > Add project from disk** e selecione esta pasta (`UnityProject`). Instale a versão `6000.6.12f1` do Editor com Windows Build Support. Na primeira abertura, o Unity Package Manager baixa/restaura HDRP e suas dependências. Abra `Window > Rendering > HDRP Wizard` e execute as correções recomendadas para configurar o pipeline no projeto.

## Pastas

- `Assets/_Project/Scripts`: código de gameplay.
- `Assets/_Project/Editor`: ferramentas de setup reproduzíveis no Editor.
- `Assets/_Project/Scenes`: cenas do jogo e de teste.
- `Assets/_Project/Configs`: configurações de gameplay.
- `Assets/ThirdParty`: assets externos com créditos/licenças separados.

O Editor Unity não está instalado na máquina de autoria desta entrega; a restauração do HDRP, a criação do asset de pipeline e a validação de abertura precisam ocorrer na primeira abertura pelo Unity Hub.
