// SISVAGA — firmware do nó de vaga (ESP32 + HC-SR04)
// Mede a distância, classifica, confirma após N leituras consecutivas e envia o estado à API.
// A lógica de confirmação é a mesma de client/src/simulator/confirmation.ts.

#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

// ---------- Configuração ----------
const char* WIFI_SSID = "Wokwi-GUEST";  // rede virtual do Wokwi (sem senha)
const char* WIFI_PASS = "";
// URL pública do túnel até a API local (veja docs/WOKWI.md). Ex.: https://abc-123.trycloudflare.com/api/readings
const char* API_URL = "https://COLE-AQUI-O-ENDERECO-DO-TUNEL.trycloudflare.com/api/readings";

const char* SENSOR_ID = "HC-SR04-001";  // precisa existir no banco
const int SPACE_ID = 1;                 // vaga A01 do Estacionamento Central

const int TRIG_PIN = 5;
const int ECHO_PIN = 18;
const int LED_FREE_PIN = 26;      // verde
const int LED_OCCUPIED_PIN = 27;  // vermelho

const float THRESHOLD_CM = 120.0;  // abaixo disso = algo ocupando a vaga
const int CONFIRMATIONS = 3;       // leituras consecutivas para confirmar
const unsigned long READ_MS = 500;
const unsigned long HEARTBEAT_MS = 30000;
const unsigned long RETRY_MS = 5000;

// ---------- Estado ----------
enum Status { UNKNOWN, LIVRE, OCUPADA };
Status confirmed = UNKNOWN;  // estado confirmado pelo dispositivo
Status candidate = UNKNOWN;
int count = 0;
Status sent = UNKNOWN;  // último estado aceito pela API (HTTP 200)
unsigned long lastRead = 0, lastSend = 0;

const char* name(Status s) { return s == LIVRE ? "LIVRE" : s == OCUPADA ? "OCUPADA" : "?"; }

float readDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000);  // ~5 m de timeout
  if (us == 0) return -1;                             // sem eco: leitura inválida
  return us * 0.0343 / 2.0;
}

// Retorna true quando o estado confirmado mudou.
bool stepConfirmation(Status raw) {
  if (raw == confirmed) {
    candidate = UNKNOWN;
    count = 0;
    return false;
  }
  count = (raw == candidate) ? count + 1 : 1;
  candidate = raw;
  if (count >= CONFIRMATIONS) {
    confirmed = raw;
    candidate = UNKNOWN;
    count = 0;
    return true;
  }
  return false;
}

void showLeds() {
  digitalWrite(LED_FREE_PIN, confirmed == LIVRE);
  digitalWrite(LED_OCCUPIED_PIN, confirmed == OCUPADA);
}

bool postState(Status s) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[HTTP] sem Wi-Fi, envio adiado");
    return false;
  }
  WiFiClientSecure secure;
  WiFiClient plain;
  HTTPClient http;
  if (strncmp(API_URL, "https", 5) == 0) {
    secure.setInsecure();  // shortcut: não valida o certificado do túnel; usar CA fixa em produção
    http.begin(secure, API_URL);
  } else {
    http.begin(plain, API_URL);  // ESP32 físico na mesma rede: http://IP-DO-PC:3001/api/readings
  }
  http.addHeader("Content-Type", "application/json");
  char body[160];
  snprintf(body, sizeof(body), "{\"sensor\":\"%s\",\"spaceId\":%d,\"status\":\"%s\",\"source\":\"ESP32\"}", SENSOR_ID, SPACE_ID, name(s));
  int code = http.POST(body);
  // Imprime exatamente o que o servidor respondeu — nunca assume sucesso.
  Serial.printf("[HTTP] POST %s -> %d %s\n", name(s), code, code > 0 ? http.getString().c_str() : http.errorToString(code).c_str());
  http.end();
  return code == 200;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_FREE_PIN, OUTPUT);
  pinMode(LED_OCCUPIED_PIN, OUTPUT);

  Serial.printf("SISVAGA %s / vaga %d\nConectando ao Wi-Fi %s", SENSOR_ID, SPACE_ID, WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(250);
    Serial.print(".");
  }
  Serial.printf("\nWi-Fi conectado, IP %s\n", WiFi.localIP().toString().c_str());
}

void loop() {
  unsigned long now = millis();

  if (now - lastRead >= READ_MS) {
    lastRead = now;
    float cm = readDistanceCm();
    if (cm < 0) {
      Serial.println("[SENSOR] leitura inválida (sem eco), ignorada");
    } else {
      Status raw = cm < THRESHOLD_CM ? OCUPADA : LIVRE;
      bool changed = stepConfirmation(raw);
      Serial.printf("[SENSOR] %.1f cm -> %s (%d/%d)%s\n", cm, name(raw), count, CONFIRMATIONS, changed ? " CONFIRMADO" : "");
      if (changed) {
        showLeds();
        lastSend = 0;  // envia já
      }
    }
  }

  // Envia mudança pendente (com nova tentativa) ou heartbeat periódico.
  bool pending = confirmed != UNKNOWN && confirmed != sent;
  bool heartbeatDue = confirmed != UNKNOWN && now - lastSend >= HEARTBEAT_MS;
  if ((pending && (lastSend == 0 || now - lastSend >= RETRY_MS)) || heartbeatDue) {
    lastSend = now;
    if (postState(confirmed)) sent = confirmed;
  }
}
