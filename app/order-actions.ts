"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { isValidPhone } from "@/lib/phone";
import { AREA_LABEL, deliveryFeeCents } from "@/lib/shipping";
import { firstOrderDiscountCents } from "@/lib/discount";

/**
 * Saves a customer's order so the shop sees it in /dashboard and /dashboard/orders.
 * The customer always comes from the session cookie (getUser). Prices are recalculated here from the
 * database, so the browser can never choose its own price. The name sent by the browser is only used
 * for display when the product has no name saved in the database.
 * Stock is taken off in the same database transaction as the order, so two customers can never
 * buy the last tin at the same time, and a failed order never loses stock.
 */
const inputSchema = z.object({
  method: z.enum(["cod", "khqr"]),
  location: z.string().trim().min(3).max(500),
  phone: z.string().trim().refine(isValidPhone, "Invalid phone"),
  area: z.enum(["phnom_penh", "province"]),
  lines: z
    .array(
      z.object({
        slug: z.string().min(1).max(120),
        grams: z.number().int().min(0).max(5000),
        quantity: z.number().int().min(1).max(99),
        name: z.string().max(120).optional(),
      }),
    )
    .min(1)
    .max(100),
});

export type PlaceOrderInput = z.infer<typeof inputSchema>;
export type PlaceOrderResult = { ok: true; number: string } | { ok: false; error: string };

type Weight = { grams: number; priceCents: number };

// Thrown inside the transaction to undo everything when a product doesn't have enough stock.
class OutOfStock extends Error {
  slug: string;
  constructor(slug: string) {
    super("out of stock");
    this.slug = slug;
  }
}

function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `AT-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Please sign in to place your order." };
  if (user.role === "shop") return { ok: false, error: "The shop account can't place orders. Please sign in with a customer account." };

  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    const error =
      field === "phone" ? "Please enter a valid phone number."
      : field === "area" ? "Please choose Phnom Penh or Province."
      : "Please enter your delivery location.";
    return { ok: false, error };
  }
  const { method, location, phone, area, lines } = parsed.data;

  const products = await db.productOverlay.findMany({
    where: { slug: { in: [...new Set(lines.map((l) => l.slug))] }, isActive: true },
  });
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const items: {
    slug: string;
    name: string;
    nameKm: string | null;
    grams: number;
    quantity: number;
    unitPriceCents: number;
    imageUrl: string | null;
  }[] = [];

  for (const l of lines) {
    const p = bySlug.get(l.slug);
    if (!p) return { ok: false, error: "An item in your cart is no longer available." };

    const weights = Array.isArray(p.weights) ? (p.weights as unknown as Weight[]) : [];
    const unit =
      weights.find((w) => w.grams === l.grams)?.priceCents ??
      (weights.length === 0 || l.grams === 0 ? p.priceCents : undefined);
    if (unit === undefined) return { ok: false, error: "An item in your cart has an invalid size." };

    items.push({
      slug: l.slug,
      name: p.name ?? l.name ?? l.slug,
      nameKm: p.nameKm,
      grams: l.grams,
      quantity: l.quantity,
      unitPriceCents: unit,
      imageUrl: p.imageUrl,
    });
  }

  const subtotal = items.reduce((n, i) => n + i.unitPriceCents * i.quantity, 0);
  const shipping = deliveryFeeCents(area, subtotal); // always calculated here, never trusted from the browser
  const full = await db.user.findUnique({ where: { id: user.id } });
  const number = orderNumber();

  // Total quantity per product (the same tea can be in the cart in several sizes).
  const qtyBySlug = new Map<string, number>();
  for (const i of items) qtyBySlug.set(i.slug, (qtyBySlug.get(i.slug) ?? 0) + i.quantity);

  try {
    await db.$transaction(async (tx) => {
      for (const [slug, qty] of qtyBySlug) {
        // Only succeeds if enough stock is left; otherwise nothing is changed.
        const res = await tx.productOverlay.updateMany({
          where: { slug, stock: { gte: qty } },
          data: { stock: { decrement: qty } },
        });
        if (res.count === 0) throw new OutOfStock(slug);
      }
      // First order for this customer (cancelled orders don't count): 10% off the teas, worked out here so it can't be faked.
      const prior = await tx.order.count({
        where: { OR: [{ userId: user.id }, { email: user.email }], status: { not: "cancelled" } },
      });
      const discount = prior === 0 ? firstOrderDiscountCents(subtotal) : 0;
      await tx.order.create({
        data: {
          number,
          userId: user.id,
          email: user.email,
          phone,
          fullName: user.name || user.email,
          province: AREA_LABEL[area],
          address: location,
          paymentMethod: method,
          subtotalCents: subtotal,
          shippingCents: shipping,
          discountCents: discount,
          couponCode: discount ? "FIRST-ORDER" : null,
          totalCents: subtotal - discount + shipping,
          items: { create: items },
        },
      });
    });
  } catch (e) {
    if (e instanceof OutOfStock) {
      const name = items.find((i) => i.slug === e.slug)?.name ?? "An item";
      return { ok: false, error: `Sorry, we don't have enough ${name} in stock for that quantity.` };
    }
    console.error("placeOrderAction failed", e);
    return { ok: false, error: "Could not save your order. Please try again." };
  }

  if (!full?.phone) {
    await db.user.update({ where: { id: user.id }, data: { phone } }).catch(() => {});
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath("/shop");
  for (const slug of qtyBySlug.keys()) revalidatePath(`/shop/${slug}`); // so "Only N left" is up to date
  return { ok: true, number };
}

/** The signed-in customer's saved phone (empty if none), used to prefill the cart form. */
export async function loadMyPhone(): Promise<string> {
  const user = await getUser();
  if (!user) return "";
  const u = await db.user.findUnique({ where: { id: user.id }, select: { phone: true } });
  return u?.phone ?? "";
}

/**
 * A customer cancels their own order. Only Cash on Delivery orders that are still "pending" can be
 * cancelled here (a QR order is already paid, so those go through the shop on Telegram).
 * The stock goes back, and the whole thing runs in one transaction so it can't happen twice.
 */
export async function cancelMyOrderAction(fd: FormData): Promise<void> {
  const user = await getUser();
  if (!user) return;
  const id = z.string().min(1).safeParse(fd.get("id"));
  if (!id.success) return;

  const slugs = await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: id.data }, include: { items: true } });
    if (!order) return [];
    const mine = order.userId === user.id || order.email === user.email; // same rule as the account page
    if (!mine || order.status !== "pending" || order.paymentMethod !== "cod") return [];

    const qty = new Map<string, number>();
    for (const i of order.items) qty.set(i.slug, (qty.get(i.slug) ?? 0) + i.quantity);
    for (const [slug, n] of qty) {
      await tx.productOverlay.updateMany({ where: { slug }, data: { stock: { increment: n } } });
    }
    await tx.order.update({ where: { id: order.id }, data: { status: "cancelled" } });
    return [...qty.keys()];
  });

  revalidatePath("/account");
  revalidatePath("/dashboard", "layout");
  revalidatePath("/shop");
  for (const slug of slugs) revalidatePath(`/shop/${slug}`);
}

/** True when the signed-in customer has no orders yet (cancelled ones don't count), so the cart page can show the first-order discount. */
export async function checkFirstOrder(): Promise<boolean> {
  const user = await getUser();
  if (!user) return false;
  const prior = await db.order.count({
    where: { OR: [{ userId: user.id }, { email: user.email }], status: { not: "cancelled" } },
  });
  return prior === 0;
}