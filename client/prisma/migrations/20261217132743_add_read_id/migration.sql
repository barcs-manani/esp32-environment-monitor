/*
  Warnings:

  - A unique constraint covering the columns `[deviceId,readingId]` on the table `dht22_data` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `deviceId` to the `dht22_data` table without a default value. This is not possible if the table is not empty.
  - Added the required column `readingId` to the `dht22_data` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "dht22_data" ADD COLUMN     "deviceId" VARCHAR(200) NOT NULL,
ADD COLUMN     "readingId" BIGINT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "dht22_data_deviceId_readingId_key" ON "dht22_data"("deviceId", "readingId");
