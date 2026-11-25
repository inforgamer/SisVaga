import assert from "node:assert/strict";
import { test } from "node:test";
import { parseReading } from "./readings.js";

const ok = { sensor: "HC-SR04-001", spaceId: 1, status: "OCUPADA", source: "ESP32" };

test("aceita leitura válida", () => assert.deepEqual(parseReading(ok), ok));

test("rejeita entradas inválidas", () => {
  for (const bad of [
    null,
    "texto",
    { ...ok, sensor: "" },
    { ...ok, sensor: 123 },
    { ...ok, spaceId: "1" },
    { ...ok, spaceId: 0 },
    { ...ok, spaceId: 1.5 },
    { ...ok, status: "ocupada" },
    { ...ok, status: "RESERVADA" },
    { ...ok, source: "CAMERA" },
  ]) {
    assert.equal(typeof parseReading(bad), "string", JSON.stringify(bad));
  }
});
