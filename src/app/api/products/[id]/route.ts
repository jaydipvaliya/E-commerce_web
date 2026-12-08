import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { productApiSchema } from "@/lib/validations/product";
import { deleteProduct, getProductById, updateProduct } from "@/lib/services/product.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  try {
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch product." }, { status: 500 });
  }
}

async function handleUpdate(request: Request, { params }: RouteContext, partial: boolean) {
  const authRes = await requireApiAdmin();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.error }, { status: authRes.status });
  }

  const bodyRes = await parseJsonBody(request);
  if (!bodyRes.ok) return bodyRes.response;

  const schema = partial ? productApiSchema.partial() : productApiSchema;
  const parsed = schema.safeParse(bodyRes.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { id } = await params;
  try {
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");
    return NextResponse.json({ product: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  return handleUpdate(request, context, false);
}

export async function PATCH(request: Request, context: RouteContext) {
  return handleUpdate(request, context, true);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const authRes = await requireApiAdmin();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.error }, { status: authRes.status });
  }

  const { id } = await params;
  try {
    const res = await deleteProduct(id);
    if (!res.found) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
