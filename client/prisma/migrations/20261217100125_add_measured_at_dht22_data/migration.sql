/*
  Warnings:

  - Added the required column `measuredAt` to the `dht22_data` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "dht22_data" ADD COLUMN     "measuredAt" TIMESTAMPTZ NOT NULL;
