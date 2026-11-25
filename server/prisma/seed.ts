import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Fictional demo data. Lots 2 and 3 demonstrate future multi-lot expansion, not the original MVP.
const lots = [
  { name: "Estacionamento Central", address: "Rua das Flores, 120 — Centro", description: "Estacionamento do protótipo (MVP).", rows: ["A", "B"], perRow: 8 },
  { name: "Shopping Norte", address: "Av. Brasil, 4500 — Zona Norte", description: "Demonstração de expansão futura.", rows: ["A", "B", "C"], perRow: 6 },
  { name: "Campus Universitário", address: "Rua Acadêmica, 77 — Universitário", description: "Demonstração de expansão futura.", rows: ["A"], perRow: 10 },
];

async function main() {
  let sensorSeq = 1;
  for (const { rows, perRow, ...lot } of lots) {
    const created = await prisma.parkingLot.create({ data: lot });
    for (const row of rows) {
      for (let n = 1; n <= perRow; n++) {
        await prisma.parkingSpace.create({
          data: {
            identifier: `${row}${String(n).padStart(2, "0")}`,
            parkingLotId: created.id,
            // deterministic pattern so the demo script always starts from the same state
            status: sensorSeq % 3 === 0 || sensorSeq % 7 === 0 ? "OCUPADA" : "LIVRE",
            sensor: { create: { identifier: `HC-SR04-${String(sensorSeq++).padStart(3, "0")}` } },
          },
        });
      }
    }
  }
  console.log(`Seed: ${lots.length} estacionamentos, ${sensorSeq - 1} vagas/sensores.`);
}

main().finally(() => prisma.$disconnect());
