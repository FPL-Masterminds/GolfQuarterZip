import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";

export async function recordAcquisitionImport(options: {
  sourceName: string;
  received: number;
  valid: number;
  duplicates: number;
  rejected: number;
  created: number;
  updated: number;
  errors?: unknown;
  jobId?: string;
}) {
  return prisma.acquisitionImport.create({
    data: {
      id: randomUUID(),
      jobId: options.jobId,
      sourceName: options.sourceName,
      received: options.received,
      valid: options.valid,
      duplicates: options.duplicates,
      rejected: options.rejected,
      created: options.created,
      updated: options.updated,
      errors: JSON.parse(JSON.stringify(options.errors ?? [])),
    },
  });
}
