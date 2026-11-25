-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Sensor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "identifier" TEXT NOT NULL,
    "parkingSpaceId" INTEGER NOT NULL,
    "deviceStatus" TEXT NOT NULL DEFAULT 'SEM_COMUNICACAO',
    "lastCommunication" DATETIME,
    CONSTRAINT "Sensor_parkingSpaceId_fkey" FOREIGN KEY ("parkingSpaceId") REFERENCES "ParkingSpace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Sensor" ("deviceStatus", "id", "identifier", "lastCommunication", "parkingSpaceId") SELECT "deviceStatus", "id", "identifier", "lastCommunication", "parkingSpaceId" FROM "Sensor";
DROP TABLE "Sensor";
ALTER TABLE "new_Sensor" RENAME TO "Sensor";
CREATE UNIQUE INDEX "Sensor_identifier_key" ON "Sensor"("identifier");
CREATE UNIQUE INDEX "Sensor_parkingSpaceId_key" ON "Sensor"("parkingSpaceId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
