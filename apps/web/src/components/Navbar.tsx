"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);

  const isEmbed = pathname.startsWith("/embed/");

  useEffect(() => {
    if (isEmbed) return;

    const refresh = () => {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((r) => r.json())
        .then((data) => setUser(data.user ?? null))
        .catch(() => {});

      fetch("/api/cart", { cache: "no-store" })
        .then((r) => r.json())
        .then((data) => setCartCount(Number(data.itemCount ?? 0)))
        .catch(() => {});
    };

    refresh();
    window.addEventListener("qa-cart-updated", refresh);
    window.addEventListener("qa-auth-updated", refresh);
    return () => {
      window.removeEventListener("qa-cart-updated", refresh);
      window.removeEventListener("qa-auth-updated", refresh);
    };
  }, [pathname, isEmbed]);

  if (isEmbed) {
    return null;
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.dispatchEvent(new Event("qa-auth-updated"));
    window.dispatchEvent(new Event("qa-cart-updated"));
    router.refresh();
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand" data-testid="nav-home-link">
          <span aria-hidden="true">🛍️</span>
          <span>QA Shop Sandbox</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link
            href="/products"
            className="nav-link"
            data-testid="nav-products-link"
          >
            Products
          </Link>
          <Link href="/cart" className="nav-link" data-testid="nav-cart-link">
            Cart ({cartCount})
          </Link>
          <Link
            href="/orders"
            className="nav-link"
            data-testid="nav-orders-link"
          >
            Orders
          </Link>
          <Link
            href="/qa-playground"
            className="nav-link"
            data-testid="nav-playground-link"
          >
            QA Playground
          </Link>
          {user ? (
            <div className="row" style={{ marginLeft: "0.35rem" }}>
              <span
                className="badge badge-success"
                data-testid="nav-user-badge"
              >
                {user.email}
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={handleLogout}
                data-testid="nav-logout-button"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="btn btn-primary btn-sm"
              data-testid="nav-login-link"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
