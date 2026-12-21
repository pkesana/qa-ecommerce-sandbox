import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeeded();

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim() ?? "";
  const category = searchParams.get("category")?.trim() ?? "";
  const maxPriceParam = searchParams.get("maxPrice");
  const inStock = searchParams.get("inStock") === "true";
  const sort = searchParams.get("sort") ?? "featured";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  if (category && category !== "All") {
    where.category = category;
  }

  if (maxPriceParam !== null && maxPriceParam !== "") {
    const maxDollars = Number(maxPriceParam);
    if (!Number.isNaN(maxDollars) && maxDollars >= 0) {
      where.priceCents = { lte: Math.round(maxDollars * 100) };
    }
  }

  if (inStock) {
    where.stock = { gt: 0 };
  }

  let orderBy: Record<string, "asc" | "desc"> = { createdAt: "asc" };
  if (sort === "price-asc") orderBy = { priceCents: "asc" };
  else if (sort === "price-desc") orderBy = { priceCents: "desc" };
  else if (sort === "name-asc") orderBy = { name: "asc" };

  const products = await prisma.product.findMany({ where, orderBy });
  return NextResponse.json({ products });
}
