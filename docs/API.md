# API do SISVAGA

Base: `http://localhost:3001/api` (no navegador, o Vite repassa `/api` para essa porta). JSON em todas as rotas.

O banco SQLite é a fonte oficial dos dados. As telas leem pelo REST e recebem avisos de mudança por SSE.

## Leitura

| Método | Rota | Retorna |
|---|---|---|
| GET | `/health` | `{ ok: true }` |
| GET | `/lots` | Estacionamentos com `total`, `free`, `occupied`, `occupancyRate` (%) |
| GET | `/lots/:id` | Um estacionamento com os mesmos totais + `spaces[]` (`id`, `identifier`, `status`, `sensor`, `updatedAt`). 404 se não existir |
| GET | `/sensors` | Sensores com `deviceStatus`, `lastCommunication`, `online` (comunicou nos últimos 60 s), vaga e estacionamento |
| GET | `/updates?limit=20` | Últimas mudanças de estado (máx. 100). Registro de comunicação para depuração e demonstração, não é relatório histórico |
| GET | `/events` | Stream SSE (`text/event-stream`) |

## Escrita: `POST /readings`

Rota única usada pelo ESP32 e pelo simulador interno. O dispositivo só envia estados **já confirmados** por leituras consecutivas.

```json
{ "sensor": "HC-SR04-003", "spaceId": 3, "status": "OCUPADA", "source": "ESP32" }
```

- `status`: `LIVRE` | `OCUPADA`
- `source`: `ESP32` | `SIMULATOR`

| Resposta | Quando |
|---|---|
| 200 `{ changed: true, previousStatus, currentStatus, receivedAt }` | Estado mudou: a vaga é atualizada, um `ParkingUpdate` é gravado e o SSE `space-updated` é emitido |
| 200 `{ changed: false, ... }` | Mesmo estado (heartbeat): só `lastCommunication` é atualizado; o SSE `heartbeat` é emitido |
| 400 | JSON inválido ou campo fora do formato |
| 404 | Sensor não cadastrado |
| 409 | O sensor existe, mas não pertence a `spaceId` |

Exemplo (PowerShell):
```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3001/api/readings -ContentType application/json -Body '{"sensor":"HC-SR04-003","spaceId":3,"status":"OCUPADA","source":"SIMULATOR"}'
```

## Eventos SSE

```
data: {"type":"space-updated","lotId":1,"spaceId":3,"status":"OCUPADA"}
data: {"type":"heartbeat","lotId":1,"spaceId":3,"status":"OCUPADA"}
```
Ao receber um evento, as telas buscam os dados de novo no REST, em vez de aplicar o evento ao estado local.

## Limitações conhecidas do protótipo
- Não há autenticação: qualquer máquina da rede pode chamar `POST /readings`. A identidade do dispositivo é validada apenas pelo par sensor ↔ vaga.
