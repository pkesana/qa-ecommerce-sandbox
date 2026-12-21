import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CART_COOKIE_NAME,
  generateCartSessionId,
  getCartSessionId,
  getSession,
} from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

interface SeedCartItemInput {
  productId?: string;
  slug?: string;
  quantity?: number;
}

export async function POST(request: Request) {
  await ensureSeeded();
  const session = await getSession();
  let cartSessionId = await getCartSessionId();
  let shouldSetCookie = false;

  let body: {
    items?: SeedCartItemInput[];
    clearExisting?: boolean;
    sessionId?: string;
  } = {};

  try {
    const text = await request.text();
    if (text) {
      body = JSON.parse(text);
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (body.sessionId) {
    cartSessionId = body.sessionId;
    shouldSetCookie = true;
  } else if (!cartSessionId) {
    cartSessionId = generateCartSessionId();
    shouldSetCookie = true;
  }

  const clearExisting = body.clearExisting !== false;
  if (clearExisting) {
    const orConditions: Array<{ userId?: string; sessionId?: string }> = [];
    if (session?.userId) orConditions.push({ userId: session.userId });
    if (cartSessionId) orConditions.push({ sessionId: cartSessionId });
    if (orConditions.length > 0) {
      await prisma.cartItem.deleteMany({ where: { OR: orConditions } });
    }
  }

  const seededItems = [];

  if (Array.isArray(body.items) && body.items.length > 0) {
    for (const input of body.items) {
      const product = input.productId
        ? await prisma.product.findUnique({ where: { id: input.productId } })
        : input.slug
          ? await prisma.product.findUnique({ where: { slug: input.slug } })
          : null;

      if (!product || product.stock <= 0) continue;

      const qty = Math.min(product.stock, Math.max(1, Number(input.quantity ?? 1)));
      const item = await prisma.cartItem.create({
        data: {
          userId: session?.userId ?? null,
          sessionId: cartSessionId,
          productId: product.id,
          quantity: qty,
        },
        include: { product: true },
      });
      seededItems.push(item);
    }
  } else {
    const defaultProducts = await prisma.product.findMany({
      where: { stock: { gt: 0 } },
      orderBy: { createdAt: "asc" },
      take: 2,
    });

    for (const product of defaultProducts) {
      const item = await prisma.cartItem.create({
        data: {
          userId: session?.userId ?? null,
          sessionId: cartSessionId,
          productId: product.id,
          quantity: 1,
        },
        include: { product: true },
      });
      seededItems.push(item);
    }
  }

  const response = NextResponse.json({
    ok: true,
    sessionId: cartSessionId,
    count: seededItems.length,
    items: seededItems,
  });

  if (shouldSetCookie) {
    response.cookies.set(CART_COOKIE_NAME, cartSessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}
