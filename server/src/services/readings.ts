import { prisma } from "../db.js";
import { broadcast } from "../sse.js";

export const STATUSES = ["LIVRE", "OCUPADA"] as const;
export const SOURCES = ["ESP32", "SIMULATOR"] as const;
export type Status = (typeof STATUSES)[number];
export type Source = (typeof SOURCES)[number];
export type Reading = { sensor: string; spaceId: number; status: Status; source: Source };

/** Trust boundary: the body comes from a device or the browser simulator. Returns an error message or the parsed reading. */
export function parseReading(body: unknown): Reading | string {
  if (typeof body !== "object" || body === null) return "corpo JSON obrigatório";
  const { sensor, spaceId, status, source } = body as Record<string, unknown>;
  if (typeof sensor !== "string" || sensor.length === 0 || sensor.length > 64) return "sensor inválido";
  if (!Number.isInteger(spaceId) || (spaceId as number) <= 0) return "spaceId inválido";
  if (!STATUSES.includes(status as Status)) return `status deve ser ${STATUSES.join(" ou ")}`;
  if (!SOURCES.includes(source as Source)) return `source deve ser ${SOURCES.join(" ou ")}`;
  return { sensor, spaceId: spaceId as number, status: status as Status, source: source as Source };
}

/**
 * Applies an already-confirmed reading (confirmation happens on the device).
 * Same status = heartbeat: only lastCommunication changes, no ParkingUpdate row.
 */
type ApplyResult =
  | { error: string; code: 404 | 409 }
  | { changed: boolean; previousStatus: string; currentStatus: Status; receivedAt: Date };

export async function applyReading(r: Reading): Promise<ApplyResult> {
  const sensor = await prisma.sensor.findUnique({ where: { identifier: r.sensor }, include: { parkingSpace: true } });
  if (!sensor) return { error: "sensor não cadastrado", code: 404 }
  if (sensor.parkingSpaceId !== r.spaceId) return { error: "sensor não pertence a esta vaga", code: 409 }

  const previous = sensor.parkingSpace.status;
  const changed = previous !== r.status;
  const now = new Date();

  await prisma.$transaction([
    prisma.sensor.update({ where: { id: sensor.id }, data: { deviceStatus: "ONLINE", lastCommunication: now } }),
    ...(changed
      ? [
          prisma.parkingSpace.update({ where: { id: r.spaceId }, data: { status: r.status } }),
          prisma.parkingUpdate.create({
            data: { parkingSpaceId: r.spaceId, previousStatus: previous, currentStatus: r.status, source: r.source },
          }),
        ]
      : []),
  ]);

  broadcast({ type: changed ? "space-updated" : "heartbeat", lotId: sensor.parkingSpace.parkingLotId, spaceId: r.spaceId, status: r.status });
  return { changed, previousStatus: previous, currentStatus: r.status, receivedAt: now }
}
