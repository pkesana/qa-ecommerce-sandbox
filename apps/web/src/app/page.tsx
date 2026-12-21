import Link from "next/link";

export default function HomePage() {
  return (
    <main className="container">
      <div className="card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
        <h1 className="page-title">QA E-Commerce Sandbox</h1>
        <p className="page-subtitle" style={{ maxWidth: 640 }}>
          A lightweight Next.js + Prisma + SQLite demo store designed for
          end-to-end test automation with strict <code>data-testid</code> hooks
          on every interactive element.
        </p>
        <div className="row mt-2">
          <Link
            href="/products"
            className="btn btn-primary"
            data-testid="home-browse-products-link"
          >
            Browse Products
          </Link>
          <Link
            href="/login"
            className="btn"
            data-testid="home-login-link"
          >
            Sign In
          </Link>
          <Link
            href="/qa-playground"
            className="btn"
            data-testid="home-playground-link"
          >
            Open QA Playground
          </Link>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <h3>Store & Filters</h3>
          <p className="muted mt-1" style={{ fontSize: "0.9rem" }}>
            Search, category select, price range slider, in-stock filter, sort
            radios, and custom engraving file upload.
          </p>
          <Link
            href="/products"
            className="btn btn-sm mt-2"
            data-testid="home-card-products-link"
          >
            Go to Products
          </Link>
        </div>

        <div className="card">
          <h3>Cart & Checkout</h3>
          <p className="muted mt-1" style={{ fontSize: "0.9rem" }}>
            Supports both guest checkout and logged-in user checkout with live
            inventory decrements.
          </p>
          <Link
            href="/cart"
            className="btn btn-sm mt-2"
            data-testid="home-card-cart-link"
          >
            View Cart
          </Link>
        </div>

        <div className="card">
          <h3>Paginated Orders</h3>
          <p className="muted mt-1" style={{ fontSize: "0.9rem" }}>
            25 seeded sample orders displayed in a 10-per-page table across 3
            pages with Next/Prev controls.
          </p>
          <Link
            href="/orders"
            className="btn btn-sm mt-2"
            data-testid="home-card-orders-link"
          >
            View Orders
          </Link>
        </div>
      </div>
    </main>
  );
}
