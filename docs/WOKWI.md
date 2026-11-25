# Simulação do ESP32 + HC-SR04 no Wokwi

Arquivos: [`simulator/wokwi/sketch.ino`](../simulator/wokwi/sketch.ino) (firmware) e [`simulator/wokwi/diagram.json`](../simulator/wokwi/diagram.json) (circuito).

## Circuito

| HC-SR04 | ESP32 |
|---|---|
| VCC | 5V |
| GND | GND |
| TRIG | GPIO 5 |
| ECHO | GPIO 18 |

Há dois LEDs de estado local, com resistor de 220 Ω: o verde (GPIO 26) indica LIVRE e o vermelho (GPIO 27) indica OCUPADA.

## O que o firmware faz

1. Mede a distância a cada 500 ms. Uma leitura sem eco é descartada.
2. Classifica a leitura: abaixo de `THRESHOLD_CM` (120 cm) é `OCUPADA`, senão é `LIVRE`.
3. Só confirma a mudança após `CONFIRMATIONS` (3) leituras consecutivas iguais. Uma leitura divergente reinicia a contagem.
4. Ao confirmar, envia `POST /api/readings` com `{"sensor","spaceId","status","source":"ESP32"}`.
5. Se o envio falhar, tenta de novo a cada 5 s. A cada 30 s envia um heartbeat, que mantém o sensor "Online" no painel.
6. Imprime no monitor serial o código HTTP e a resposta **reais** do servidor.

## Por que o Wokwi não acessa `localhost`

No Wokwi pelo navegador (wokwi.com), a rede `Wokwi-GUEST` sai para a internet pelo gateway do próprio Wokwi. Para o ESP32 virtual, `localhost` é ele mesmo, e o seu computador não é acessível por esse nome. Por isso a API local precisa de um endereço público, criado por um **túnel**.

## Passo a passo com túnel (Cloudflare Quick Tunnel: gratuito, sem conta)

1. Com o projeto rodando (`npm run dev`), instale o `cloudflared` uma única vez:
   ```powershell
   winget install --id Cloudflare.cloudflared
   ```
2. Em outro terminal, abra o túnel direto para a API:
   ```powershell
   cloudflared tunnel --url http://localhost:3001
   ```
   Ele mostra um endereço como `https://palavras-aleatorias.trycloudflare.com`. O endereço muda a cada execução.
3. Confira no navegador que `https://<endereço>/api/health` responde `{"ok":true}`.
4. Em https://wokwi.com, crie um projeto **ESP32** e substitua o `sketch.ino` e o `diagram.json` pelos deste repositório.
5. Em `API_URL`, cole `https://<endereço>/api/readings`.
6. Clique em ▶. No monitor serial devem aparecer `Wi-Fi conectado` e as leituras.
7. Clique no HC-SR04 e mova o controle de distância para menos de 120 cm. Após 3 leituras aparece `CONFIRMADO`, seguido de `[HTTP] POST OCUPADA -> 200 {...}`.
8. A vaga **A01** muda no painel do gerente e no app do motorista. Em "Últimas mudanças recebidas", a origem aparece como `ESP32`.

**Como saber se funcionou de verdade:** a comunicação só ocorreu se o monitor serial mostrar `-> 200` **e** o registro aparecer com origem `ESP32` no painel. Qualquer código negativo (por exemplo `-1 connection refused`) ou diferente de 200 significa que a mensagem não chegou.

## Se o túnel não funcionar

O projeto Wokwi continua demonstrando a leitura, a classificação e a confirmação pelo monitor serial e pelos LEDs. A integração com as interfaces fica demonstrada pelo **simulador interno** (`/simulador`), que usa a mesma lógica de confirmação e a mesma rota da API, com origem `SIMULATOR`.

## ESP32 físico (futuro)

Na mesma rede Wi-Fi do computador, use `http://IP-DO-PC:3001/api/readings`, sem túnel. O firmware detecta `http://` e não usa TLS. O IP aparece na saída do `npm run dev` (linha "Network" do Vite).

## Status deste protótipo (teste de 25/11/2026)

| Trecho | Resultado |
|---|---|
| Firmware e circuito compilam no Wokwi | ✅ compilou e o ESP32 deu boot (o monitor serial mostrou `SISVAGA HC-SR04-001 / vaga 1`) |
| Túnel `cloudflared` → API local | ✅ `https://<túnel>/api/health` respondeu `{"ok":true}` pela internet, e `/api/lots` respondeu 200 em cerca de 0,3 s |
| ESP32 virtual → Wi-Fi `Wokwi-GUEST` | ❌ **não conectou** no navegador embutido do app Claude: `WiFi Error: Connection to IoT Gateway wss://netwi.wokwi.com/ failed` |
| ESP32 → túnel → API → interfaces | ⚠️ **não validado**: nenhuma requisição com origem `ESP32` chegou ao servidor |

A falha aconteceu no WebSocket do gateway de rede do Wokwi, dentro do navegador embutido. O mesmo servidor responde quando acessado diretamente desta máquina. Por isso a causa provável é uma restrição desse navegador, não do firmware. O próximo teste deve ser feito num navegador comum (Chrome ou Edge) seguindo os passos acima. A integração só pode ser declarada funcionando depois que os passos 7 e 8 forem observados.
