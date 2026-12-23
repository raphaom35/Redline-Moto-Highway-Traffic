# Redline 17 • Alameda Central

[Iniciar no Centro](../index.html#motors) · [Fachada](v17-0.png) · [Escolha da moto](v17-1.png) · [Travessia](v17-2.png) · [GPS](v17-3.png)

## Como jogar

O novo início fica 40 metros antes do ponto de compra. Pare no retângulo laranja de Redline Motors e pressione Enter ou X no controle padrão. Use ← e → para escolher entre cinco modelos com prévia 3D. Pressione Enter ou X para pilotar uma moto da garagem. Para uma nova, confirme o preço no segundo toque. Esc ou círculo cancela. O jogo pausa durante a escolha. O saldo e as motos são os mesmos da garagem. Nenhum crédito real é usado.

O Centro ganhou uma via paralela de 440 m e três ligações de 230 m. O mapa fictício passa a cerca de 26,2 km de eixos, 37 vias e áreas e 20 destinos GPS. A arquitetura, iluminação da loja, sinalização e personagens são originais, gerados em código com os recursos já distribuídos pelo projeto.

Na Rua da Estação, dois pedestres alternam o sentido de travessia. Os carros da praça aguardam nos dois sentidos. A travessia só começa com a faixa livre. Existe frenagem assistida na aproximação longitudinal da moto. Os outros dez figurantes mantêm trajetos de calçada. Os carros seguem percursos definidos e reduzem a velocidade nas conversões da praça com chuva. Ainda não há pedestres reagindo a todas as aproximações diagonais nem circulação autônoma por toda a rede.

## Direção e quedas

A resposta do analógico varia suavemente com a velocidade. A assistência de alinhamento diminui quando o guidão está virado e fica desligada dentro da praça. Ao levantar a moto na saída da curva, a abertura do acelerador responde mais rapidamente. O núcleo C++ acompanha essas mudanças de direção. O conteúdo da Alameda, a concessionária e a travessia ficam na versão web. Sem teste desta etapa no Unreal Editor ou em controle físico.

Durante quedas, os contatos da moto e do piloto usam o ângulo e a altura dos carros. A velocidade relativa considera a direção do outro veículo. Foram removidas as barreiras laterais invisíveis de largura fixa nas quedas urbanas. O cenário completo ainda não tem colisores por fachada.

## Testes reproduzíveis

Execute Unreal/Tests/CentralWeb.ps1 com o Chrome. O teste usa um perfil isolado, simula relatórios Bluetooth e verifica compra com saldo insuficiente, confirmação, persistência, cobrança única, contato com veículo transversal e três minutos de tráfego na praça. O percurso de 2.847 m sai da Alameda Central, passa pela Paulista e pelo Pátio Aurora e termina no Tietê, sem reiniciar. Ele usa 8 m/s controlados e trânsito zero para isolar as conversões, com piso seco e molhado.

No teste separado de retomada, o R2 passa de 18% para 66% e o analógico volta ao centro. Em 1,5 s a velocidade passa de 33,8 para 59,7 km/h no seco e de 33,7 para 58,1 km/h no molhado. São valores do simulador.

## Comparação com a versão 16

ExploreWeb.ps1 nas duas versões em sequência, Chrome headless via ANGLE D3D11, GeForce RTX 4060, 1184 × 665, trânsito a 100%, 12 quadros de aquecimento e 120 medidos por partida. O P95 indica o tempo abaixo do qual ficaram 95% dos quadros. Uma amostra por versão, sujeita a variação da máquina. Os números não indicam uma mudança conclusiva de desempenho.

| Partida | FPS 16 | FPS 17 | P95 16 em ms | P95 17 em ms |
|---|---:|---:|---:|---:|
| Paulista | 116,2 | 115,6 | 10,8 | 11,0 |
| Ibirapuera | 232,6 | 235,1 | 5,4 | 5,1 |
| Pinheiros | 217,4 | 216,8 | 5,4 | 5,2 |
| Tietê | 240,4 | 231,9 | 4,8 | 5,0 |
| Vila Aurora | 201,4 | 197,3 | 5,8 | 5,9 |

A próxima prioridade é permitir aos carros escolher caminhos entre bairros, avaliar conflitos de passagem em cruzamentos e testar o passeio completo com tráfego.
