-- CreateTable
CREATE TABLE "ParkingLot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "ParkingSpace" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "identifier" TEXT NOT NULL,
    "parkingLotId" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'LIVRE',
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ParkingSpace_parkingLotId_fkey" FOREIGN KEY ("parkingLotId") REFERENCES "ParkingLot" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sensor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "identifier" TEXT NOT NULL,
    "parkingSpaceId" INTEGER NOT NULL,
    "deviceStatus" TEXT NOT NULL DEFAULT 'ONLINE',
    "lastCommunication" DATETIME,
    CONSTRAINT "Sensor_parkingSpaceId_fkey" FOREIGN KEY ("parkingSpaceId") REFERENCES "ParkingSpace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ParkingUpdate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "parkingSpaceId" INTEGER NOT NULL,
    "previousStatus" TEXT NOT NULL,
    "currentStatus" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ParkingUpdate_parkingSpaceId_fkey" FOREIGN KEY ("parkingSpaceId") REFERENCES "ParkingSpace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ParkingSpace_parkingLotId_identifier_key" ON "ParkingSpace"("parkingLotId", "identifier");

-- CreateIndex
CREATE UNIQUE INDEX "Sensor_identifier_key" ON "Sensor"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "Sensor_parkingSpaceId_key" ON "Sensor"("parkingSpaceId");
