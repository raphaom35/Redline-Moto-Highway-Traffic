# Fase 1 — Protótipo jogável de navegador

## Entrega

Foi criado `index.html`, um jogo autocontido em Canvas 2D que abre diretamente no navegador. A cena tem rodovia de três faixas, cenário de fim de tarde, moto provisória, carros de tráfego, câmera chase/capacete/cockpit, HUD de velocidade/RPM/marcha/inclinação/FPS, pontuação de quase colisão e reinício depois de colisão.

## Controles

- Teclado: W/↑ acelera; S/↓ freia; A/D ou ←/→ direciona; Espaço freia atrás; C troca a câmera; R reinicia.
- Gamepad: analógico esquerdo direciona; gatilho direito acelera; gatilho esquerdo freia; botão inferior aciona freio traseiro.

## Checklist de aceite adaptado

- [x] Arquivo executável localmente sem dependências externas.
- [x] Moto controlável por teclado e leitura de gamepad via API do navegador.
- [x] Três vistas de câmera e HUD mínimo.
- [x] Tráfego e cenário desenhados em tempo real.
- [ ] Cena Unity HDRP, Input System, Cinemachine e compilação Unity: bloqueado pela ausência de projeto/engine, registrado em `docs/bloqueios.md`.
- [ ] Validação de 60+ FPS e teste jogado pelo usuário: requer abrir e jogar no computador do usuário.

## Limites desta entrega

Esta versão é um protótipo 2D com perspectiva desenhada, não um jogo 3D fotorrealista. A física é simplificada e não implementa rodas por raycast, Pacejka, suspensão, equilíbrio físico, câmbio manual, ABS, controle de tração, suporte nativo DualSense/DualShock, áudio ou conteúdo de fases posteriores. O jogo não foi validado em Unity nem medido em hardware do usuário. Não há assets de terceiros incorporados.

## Como abrir

Abra `index.html` no Edge, Chrome ou Firefox. Nenhum servidor local é necessário. Teste os controles acima e reporte sensação de direção, dificuldade e eventuais falhas para orientar a próxima iteração.
