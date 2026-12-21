"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    priceCents: number;
  };
}

interface PlacedOrder {
  id: string;
  orderNumber: string;
  totalCents: number;
  customerEmail: string;
  isGuest: boolean;
}

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotalCents, setSubtotalCents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [checkoutMode, setCheckoutMode] = useState<"guest" | "account">("guest");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/cart", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([cartData, authData]) => {
        setItems(cartData.items ?? []);
        setSubtotalCents(Number(cartData.subtotalCents ?? 0));
        if (authData.user) {
          setIsLoggedIn(true);
          setCheckoutMode("account");
          setCustomerName(authData.user.name);
          setCustomerEmail(authData.user.email);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          shippingAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to complete checkout.");
        return;
      }
      setPlacedOrder(data.order);
      setItems([]);
      setSubtotalCents(0);
      window.dispatchEvent(new Event("qa-cart-updated"));
    } catch {
      setError("Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <main className="container" style={{ maxWidth: 620 }}>
        <div className="card" data-testid="checkout-confirmation-card">
          <div className="alert alert-success">
            Order <strong>{placedOrder.orderNumber}</strong> confirmed!
          </div>
          <p className="muted mb-2">
            Receipt sent to <strong>{placedOrder.customerEmail}</strong> (
            {placedOrder.isGuest ? "Guest Checkout" : "Account Checkout"}).
          </p>
          <p style={{ fontSize: "1.1rem", fontWeight: 700 }} className="mb-2">
            Total Paid: {formatPrice(placedOrder.totalCents)}
          </p>
          <div className="row">
            <Link
              href="/orders"
              className="btn btn-primary"
              data-testid="checkout-view-orders-link"
            >
              View Orders
            </Link>
            <Link
              href="/products"
              className="btn"
              data-testid="checkout-shop-more-link"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Checkout</h1>
          <p className="page-subtitle">
            Complete your order as a guest or signed-in shopper.
          </p>
        </div>
        <Link href="/cart" className="btn" data-testid="checkout-back-cart-link">
          Back to Cart
        </Link>
      </div>

      {loading ? (
        <p className="muted">Loading checkout...</p>
      ) : items.length === 0 ? (
        <div className="card" data-testid="checkout-empty-state">
          <p className="muted mb-2">Add at least one item before checking out.</p>
          <Link
            href="/products"
            className="btn btn-primary"
            data-testid="checkout-browse-products-link"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid-2">
          <div className="card">
            <div className="row mb-2">
              <label className="radio-row">
                <input
                  type="radio"
                  name="checkoutMode"
                  checked={checkoutMode === "guest"}
                  onChange={() => setCheckoutMode("guest")}
                  data-testid="checkout-mode-guest-radio"
                />
                <span>Guest Checkout</span>
              </label>
              <label className="radio-row">
                <input
                  type="radio"
                  name="checkoutMode"
                  checked={checkoutMode === "account"}
                  onChange={() => setCheckoutMode("account")}
                  disabled={!isLoggedIn}
                  data-testid="checkout-mode-account-radio"
                />
                <span>
                  Logged-in Account {!isLoggedIn && "(sign in required)"}
                </span>
              </label>
            </div>

            {!isLoggedIn && (
              <div className="alert alert-info">
                Want to use your account?{" "}
                <Link
                  href="/login"
                  style={{ textDecoration: "underline", fontWeight: 600 }}
                  data-testid="checkout-login-link"
                >
                  Sign in here
                </Link>
                , or continue below as a guest.
              </div>
            )}

            {error && (
              <div className="alert alert-error" data-testid="checkout-error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="checkout-name" className="label">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  className="input"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                  data-testid="checkout-name-input"
                />
              </div>

              <div className="field">
                <label htmlFor="checkout-email" className="label">
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  className="input"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="guest@example.com"
                  required
                  data-testid="checkout-email-input"
                />
              </div>

              <div className="field">
                <label htmlFor="checkout-address" className="label">
                  Shipping Address
                </label>
                <textarea
                  id="checkout-address"
                  className="textarea"
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="123 Main St, San Francisco, CA 94105"
                  required
                  data-testid="checkout-address-input"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%" }}
                disabled={submitting}
                data-testid="checkout-submit-button"
              >
                {submitting
                  ? "Placing Order..."
                  : `Place Order (${formatPrice(subtotalCents)})`}
              </button>
            </form>
          </div>

          <div className="card">
            <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }} className="mb-2">
              Order Summary
            </h2>
            <div className="stack-sm">
              {items.map((item) => (
                <div key={item.id} className="row-between">
                  <span>
                    {item.product.name} × {item.quantity}
                  </span>
                  <strong>
                    {formatPrice(item.product.priceCents * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>
            <hr
              style={{
                border: "none",
                borderTop: "1px solid var(--border)",
                margin: "1rem 0",
              }}
            />
            <div className="row-between">
              <span style={{ fontWeight: 600 }}>Total</span>
              <strong
                style={{ fontSize: "1.2rem" }}
                data-testid="checkout-total"
              >
                {formatPrice(subtotalCents)}
              </strong>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
