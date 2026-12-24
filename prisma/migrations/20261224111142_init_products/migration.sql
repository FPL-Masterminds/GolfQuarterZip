-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('candidate', 'researching', 'verified', 'ready', 'published', 'discontinued', 'rejected');

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brandSlug" TEXT NOT NULL,
    "brandName" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'candidate',
    "categories" TEXT[],
    "asin" TEXT,
    "amazonUkUrl" TEXT,
    "affiliateUrl" TEXT,
    "priceAmount" DOUBLE PRECISION,
    "priceCurrency" TEXT,
    "description" TEXT,
    "imageUrl" TEXT,
    "imageSource" TEXT,
    "lastVerifiedDate" TEXT,
    "sourceNote" TEXT,
    "record" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_asin_key" ON "Product"("asin");

-- CreateIndex
CREATE INDEX "Product_status_idx" ON "Product"("status");

-- CreateIndex
CREATE INDEX "Product_brandSlug_idx" ON "Product"("brandSlug");

-- CreateIndex
CREATE INDEX "Product_gender_idx" ON "Product"("gender");
