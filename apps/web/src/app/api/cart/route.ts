import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CART_COOKIE_NAME,
  generateCartSessionId,
  getCartSessionId,
  getSession,
} from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

async function loadCart(userId: string | null, sessionId: string | null) {
  if (!userId && !sessionId) return [];
  const orConditions: Array<{ userId?: string; sessionId?: string }> = [];
  if (userId) orConditions.push({ userId });
  if (sessionId) orConditions.push({ sessionId });

  return prisma.cartItem.findMany({
    where: { OR: orConditions },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function GET() {
  await ensureSeeded();
  const session = await getSession();
  const cartSessionId = await getCartSessionId();
  const items = await loadCart(session?.userId ?? null, cartSessionId);
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return NextResponse.json({ items, subtotalCents, itemCount });
}

export async function POST(request: Request) {
  await ensureSeeded();
  const session = await getSession();
  let cartSessionId = await getCartSessionId();
  let shouldSetCookie = false;

  if (!cartSessionId) {
    cartSessionId = generateCartSessionId();
    shouldSetCookie = true;
  }

  try {
    const body = await request.json();
    const productId = String(body?.productId ?? "");
    const quantity = Math.max(1, Number(body?.quantity ?? 1));
    const engravingFile =
      typeof body?.engravingFile === "string" && body.engravingFile.trim()
        ? body.engravingFile.trim()
        : null;
    const engravingNote =
      typeof body?.engravingNote === "string" && body.engravingNote.trim()
        ? body.engravingNote.trim()
        : null;

    if (!productId) {
      return NextResponse.json(
        { error: "productId is required." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    if (product.stock <= 0) {
      return NextResponse.json(
        { error: "Product is out of stock." },
        { status: 409 }
      );
    }

    const ownerFilter = session?.userId
      ? { userId: session.userId }
      : { sessionId: cartSessionId };

    const existing = await prisma.cartItem.findFirst({
      where: {
        ...ownerFilter,
        productId,
      },
    });

    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + quantity);
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: {
          quantity: nextQty,
          ...(engravingFile ? { engravingFile } : {}),
          ...(engravingNote ? { engravingNote } : {}),
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          userId: session?.userId ?? null,
          sessionId: cartSessionId,
          productId,
          quantity: Math.min(product.stock, quantity),
          engravingFile,
          engravingNote,
        },
      });
    }

    const items = await loadCart(session?.userId ?? null, cartSessionId);
    const subtotalCents = items.reduce(
      (sum, item) => sum + item.product.priceCents * item.quantity,
      0
    );
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    const response = NextResponse.json({ items, subtotalCents, itemCount });
    if (shouldSetCookie) {
      response.cookies.set(CART_COOKIE_NAME, cartSessionId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  await ensureSeeded();
  const session = await getSession();
  const cartSessionId = await getCartSessionId();

  try {
    const body = await request.json();
    const itemId = String(body?.itemId ?? "");
    const quantity = Number(body?.quantity);

    if (!itemId || Number.isNaN(quantity)) {
      return NextResponse.json(
        { error: "itemId and numeric quantity are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { product: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Cart item not found." },
        { status: 404 }
      );
    }

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: itemId } });
    } else {
      await prisma.cartItem.update({
        where: { id: itemId },
        data: { quantity: Math.min(existing.product.stock, quantity) },
      });
    }

    const items = await loadCart(session?.userId ?? null, cartSessionId);
    const subtotalCents = items.reduce(
      (sum, item) => sum + item.product.priceCents * item.quantity,
      0
    );
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return NextResponse.json({ items, subtotalCents, itemCount });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  await ensureSeeded();
  const session = await getSession();
  const cartSessionId = await getCartSessionId();
  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get("itemId");

  if (itemId) {
    await prisma.cartItem.deleteMany({ where: { id: itemId } });
  } else {
    const orConditions: Array<{ userId?: string; sessionId?: string }> = [];
    if (session?.userId) orConditions.push({ userId: session.userId });
    if (cartSessionId) orConditions.push({ sessionId: cartSessionId });
    if (orConditions.length > 0) {
      await prisma.cartItem.deleteMany({ where: { OR: orConditions } });
    }
  }

  const items = await loadCart(session?.userId ?? null, cartSessionId);
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return NextResponse.json({ items, subtotalCents, itemCount });
}
