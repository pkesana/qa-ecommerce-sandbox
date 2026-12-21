import { hashPassword } from "./auth";
import { prisma } from "./prisma";

export const DEMO_USER = {
  email: "test@example.com",
  name: "Test Shopper",
  password: "Password123!",
};

export const SEED_PRODUCTS = [
  {
    slug: "wireless-headphones",
    name: "Aero Wireless Headphones",
    description: "Active noise-cancelling over-ear headphones with 30-hour battery life.",
    category: "Electronics",
    priceCents: 14999,
    stock: 15,
    emoji: "🎧",
  },
  {
    slug: "mechanical-keyboard",
    name: "Tactile Mechanical Keyboard",
    description: "Compact 75% aluminum keyboard with hot-swappable tactile switches.",
    category: "Electronics",
    priceCents: 11900,
    stock: 8,
    emoji: "⌨️",
  },
  {
    slug: "insulated-tumbler",
    name: "Alpine Insulated Tumbler",
    description: "Double-wall stainless steel tumbler ideal for custom laser engraving.",
    category: "Lifestyle",
    priceCents: 3450,
    stock: 24,
    emoji: "🥤",
  },
  {
    slug: "leather-desk-mat",
    name: "Minimalist Leather Desk Mat",
    description: "Water-resistant vegan leather mat with stitched edges.",
    category: "Workspace",
    priceCents: 4500,
    stock: 12,
    emoji: "🖥️",
  },
  {
    slug: "ceramic-pour-over",
    name: "Artisan Ceramic Pour-Over",
    description: "Hand-glazed matte ceramic coffee dripper for clean morning brews.",
    category: "Lifestyle",
    priceCents: 2999,
    stock: 0,
    emoji: "☕",
  },
  {
    slug: "usb-c-dock-pro",
    name: "USB-C Multiport Dock Pro",
    description: "8-in-1 aluminum hub with 4K HDMI, Gigabit Ethernet, and 100W PD.",
    category: "Workspace",
    priceCents: 7999,
    stock: 6,
    emoji: "🔌",
  },
];

const ORDER_STATUSES = ["DELIVERED", "SHIPPED", "PROCESSING", "CONFIRMED"] as const;

export async function resetAndSeedDatabase() {
  await prisma.cartItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      email: DEMO_USER.email,
      name: DEMO_USER.name,
      passwordHash: hashPassword(DEMO_USER.password),
      role: "customer",
    },
  });

  const products = [];
  for (const p of SEED_PRODUCTS) {
    const created = await prisma.product.create({ data: p });
    products.push(created);
  }

  const now = Date.now();
  for (let i = 1; i <= 25; i++) {
    const primary = products[(i - 1) % products.length];
    const secondary = products[(i + 1) % products.length];
    const includeTwo = i % 3 === 0;
    const qty1 = (i % 2) + 1;
    const items = [
      {
        productId: primary.id,
        name: primary.name,
        priceCents: primary.priceCents,
        quantity: qty1,
      },
      ...(includeTwo
        ? [
            {
              productId: secondary.id,
              name: secondary.name,
              priceCents: secondary.priceCents,
              quantity: 1,
            },
          ]
        : []),
    ];

    const totalCents = items.reduce(
      (sum, item) => sum + item.priceCents * item.quantity,
      0
    );
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const isGuest = i % 5 === 0;
    const status = ORDER_STATUSES[i % ORDER_STATUSES.length];
    const createdAt = new Date(now - (26 - i) * 1000 * 60 * 60 * 24);

    await prisma.order.create({
      data: {
        orderNumber: `ORD-${String(1000 + i)}`,
        userId: isGuest ? null : user.id,
        customerEmail: isGuest ? `guest${i}@example.com` : user.email,
        customerName: isGuest ? `Guest Customer ${i}` : user.name,
        shippingAddress: `${100 + i} Market Street, San Francisco, CA 94105`,
        status,
        totalCents,
        itemCount,
        itemsJson: JSON.stringify(items),
        isGuest,
        createdAt,
      },
    });
  }

  return {
    userEmail: user.email,
    productsCount: products.length,
    ordersCount: 25,
  };
}

let seedingPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  const [userCount, productCount] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
  ]);

  if (userCount > 0 && productCount > 0) {
    return;
  }

  if (!seedingPromise) {
    seedingPromise = resetAndSeedDatabase()
      .then(() => undefined)
      .finally(() => {
        seedingPromise = null;
      });
  }

  await seedingPromise;
}
