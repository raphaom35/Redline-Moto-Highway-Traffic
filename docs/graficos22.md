# Redline 22 • revisão gráfica e viária de 23/12/2026

[Como testar](../COMO_TESTAR.md) · [Vias e fontes](sao-paulo.md#referências-consultadas-em-23122026) · [Situação](situacao.md)

## Comparações

O ponto de partida foi a pasta de trabalho já com a [primeira revisão](revisao-grafica-2026-12-23.md). As imagens mostram o ganho adicional desta etapa. O tratamento de contato com a guia e parte do acabamento já estavam presentes antes das capturas. Compare o sombreamento da moto, a tampa do motor, a frente do carro, as juntas do asfalto, as copas e o fechamento além da faixa de pedestres.

| Cena | Base | Revisão |
|---|---|---|
| Raio 600 Polar | [Antes](graf-antes-raio.png) | [Depois](graf-depois-raio.png) |
| Raio 600 Fogo | [Antes](graf-antes-fogo.png) | [Depois](graf-depois-fogo.png) |
| Brisa GT dianteira | [Antes](graf-antes-brisa.png) | [Depois](graf-depois-brisa.png) |
| Brisa GT traseira | [Antes](graf-antes-traseira.png) | [Depois](graf-depois-traseira.png) |
| Faria Lima, Sol alto | [Antes](graf-antes-rua.png) | [Depois](graf-depois-rua.png) |
| Noite com chuva | [Antes](graf-antes-chuva.png) | [Depois](graf-depois-chuva.png) |
| Acelerando, 53 km/h | [Antes](graf-antes-pista.png) | [Depois](graf-depois-pista.png) |
| Baixo, mesmo ponto | [Antes](graf-antes-baixo.png) | [Depois](graf-depois-baixo.png) |
| Fim da Alameda Santos | [Antes](graf-antes-borda.png) | [Depois](graf-depois-borda.png) |
| Guia da Faria Lima | [Antes](graf-antes-guia.png) | [Depois](graf-depois-guia.png) |
| GPS para Cidade Jardim | [Antes](graf-antes-mapa.png) | [Depois](graf-depois-mapa.png) |

![Faria Lima à noite com chuva](graf-depois-chuva.png)

Cópias públicas locais sem Elva. Janela do Chrome de 1200 × 760, Alto e 60% de trânsito, exceto Baixo e contatos com a borda e a guia, estes com 0%. Mesmo enquadramento por par, sem trocar a lente. Faria Lima em t=6 s para os quadros parados. Em movimento, W por 228 passos de 1/120 s. Borda em (101, 679) e guia em (1228, 160) com direção de 0,45 rad. Estúdio nos ângulos iniciais ou ângulo/elevação de −0,93/0,35 para Fogo e 0,76/0,36 para a traseira do Brisa. O mapa conserva o destino pelo nome, cuja posição mudou.

[Estúdio em cinco ângulos](graf-estudio.png) com Polar, Fogo e pintura verde personalizada. [Ambientes na mesma posição](graf-climas.png) em Sol alto, Fim de tarde, Noite, Chuva, Noite com chuva e Dinâmico em 6, 30, 52 e 90 s. As pranchas são amostras do renderizador. A cena procedural pode variar entre inicializações.

## O que mudou

- **src/raio.js, atelier.js, world.js**. Mangueira no garfo, disco, tampa do motor, pedaleira, ajuste de corrente, detalhes no tanque e nas ponteiras, sombra sob as rodas no estúdio. Vela, Fera, Serra e Brasa ganharam peças específicas e mantêm a estrutura simplificada.
- **src/avenida.js e world.js**. Faróis, entradas de ar, espelhos e freios do Brisa GT. Cabine, iluminação, teto e ventilação na frota. Na cópia pública o Brisa usa 31.528 triângulos de perto e 13.096 de longe. O recurso privado continua separado.
- **src/jardins.js, cidade.js, walk.js, paulista.js**. Calçadas com rampas e piso tátil, fachadas com recuo, vitrines, marquises, mobiliário, vegetação e pedestres. Obras e sinalização nos finais. Desembarque junto ao passeio da Vila Aurora. Guias comuns reduzem a velocidade sem derrubar o piloto. Permanecem os impactos contra veículos e proteções estruturais.
- **src/route.js e world.js**. Juntas, desgaste, película irregular de água, iluminação noturna e chuva. Reflexo planar desligado dentro do túnel costeiro e sob a cobertura da Nove de Julho.
- **index.html, src/atlas.js, dispatch.js, jk.js, jardins.js e pinheiros.js**. Ordem das transversais corrigida, ponte deslocada, tráfego e pontos do GPS atualizados. A Cidade Jardim fica a 130 m e a JK a 350 m da largada. A Av. Brasil continua um atalho fictício. [Tabela por trecho](sao-paulo.md#referências-consultadas-em-23122026).

| Qualidade | Limite de escala de pixels | Sombra solar | Reflexo molhado, escala e alcance | Detalhes urbanos | Brisa próximo até |
|---|---:|---:|---|---:|---:|
| Baixo | 0,72 | desligada | desligado | 38 m | 22 m |
| Médio | 0,9 | 1024 | 29%, 80 m | 58 m | 34 m |
| Alto | 1,5 | 1536 | 40%, 128 m | 87 m | 48 m |
| Ultra | 2 | 2048 | 70%, 225 m | 135 m | 60 m |

A escala respeita o dispositivo. A textura de reflexo tem teto de 1440 × 810. O raio dos lotes entra no cálculo dos detalhes, que permanecem visíveis mais 14 m ao se afastar. O Brisa recupera a versão próxima 9 m antes do limite na aproximação. Materiais PBR continuam em todos os níveis.

## Desempenho medido

Windows, GeForce RTX 4060, driver 32.0.16.1724, Chrome 159.0.8154.113 sem interface, ANGLE Direct3D 11. VisualWeb.ps1, Brisa público, Alto, 1920 × 1080 reais, trânsito 60%, Faria Lima acelerando por 48 m no sol e 32 m na chuva. Três séries por ambiente com 30 quadros de aquecimento e 180 cronometrados. Inclui física, HUD a cada quatro quadros, renderização e leitura de um pixel. Mediana das três taxas e dos três P95. P95 é o tempo dentro do qual terminaram 95% dos quadros.

| Comparação sequencial | Antes, FPS / P95 ms | Depois, FPS / P95 ms | Variação FPS |
|---|---|---|---|
| Sol alto | 147,1 / 8,3 | 145,0 / 7,9 | −1,4% |
| Noite com chuva | 77,0 / 16,9 | 86,5 / 15,0 | +12,3% |

Séries após ajuste em FPS / ms no sol 110,6 / 8,4 · 145 / 7,9 · 148,2 / 7,8. Na chuva 92,3 / 12,6 · 86,5 / 15 · 68,3 / 19,1. No último quadro, 381 → 384 chamadas de desenho, 601.588 → 573.044 triângulos e 47 → 30 texturas reportadas pelo Three.js. A memória de vídeo em bytes não foi medida.

**Variação entre execuções.** A primeira base isolada deu 168,3 / 6,8 e 99,6 / 11. Uma revisão intermediária caiu a 134,9 / 8 e 81,2 / 13,9. Reduzi a resolução das sombras em Alto, o trabalho de reflexos, o custo dos pedestres e a distância dos pequenos detalhes. A primeira repetição ajustada marcou 147,3 / 7,9 e 85 / 13,5. A perda frente à primeira base isolada ainda excederia 10%. Por isso repeti base e revisão em sequência, sem outro teste gráfico simultâneo, com os resultados da tabela. A carga externa do computador não foi controlada. Os dados não garantem ganho em toda sessão.

**VoltaWeb.ps1 -Continuo**, instalação local, 1184 × 665, Alto, 30% de trânsito. Uma volta por condição. O piloto automático usa relatórios simulados do controle, sem reposicionar a moto durante o percurso. Mede HUD, renderização e leitura de pixel a cada quatro passos, excluindo a física. O percurso antigo era menor e não permite comparação direta.

| Ambiente | Metros | Tempo simulado | Quadros | FPS de renderização | P95 ms |
|---|---:|---:|---:|---:|---:|
| Sol alto | 1531 | 181 s | 5423 | 143,7 | 9,1 |
| Noite com chuva | 1528 | 181 s | 5444 | 84,5 | 15,2 |

As medições precederam o último corte de reflexos dentro dos túneis, que não fazem parte dos percursos acima. A comparação curta também precedeu o ajuste da linha do mapa e do desembarque. O jogo em tela pode ter limites de sincronização diferentes.

**Frota a 100%** na revisão empacotada, com o mesmo protocolo curto em 1080p. VisualWeb.ps1 -Lotado registrou medianas de 137,8 FPS / 8,3 ms no sol e 86 FPS / 13,5 ms à noite com chuva. No último quadro havia 410 chamadas de desenho e 606.316 triângulos. Rodada separada, sujeita à mesma variação de carga.

## Validação

No PowerShell da raiz, execute por exemplo `powershell -NoProfile -ExecutionPolicy RemoteSigned -File Unreal/Tests/BordasWeb.ps1`. Substitua o nome da suíte para os demais ensaios.

- **PacoteWeb.ps1** terminou com PACOTE OK. As onze suítes no ZIP extraído passaram no Chrome. Bordas, Volta, Faixa, JK, Atelier, Entrada, Jardins, Courier, Bike, Traffic e Light. A cópia distribuída tem 10.911.910 bytes. A malha local foi substituída por um marcador nulo, sem GLB. SHA-256 `2984300C89F51222EFBE72A96EF6D8E340B7B4381231E4D510EB0AD476C387D7`.
- **BordasWeb** testou 56 aproximações a 4 e 23 m/s com W e pacotes simulados de controle, sol e chuva. Após uma falha inicial no desembarque, o piloto conseguiu caminhar na Vila Aurora, subir a rampa da ponte e voltar à moto. Verificados os eixos dos Jardins em ambos os sentidos a intervalos de até 1 m, incluindo canteiro e ponte. Foram renderizadas as cinco motos, três escolhas de pintura, quatro qualidades, câmeras e seis ambientes. As densidades 0/30/60/100% produziram 0/24/47/77 carros. Orla, Centro, Túnel e Serra passaram no teste de abertura. Sem erro WebGL ou recurso HTTP detectado nesse teste.
- **PaulistaWeb, ExploreWeb, RiverWeb e CurvasWeb** passaram em ensaios locais. Incluem quatro tipos de barreira, quarteirões, 27 destinos, pontes e conversões. **ImpactoWeb** confirmou colisão com carro e animação da queda no seco e na chuva. **EntradaWeb** fez 24 curvas com aproximações a 15, 30 e 50 km/h. **BikeWeb** verificou luz de freio, articulações, grau, RL e retorno ao solo. O primeiro piloto da volta ampliada colidiu na curva final. Ajustei a linha de entrada e a velocidade do piloto de teste, sem alterar a resposta do jogador. As repetições completaram os quatro pontos.
- **Limites.** A geometria original ainda é estilizada. As quatro motos secundárias têm menos detalhes que a Raio. Não houve inspeção manual de cada transição de detalhe, reflexo, cobertura, sentido real de tráfego ou trecho distante. Controle físico, Bluetooth, USB e Edge não foram retestados nesta revisão. Os ensaios usaram perfis temporários, sem operar no progresso real do jogador.

**Próxima melhoria recomendada** no [plano da versão 23](../PROXIMO_PEDIDO.md) é medir os piores quadros da volta na chuva e ampliar o trânsito transversal da Brasil com fases independentes. Depois, testar uma segunda volta pela ponte Cidade Jardim.
