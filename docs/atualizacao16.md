# Atualização 16 • Pátio Aurora e Centro

[Abrir Vila Aurora](../index.html#aurora) · [Mapa](v16-3.png) · [Posto](v16-0.png) · [Chuva à noite](v16-4.png) · [Calçada](v16-1.png) · [Centro](v16-2.png)

O mapa do navegador agora tem 18 destinos e 35 vias e áreas. A expansão é original e fictícia. O Pátio Aurora liga a Alameda das Artes à Avenida Horizonte. Há vagas demarcadas, um posto, uma oficina e uma faixa de pedestres. A Viela do Sol liga a Av. União à Rua da Estação. O Circuito Centro conecta três saídas a oeste da Paulista. São cerca de 1,87 km novos em planta, total aproximado de 25,1 km.

No GPS, escolha Posto Aurora ou Oficina 16. Pare no quadrado verde ou laranja e solte R2 por dois segundos. O atendimento é automático e gratuito. A condição diminui com distância, patinagem e impactos de pouso. Abaixo de 40% a potência começa a diminuir. Com o tanque vazio, restam 36% da força de motor antes do ajuste por desgaste. Cada passeio reinicia os dois indicadores e preserva o progresso da garagem.

As duas calçadas entre a Rua do Mercado e a Av. das Oficinas, junto à Av. União e à Rua da Estação, permitem caminhar. Dez figurantes percorrem trajetos fixos, sem colisão ou reação ao piloto. As fachadas simulam reflexos do horizonte e janelas iluminadas. O cenário, os personagens e os materiais novos foram feitos em código no projeto, sem novos assets externos.

## Aceleração

SprintWeb.ps1 no Chrome, Raio 600 padrão, plano na Marginal Tietê, trânsito zero, câmbio automático, TC ligado, passo de 1/120 s, entrada simulada de R2 em relatório Bluetooth. Cada célula mostra segundos antes → depois. Testes de simulação sem certificação de equivalência a uma moto real.

| R2 | 0–60 seco | 40–80 seco | 0–60 chuva | 40–80 chuva |
|---|---|---|---|---|
| 25% | 23,56 → 13,47 | 26,36 → 10,87 | 23,56 → 13,47 | 26,37 → 10,89 |
| 50% | 5,98 → 5,03 | 4,02 → 3,30 | 5,98 → 5,04 | 4,02 → 3,32 |
| 100% | 2,13 → 2,12 | 1,33 → 1,32 | 3,23 → 3,22 | 2,28 → 2,28 |

A abertura é progressiva sob inclinação e na chuva. O teste compara a primeira resposta a 50% com inclinações de 0 e 0,48 radiano. O código C++ acompanha a curva e a modulação em função da inclinação. O novo trecho e os serviços estão no navegador. Falta validar a sensação em curvas com DualSense físico e o projeto no Unreal Editor.

ExploreWeb.ps1 testa os destinos, conexões, serviços e passeio a pé. Os ensaios automatizados de percurso usam velocidade controlada e verificam trechos separadamente. O próximo passo é medir saídas de curvas em trajetos contínuos e ampliar o comportamento do trânsito e dos pedestres.
