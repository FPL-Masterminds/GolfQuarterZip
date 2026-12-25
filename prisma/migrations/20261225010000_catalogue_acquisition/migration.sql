-- Catalogue acquisition tables and product identity columns.
-- Existing published products keep their current public URLs and commerce fields.

ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "styleCode" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "gtin" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "catalogueLevel" INTEGER NOT NULL DEFAULT 3;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "verificationLevel" TEXT;

UPDATE "Product"
SET "styleCode" = NULLIF(record->>'styleCode', '')
WHERE "styleCode" IS NULL;

CREATE INDEX IF NOT EXISTS "Product_styleCode_idx" ON "Product"("styleCode");
CREATE INDEX IF NOT EXISTS "Product_gtin_idx" ON "Product"("gtin");

CREATE TABLE IF NOT EXISTS "AcquisitionCandidate" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'review',
    "name" TEXT NOT NULL,
    "brandName" TEXT NOT NULL,
    "brandSlug" TEXT NOT NULL,
    "styleCode" TEXT,
    "sku" TEXT,
    "gtin" TEXT,
    "gender" TEXT,
    "category" TEXT,
    "description" TEXT,
    "colour" TEXT,
    "material" TEXT,
    "confidenceScore" INTEGER NOT NULL DEFAULT 0,
    "verificationLevel" TEXT NOT NULL DEFAULT 'unverified',
    "catalogueLevel" INTEGER NOT NULL DEFAULT 1,
    "duplicateKind" TEXT,
    "duplicateOfProductId" TEXT,
    "duplicateOfCandidateId" TEXT,
    "matchedProductId" TEXT,
    "ukAvailable" BOOLEAN NOT NULL DEFAULT false,
    "usAvailable" BOOLEAN NOT NULL DEFAULT false,
    "amazonAsinUk" TEXT,
    "amazonAsinUs" TEXT,
    "imageStatus" TEXT NOT NULL DEFAULT 'none',
    "completeness" INTEGER NOT NULL DEFAULT 0,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "provenance" JSONB NOT NULL,
    "payload" JSONB NOT NULL,
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AcquisitionCandidate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RetailerOffer" (
    "id" TEXT NOT NULL,
    "productId" TEXT,
    "candidateId" TEXT,
    "retailer" TEXT NOT NULL,
    "market" TEXT NOT NULL,
    "productUrl" TEXT,
    "affiliateUrl" TEXT,
    "retailerSku" TEXT,
    "asin" TEXT,
    "priceAmount" DOUBLE PRECISION,
    "currency" TEXT,
    "availability" TEXT,
    "sourceName" TEXT,
    "sourceUrl" TEXT,
    "lastSeenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RetailerOffer_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ProductImageRef" (
    "id" TEXT NOT NULL,
    "productId" TEXT,
    "candidateId" TEXT,
    "url" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL,
    "licence" TEXT NOT NULL,
    "displayAllowed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProductImageRef_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "FeedSource" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "network" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "market" TEXT NOT NULL,
    "mapping" JSONB NOT NULL,
    "credentialEnvKeys" TEXT[],
    "downloadUrl" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "lastImportedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FeedSource_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "AcquisitionJob" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'queued',
    "sourceName" TEXT,
    "progress" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "processed" INTEGER NOT NULL DEFAULT 0,
    "payload" JSONB NOT NULL,
    "result" JSONB,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    CONSTRAINT "AcquisitionJob_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "AcquisitionImport" (
    "id" TEXT NOT NULL,
    "jobId" TEXT,
    "sourceName" TEXT NOT NULL,
    "received" INTEGER NOT NULL,
    "valid" INTEGER NOT NULL,
    "duplicates" INTEGER NOT NULL,
    "rejected" INTEGER NOT NULL,
    "created" INTEGER NOT NULL,
    "updated" INTEGER NOT NULL,
    "errors" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AcquisitionImport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "AcquisitionCandidate_status_idx" ON "AcquisitionCandidate"("status");
CREATE INDEX IF NOT EXISTS "AcquisitionCandidate_brandSlug_idx" ON "AcquisitionCandidate"("brandSlug");
CREATE INDEX IF NOT EXISTS "AcquisitionCandidate_styleCode_idx" ON "AcquisitionCandidate"("styleCode");
CREATE INDEX IF NOT EXISTS "AcquisitionCandidate_gtin_idx" ON "AcquisitionCandidate"("gtin");
CREATE INDEX IF NOT EXISTS "AcquisitionCandidate_matchedProductId_idx" ON "AcquisitionCandidate"("matchedProductId");
CREATE INDEX IF NOT EXISTS "RetailerOffer_productId_idx" ON "RetailerOffer"("productId");
CREATE INDEX IF NOT EXISTS "RetailerOffer_candidateId_idx" ON "RetailerOffer"("candidateId");
CREATE INDEX IF NOT EXISTS "RetailerOffer_market_idx" ON "RetailerOffer"("market");
CREATE INDEX IF NOT EXISTS "RetailerOffer_retailer_retailerSku_idx" ON "RetailerOffer"("retailer", "retailerSku");
CREATE INDEX IF NOT EXISTS "ProductImageRef_productId_idx" ON "ProductImageRef"("productId");
CREATE INDEX IF NOT EXISTS "ProductImageRef_candidateId_idx" ON "ProductImageRef"("candidateId");
CREATE INDEX IF NOT EXISTS "AcquisitionJob_status_idx" ON "AcquisitionJob"("status");
CREATE INDEX IF NOT EXISTS "AcquisitionImport_createdAt_idx" ON "AcquisitionImport"("createdAt");

ALTER TABLE "RetailerOffer" DROP CONSTRAINT IF EXISTS "RetailerOffer_productId_fkey";
ALTER TABLE "RetailerOffer" ADD CONSTRAINT "RetailerOffer_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RetailerOffer" DROP CONSTRAINT IF EXISTS "RetailerOffer_candidateId_fkey";
ALTER TABLE "RetailerOffer" ADD CONSTRAINT "RetailerOffer_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "AcquisitionCandidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductImageRef" DROP CONSTRAINT IF EXISTS "ProductImageRef_productId_fkey";
ALTER TABLE "ProductImageRef" ADD CONSTRAINT "ProductImageRef_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductImageRef" DROP CONSTRAINT IF EXISTS "ProductImageRef_candidateId_fkey";
ALTER TABLE "ProductImageRef" ADD CONSTRAINT "ProductImageRef_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "AcquisitionCandidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
