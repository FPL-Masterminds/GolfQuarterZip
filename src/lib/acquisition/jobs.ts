import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { networkFromName } from "@/lib/acquisition/adapters";
import { processFeedBatch } from "@/lib/acquisition/ingest";
import { parseFeedTable } from "@/lib/acquisition/parsers";
import type { DiscoveryFilters, FeedFormat, FeedNetwork } from "@/lib/acquisition/types";

export interface FeedJobPayload {
  format: FeedFormat;
  text?: string;
  xlsxBase64?: string;
  network: FeedNetwork;
  mapping: Record<string, string>;
  sourceName: string;
  defaultMarket?: "UK" | "US";
  filters: DiscoveryFilters;
  offset: number;
  created: number;
  duplicates: number;
  rejected: Array<{ row: number; reason: string }>;
}

export async function createFeedJob(payload: Omit<FeedJobPayload, "offset" | "created" | "duplicates" | "rejected">) {
  const table = await parseFeedTable({
    format: payload.format,
    text: payload.text,
    buffer: payload.xlsxBase64 ? Uint8Array.from(Buffer.from(payload.xlsxBase64, "base64")) : undefined,
  });
  const job = await prisma.acquisitionJob.create({
    data: {
      id: randomUUID(),
      type: "feed-import",
      status: "queued",
      sourceName: payload.sourceName,
      total: table.rows.length,
      payload: JSON.parse(
        JSON.stringify({
          ...payload,
          offset: 0,
          created: 0,
          duplicates: 0,
          rejected: [],
        } satisfies FeedJobPayload),
      ),
    },
  });
  return job;
}

export async function runFeedJob(jobId: string) {
  const job = await prisma.acquisitionJob.findUnique({ where: { id: jobId } });
  if (!job) return { error: "Job not found.", status: 404 as const };
  if (job.status === "completed") return { job };
  if (job.status === "failed") return { job };

  const payload = job.payload as unknown as FeedJobPayload;
  await prisma.acquisitionJob.update({
    where: { id: jobId },
    data: { status: "running", startedAt: job.startedAt ?? new Date(), error: null },
  });

  try {
    const table = await parseFeedTable({
      format: payload.format,
      text: payload.text,
      buffer: payload.xlsxBase64 ? Uint8Array.from(Buffer.from(payload.xlsxBase64, "base64")) : undefined,
    });
    const batch = await processFeedBatch({
      table,
      offset: payload.offset,
      network: payload.network || networkFromName(payload.sourceName),
      mapping: payload.mapping,
      sourceName: payload.sourceName,
      defaultMarket: payload.defaultMarket,
      filters: payload.filters,
    });
    const nextPayload: FeedJobPayload = {
      ...payload,
      offset: batch.processed,
      created: payload.created + batch.created,
      duplicates: payload.duplicates + batch.duplicates,
      rejected: [...payload.rejected, ...batch.rejected],
    };
    const progress = table.rows.length === 0 ? 100 : Math.round((batch.processed / table.rows.length) * 100);
    const updated = await prisma.acquisitionJob.update({
      where: { id: jobId },
      data: {
        status: batch.done ? "completed" : "running",
        processed: batch.processed,
        progress,
        payload: JSON.parse(JSON.stringify(nextPayload)),
        result: batch.done
          ? {
              created: nextPayload.created,
              duplicates: nextPayload.duplicates,
              rejected: nextPayload.rejected.length,
              received: table.rows.length,
            }
          : undefined,
        finishedAt: batch.done ? new Date() : undefined,
      },
    });

    if (batch.done) {
      await prisma.acquisitionImport.create({
        data: {
          id: randomUUID(),
          jobId,
          sourceName: payload.sourceName,
          received: table.rows.length,
          valid: nextPayload.created,
          duplicates: nextPayload.duplicates,
          rejected: nextPayload.rejected.length,
          created: nextPayload.created,
          updated: 0,
          errors: nextPayload.rejected,
        },
      });
    }

    return { job: updated };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed.";
    const failed = await prisma.acquisitionJob.update({
      where: { id: jobId },
      data: { status: "failed", error: message, finishedAt: new Date() },
    });
    return { job: failed };
  }
}

export async function retryFeedJob(jobId: string) {
  const job = await prisma.acquisitionJob.findUnique({ where: { id: jobId } });
  if (!job) return { error: "Job not found.", status: 404 as const };
  const payload = job.payload as unknown as FeedJobPayload;
  await prisma.acquisitionJob.update({
    where: { id: jobId },
    data: {
      status: "queued",
      error: null,
      finishedAt: null,
      payload: JSON.parse(JSON.stringify({ ...payload, offset: job.status === "failed" ? payload.offset : 0 })),
    },
  });
  return runFeedJob(jobId);
}
