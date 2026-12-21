import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCartSessionId, getSession } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeeded();

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const pageSize = Math.max(
    1,
    Math.min(50, Number(searchParams.get("pageSize") ?? "10") || 10)
  );

  const totalCount = await prisma.order.count();
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    skip: (safePage - 1) * pageSize,
    take: pageSize,
  });

  return NextResponse.json({
    orders,
    page: safePage,
    pageSize,
    totalCount,
    totalPages,
  });
}

export async function POST(request: Request) {
  await ensureSeeded();
  const session = await getSession();
  const cartSessionId = await getCartSessionId();

  try {
    const body = await request.json();
    const customerName = String(body?.customerName ?? session?.name ?? "").trim();
    const customerEmail = String(
      body?.customerEmail ?? session?.email ?? ""
    )
      .trim()
      .toLowerCase();
    const shippingAddress = String(body?.shippingAddress ?? "").trim();

    if (!customerName || !customerEmail || !shippingAddress) {
      return NextResponse.json(
        { error: "Name, email, and shipping address are required." },
        { status: 400 }
      );
    }

    const orConditions: Array<{ userId?: string; sessionId?: string }> = [];
    if (session?.userId) orConditions.push({ userId: session.userId });
    if (cartSessionId) orConditions.push({ sessionId: cartSessionId });

    if (orConditions.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { OR: orConditions },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      for (const item of cartItems) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });
        if (updated.count === 0) {
          throw new Error(`Insufficient stock for ${item.product.name}`);
        }
      }

      const lineItems = cartItems.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        priceCents: item.product.priceCents,
        quantity: item.quantity,
        engravingFile: item.engravingFile,
      }));

      const totalCents = lineItems.reduce(
        (sum, li) => sum + li.priceCents * li.quantity,
        0
      );
      const itemCount = lineItems.reduce((sum, li) => sum + li.quantity, 0);
      const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.userId ?? null,
          customerEmail,
          customerName,
          shippingAddress,
          status: "CONFIRMED",
          totalCents,
          itemCount,
          itemsJson: JSON.stringify(lineItems),
          isGuest: !session?.userId,
        },
      });

      await tx.cartItem.deleteMany({ where: { OR: orConditions } });
      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to place order.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
