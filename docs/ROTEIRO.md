# Roteiro de apresentação: SISVAGA (cerca de 10 minutos)

## Preparação (antes de entrar na sala)
1. Rode `npm run setup` para voltar os dados ao estado inicial e depois `npm run dev`.
2. Abra três janelas lado a lado:
   - **A:** `http://localhost:5173/gerente/vagas` (projetor)
   - **B:** `http://localhost:5173/motorista/1` (celular na mesma rede ou o modo celular do navegador)
   - **C:** `http://localhost:5173/simulador`
3. Confira se as janelas A e B mostram "Atualização em tempo real" com a bolinha verde.

## 1. Problema e proposta (1 min)
- Procurar vaga gera perda de tempo, trânsito interno e incerteza.
- O SISVAGA tem um sensor ultrassônico por vaga e informa o estado em tempo real, sem câmeras e sem identificar veículos.
- Fluxo: **HC-SR04 → ESP32 → Wi-Fi/HTTP → API → SQLite → interfaces**.

## 2. Painel do gerente (2 min), janela A
- **Visão geral:** total, ocupadas, livres e taxa, todos calculados a partir do banco SQLite.
- **Monitoramento de vagas:** desenho do estacionamento. Cada vaga mostra identificador, texto LIVRE/OCUPADA, ícone e sensor. O estado nunca depende só da cor.
- **Dispositivos e sensores:** comunicação de cada sensor (Online quando houve contato nos últimos 60 s).
- **Estacionamentos:** explicar que o segundo e o terceiro demonstram a expansão futura, fora do MVP.

## 3. App do motorista (1,5 min), janela B
- Lista com vagas livres em destaque e a disponibilidade em %.
- Detalhe com livres, ocupadas, capacidade e o mapa das vagas.
- Pontos a destacar: botões grandes, texto legível e poucas informações por tela.

## 4. Simulação do sensor (3 min), janela C
1. Selecione a vaga **A05** e mostre que o sensor `HC-SR04-005` está ligado a ela.
2. Explique o **limiar** de 120 cm: o sensor fica no alto, a 200 cm do chão, e um carro deixa a distância em cerca de 60 cm.
3. Clique em **Aproximar veículo** e acompanhe o log de leituras:
   - leituras abaixo do limiar contam `1/3`, `2/3`…
   - na **3ª leitura consecutiva** aparece **CONFIRMADO**, e só então acontece o `POST`.
4. **Mostre as janelas A e B:** a A05 ficou OCUPADA nas duas, sem recarregar a página.
5. **Demonstração do filtro de ruído:** arraste a distância para exatamente o limiar (120 cm). Com o ruído de ±2 cm, as leituras alternam entre LIVRE e OCUPADA e a contagem reinicia a cada troca, então leituras isoladas não mudam o estado. Às vezes três leituras seguidas coincidem e o estado muda: é o comportamento esperado do filtro, e mostra por que o limiar precisa de calibração no local.
6. Clique em **Saída do veículo** e a vaga volta a LIVRE nas duas janelas.
7. Em "Últimas mudanças recebidas" (visão geral), mostre a origem `SIMULATOR` e o horário.

## 5. Hardware: Wokwi (1 min)
- Mostre `simulator/wokwi/sketch.ino`: a mesma lógica de confirmação em C++, os LEDs de estado, o POST para a API e o heartbeat a cada 30 s.
- **Seja transparente:** o firmware compila e roda no Wokwi, e o túnel até a API funcionou. A comunicação ESP32 virtual → API ainda não foi validada de ponta a ponta (veja docs/WOKWI.md). A integração com as telas é demonstrada pelo simulador interno, que usa a mesma rota.

## 6. Requisitos e próximos passos (1,5 min)
| Requisito | Situação no protótipo |
|---|---|
| Atualização ≤ 10 s após a confirmação | cerca de 0,1 s medido localmente (envio → as duas telas) |
| Resposta da API ≤ 2 s | < 15 ms medido localmente |
| 95% de classificações corretas | **a validar** com hardware físico |
| Integridade vaga ↔ estado | o servidor rejeita sensor de outra vaga (HTTP 409) |
| Sem serviços externos | SQLite local, sem contas nem chaves |

Próximos passos: montar o protótipo físico, calibrar o limiar no local, testar a precisão, adicionar autenticação dos dispositivos e validar a comunicação com o ESP32 real.

## Se algo der errado durante a apresentação
- **A bolinha ficou vermelha ("Sem conexão"):** o servidor caiu. Rode `npm run dev` de novo e as telas reconectam sozinhas.
- **Os dados ficaram bagunçados:** pare o servidor e rode `npm run setup` para voltar ao estado inicial.
