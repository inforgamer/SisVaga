# SISVAGA — Sistema de Monitoramento Inteligente de Vagas

Protótipo virtual do trabalho de conclusão de curso (Análise e Desenvolvimento de Sistemas). É uma **demonstração**: ainda não houve validação com hardware físico.

Fluxo conceitual: **HC-SR04 → ESP32 → Wi-Fi/HTTP → API → SQLite → interfaces web**.

| Interface | Endereço | Para quem |
|---|---|---|
| Início | http://localhost:5173 | escolha da interface |
| App do motorista | http://localhost:5173/motorista | celular (mobile-first) |
| Painel do gerente | http://localhost:5173/gerente | desktop |
| Simulador de hardware | http://localhost:5173/simulador | apresentação |
| API | http://localhost:3001/api | ESP32 e interfaces |

## Telas

Capturas do protótipo rodando localmente com os dados de demonstração.

### Painel do gerente
| Visão geral | Monitoramento de vagas |
|---|---|
| ![Visão geral](docs/screenshots/02-gerente-visao-geral.png) | ![Monitoramento de vagas](docs/screenshots/03-gerente-monitoramento.png) |

| Estacionamentos | Dispositivos e sensores |
|---|---|
| ![Estacionamentos](docs/screenshots/04-gerente-estacionamentos.png) | ![Dispositivos e sensores](docs/screenshots/05-gerente-sensores.png) |

### App do motorista (celular)
| Lista de estacionamentos | Detalhe e mapa das vagas |
|---|---|
| <img src="docs/screenshots/06-motorista-lista.png" alt="Lista de estacionamentos" width="300"> | <img src="docs/screenshots/07-motorista-detalhe.png" alt="Detalhe do estacionamento" width="300"> |

### Simulador de hardware
O veículo se aproxima da vaga A05. A ocupação é confirmada na 3ª leitura consecutiva abaixo do limiar, e só então o estado é enviado à API (HTTP 200).

![Simulador de hardware](docs/screenshots/08-simulador.png)

### Tela inicial
<img src="docs/screenshots/01-inicio.png" alt="Tela inicial" width="720">

## Requisitos
- Node.js 22 ou mais recente (testado no 24.15) e npm
- Nenhum serviço externo, conta ou chave. O banco é um arquivo SQLite local.

## Como executar
```powershell
npm run setup
```
Esse comando instala as dependências, cria o banco `server/prisma/dev.db` e carrega os dados de demonstração. Rode-o só na primeira vez ou quando quiser **voltar ao estado inicial**, porque ele apaga as mudanças feitas. Antes de rodar, pare o `npm run dev`: no Windows, o servidor em execução trava o arquivo do Prisma e o comando falha com `EPERM`.

```powershell
npm run dev
```
Esse comando sobe a API (porta 3001) e as interfaces (porta 5173). Depois, abra http://localhost:5173.

Para abrir o app do motorista **no celular**, conecte-o à mesma rede Wi-Fi e use o endereço "Network" que o `npm run dev` mostra (ex.: `http://192.168.0.14:5173/motorista`).

Testes automatizados (validação da API e lógica de confirmação):
```powershell
npm test
```

## Estrutura
```
client/                React + TypeScript + Vite + Tailwind + shadcn/ui
  src/pages/driver/    app do motorista
  src/pages/manager/   painel do gerente
  src/pages/simulator/ simulador interno de hardware
  src/simulator/       lógica de leitura/confirmação (a mesma do firmware)
  src/components/      componentes compartilhados (grade de vagas, selos, gráfico)
  src/hooks/useLive.ts dados ao vivo: REST + eventos SSE
server/                Node + Express 5 + TypeScript
  src/routes.ts        rotas REST e SSE
  src/services/        validação e gravação das leituras
  prisma/              schema, migrações e dados de demonstração (SQLite)
simulator/wokwi/       firmware ESP32 (C++) e circuito para o Wokwi
docs/                  API, Wokwi e roteiro de apresentação
```

## Arquitetura em uma frase
O dispositivo (ESP32 ou simulador) confirma a mudança após leituras consecutivas e envia `POST /api/readings`. O servidor valida o par sensor ↔ vaga e grava a mudança numa transação. Em seguida, ele avisa as interfaces por **SSE**, e elas buscam os dados de novo na API. Assim, **o banco é sempre a fonte oficial**.

Decisões técnicas:
- **SSE em vez de Socket.IO:** os dados só vão do servidor para as telas, e o navegador já reconecta sozinho, sem dependência extra.
- **Uma única rota de escrita** para o ESP32 e o simulador: o simulador testa exatamente o caminho do hardware.
- **Prisma 6:** o Prisma 7 exige um driver adapter nativo para SQLite.
- **Totais calculados, não armazenados:** o total de vagas e a ocupação são contados a partir das vagas, para não divergirem do banco.

## Documentação
- [docs/API.md](docs/API.md): rotas, formatos, códigos de resposta e eventos
- [docs/WOKWI.md](docs/WOKWI.md): circuito, firmware, túnel e status da integração
- [docs/ROTEIRO.md](docs/ROTEIRO.md): roteiro da apresentação

## Dados de demonstração
São 3 estacionamentos fictícios com 44 vagas, e cada vaga tem um sensor (`HC-SR04-001` … `044`). O **Estacionamento Central** é o cenário do MVP. Os outros dois demonstram a **expansão futura** e não fazem parte da validação do MVP. A ocupação inicial é sempre a mesma, para o roteiro ser reproduzível.

## Fora do escopo (por definição do projeto)
Câmeras, identificação de placas, reservas, pagamentos, notificações, GPS ou rotas, e análises históricas. O registro `ParkingUpdate` serve apenas para demonstrar e depurar a comunicação.

## Limitações conhecidas
- **Sem autenticação:** qualquer máquina da rede local pode enviar leituras. A identidade do dispositivo é validada apenas pelo par sensor ↔ vaga.
- **Integração Wokwi → API não validada:** o firmware compila e dá boot no Wokwi, e o túnel até a API funcionou, mas o Wi-Fi virtual não conectou no ambiente de teste. Veja [docs/WOKWI.md](docs/WOKWI.md).
- **Metas de desempenho e precisão:** a propagação medida localmente foi de cerca de 0,1 s (a meta é ≤ 10 s), e a API respondeu em menos de 15 ms (a meta é ≤ 2 s). São medições num único computador. A meta de 95% de classificações corretas **depende de testes com hardware físico** e não foi avaliada.
