"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

interface CartItem {
  id: string;
  quantity: number;
  engravingFile: string | null;
  product: {
    id: string;
    slug: string;
    name: string;
    priceCents: number;
    stock: number;
    emoji: string;
  };
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotalCents, setSubtotalCents] = useState(0);
  const [loading, setLoading] = useState(true);

  async function loadCart() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      const data = await res.json();
      setItems(data.items ?? []);
      setSubtotalCents(Number(data.subtotalCents ?? 0));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function updateQty(itemId: string, quantity: number) {
    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    const data = await res.json();
    setItems(data.items ?? []);
    setSubtotalCents(Number(data.subtotalCents ?? 0));
    window.dispatchEvent(new Event("qa-cart-updated"));
  }

  async function removeItem(itemId: string) {
    const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    setItems(data.items ?? []);
    setSubtotalCents(Number(data.subtotalCents ?? 0));
    window.dispatchEvent(new Event("qa-cart-updated"));
  }

  async function clearCart() {
    const res = await fetch("/api/cart", { method: "DELETE" });
    const data = await res.json();
    setItems(data.items ?? []);
    setSubtotalCents(Number(data.subtotalCents ?? 0));
    window.dispatchEvent(new Event("qa-cart-updated"));
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shopping Cart</h1>
          <p className="page-subtitle">
            Review your items before proceeding to guest or account checkout.
          </p>
        </div>
        <Link
          href="/products"
          className="btn"
          data-testid="cart-continue-shopping-link"
        >
          Continue Shopping
        </Link>
      </div>

      {loading ? (
        <p className="muted">Loading cart...</p>
      ) : items.length === 0 ? (
        <div className="card" data-testid="cart-empty-state">
          <p className="muted mb-2">Your cart is currently empty.</p>
          <Link
            href="/products"
            className="btn btn-primary"
            data-testid="cart-empty-browse-link"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table" data-testid="cart-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    data-testid={`cart-row-${item.product.slug}`}
                  >
                    <td>
                      <div className="row">
                        <span aria-hidden="true">{item.product.emoji}</span>
                        <div>
                          <div style={{ fontWeight: 600 }}>
                            {item.product.name}
                          </div>
                          {item.engravingFile && (
                            <div className="muted" style={{ fontSize: "0.78rem" }}>
                              Engraving file: {item.engravingFile}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{formatPrice(item.product.priceCents)}</td>
                    <td>
                      <div className="row">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          data-testid={`cart-dec-${item.product.slug}-button`}
                        >
                          −
                        </button>
                        <span data-testid={`cart-qty-${item.product.slug}`}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={item.quantity >= item.product.stock}
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          data-testid={`cart-inc-${item.product.slug}-button`}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      {formatPrice(item.product.priceCents * item.quantity)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeItem(item.id)}
                        data-testid={`cart-remove-${item.product.slug}-button`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="row-between mt-3">
            <button
              type="button"
              className="btn btn-sm"
              onClick={clearCart}
              data-testid="cart-clear-button"
            >
              Clear Cart
            </button>

            <div className="row" style={{ gap: "1rem" }}>
              <div>
                <span className="muted" style={{ marginRight: "0.4rem" }}>
                  Total:
                </span>
                <strong
                  style={{ fontSize: "1.2rem" }}
                  data-testid="cart-subtotal"
                >
                  {formatPrice(subtotalCents)}
                </strong>
              </div>
              <Link
                href="/checkout"
                className="btn btn-primary"
                data-testid="cart-checkout-link"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
