import { Router } from "express";
import { prisma } from "./db.js";
import { applyReading, parseReading } from "./services/readings.js";
import { sseHandler } from "./sse.js";

export const OFFLINE_AFTER_MS = 60_000; // firmware heartbeat is 30 s; two missed = offline

const router = Router();

function occupancy(spaces: { status: string }[]) {
  const total = spaces.length;
  const occupied = spaces.filter((s) => s.status === "OCUPADA").length;
  return { total, occupied, free: total - occupied, occupancyRate: total ? Math.round((occupied / total) * 100) : 0 };
}

const isOnline = (last: Date | null) => last !== null && Date.now() - last.getTime() < OFFLINE_AFTER_MS;

router.get("/events", sseHandler);

router.get("/lots", async (_req, res) => {
  const lots = await prisma.parkingLot.findMany({ orderBy: { id: "asc" }, include: { spaces: { select: { status: true } } } });
  res.json(lots.map(({ spaces, ...lot }) => ({ ...lot, ...occupancy(spaces) })));
});

router.get("/lots/:id", async (req, res) => {
  const lot = await prisma.parkingLot.findUnique({
    where: { id: Number(req.params.id) || 0 },
    include: { spaces: { orderBy: { identifier: "asc" }, include: { sensor: { select: { identifier: true } } } } },
  });
  if (!lot) return void res.status(404).json({ error: "estacionamento não encontrado" });
  const { spaces, ...rest } = lot;
  res.json({
    ...rest,
    ...occupancy(spaces),
    spaces: spaces.map(({ sensor, ...s }) => ({ ...s, sensor: sensor?.identifier ?? null })),
  });
});

router.get("/sensors", async (_req, res) => {
  const sensors = await prisma.sensor.findMany({
    orderBy: { identifier: "asc" },
    include: { parkingSpace: { select: { identifier: true, status: true, parkingLot: { select: { id: true, name: true } } } } },
  });
  res.json(
    sensors.map(({ parkingSpace: p, ...s }) => ({
      ...s,
      online: isOnline(s.lastCommunication),
      space: { id: s.parkingSpaceId, identifier: p.identifier, status: p.status },
      lot: p.parkingLot,
    })),
  );
});

// Communication log for debugging/demo only — not an analytics feature.
router.get("/updates", async (req, res) => {
  const take = Math.min(Number(req.query.limit) || 20, 100);
  const updates = await prisma.parkingUpdate.findMany({
    take,
    orderBy: { id: "desc" },
    include: { parkingSpace: { select: { identifier: true, parkingLot: { select: { name: true } } } } },
  });
  res.json(updates);
});

// Single write endpoint for both the ESP32 and the internal simulator (same path = same validation).
// shortcut: no device auth (only sensor↔space pairing is checked), add a per-device token before any real deployment.
router.post("/readings", async (req, res) => {
  const reading = parseReading(req.body);
  if (typeof reading === "string") return void res.status(400).json({ error: reading });
  const result = await applyReading(reading);
  if ("code" in result) return void res.status(result.code).json({ error: result.error });
  res.json(result);
});

export default router;
