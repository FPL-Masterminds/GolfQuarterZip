import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { saveProduct, setProductStatus } from "@/lib/admin/save-product";
import type { ProductInput } from "@/lib/admin/product-input";
import { isPublicationStatus } from "@/lib/admin/categories";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await context.params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return Response.json({ error: "Product not found." }, { status: 404 });
  return Response.json({ product });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await context.params;
  const body = (await request.json()) as ProductInput & { publish?: boolean; statusOnly?: string };
  if (body.statusOnly) {
    if (!isPublicationStatus(body.statusOnly)) {
      return Response.json({ error: "Publication status is not valid." }, { status: 400 });
    }
    const result = await setProductStatus(id, body.statusOnly);
    if ("error" in result) return Response.json(result, { status: result.status });
    return Response.json(result);
  }
  const result = await saveProduct({ id, input: body, publish: body.publish });
  if ("error" in result) return Response.json(result, { status: result.status });
  return Response.json(result);
}
