import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { saveProduct } from "@/lib/admin/save-product";
import type { ProductInput } from "@/lib/admin/product-input";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
  const pageSize = 20;
  const q = url.searchParams.get("q")?.trim() ?? "";
  const brand = url.searchParams.get("brand")?.trim() ?? "";
  const category = url.searchParams.get("category")?.trim() ?? "";
  const gender = url.searchParams.get("gender")?.trim() ?? "";
  const status = url.searchParams.get("status")?.trim() ?? "";

  const where: Prisma.ProductWhereInput = {
    ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    ...(brand ? { brandSlug: brand } : {}),
    ...(category ? { categories: { has: category } } : {}),
    ...(gender ? { gender } : {}),
    ...(status ? { status: status as Prisma.ProductWhereInput["status"] } : {}),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return Response.json({ total, page, pageSize, products });
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const input = (await request.json()) as ProductInput;
  const result = await saveProduct({ input });
  if ("error" in result) return Response.json(result, { status: result.status });
  return Response.json(result, { status: 201 });
}
