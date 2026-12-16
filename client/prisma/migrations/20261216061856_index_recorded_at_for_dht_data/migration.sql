-- CreateTable
CREATE TABLE "dht22_data" (
    "id" BIGSERIAL NOT NULL,
    "humidity" DECIMAL(10,2) NOT NULL,
    "temperature" DECIMAL(10,2) NOT NULL,
    "recordedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dht22_data_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "dht22_data_recordedAt_idx" ON "dht22_data"("recordedAt");
