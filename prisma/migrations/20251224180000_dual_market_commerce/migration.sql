-- Dual-market commerce columns (US). Existing columns remain UK commerce.
-- Safe to apply: nullable columns only; does not alter existing Under Armour UK data.

ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "availabilityUk" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "retailerUrlUk" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "asinUs" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "amazonUsUrl" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "affiliateUrlUs" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "priceAmountUs" DOUBLE PRECISION;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "availabilityUs" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "retailerUrlUs" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "lastVerifiedDateUs" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "sourceNoteUs" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "Product_asinUs_key" ON "Product"("asinUs");